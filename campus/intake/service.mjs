// Synthetic integration harness only. No public listener, durable keys or remote bindings.
import {DatabaseSync} from 'node:sqlite'
import {createCipheriv,createDecipheriv,randomBytes,randomUUID,createHmac} from 'node:crypto'
import {categories,states} from './schema.mjs'

const origin='https://synthetic.invalid'
const maxBytes=24576
const day=86400000
const reply=(status)=>Response.json({received:status===201},{status,headers:{
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
}})
function check(ok){if(!ok)throw new TypeError('Invalid input')}
function validText(value,max){
  return typeof value==='string' && value.length<=max && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/u.test(value)
}
function validate(input){
  const limits={message:5000,name:100,subject:160,email:254,category:64}
  check(input && Object.getPrototypeOf(input)===Object.prototype)
  check(validText(input.message,5000) && input.message.trim())
  for(const [key,value] of Object.entries(input)){
    if(key==='reply' || key==='themes') check(typeof value==='boolean')
    else check(Object.hasOwn(limits,key) && validText(value,limits[key]))
  }
  if(input.category)check(categories.includes(input.category))
  if(input.email)check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(input.email))
  check(!input.reply || input.email)
  return {reply:false,themes:false,...input}
}
async function parse(request){
  const length=request.headers.get('Content-Length')
  if(length && Number(length)>maxBytes)return 413
  if(!request.body)return 400
  const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
  let bytes=0,json=''
  try{
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      bytes+=value.length
      if(bytes>maxBytes){await reader.cancel();return 413}
      json+=decoder.decode(value,{stream:true})
    }
    return validate(JSON.parse(json+decoder.decode()))
  }catch{return 400}
  finally{reader.releaseLock()}
}
function sealedBox(){
  const key=randomBytes(32)
  return {
    seal(label,data){
      const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
      cipher.setAAD(Buffer.from(label))
      const bytes=Buffer.concat([cipher.update(JSON.stringify(data),'utf8'),cipher.final()])
      return Buffer.concat([iv,cipher.getAuthTag(),bytes])
    },
    open(label,bytes){
      const cipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12))
      cipher.setAAD(Buffer.from(label))
      cipher.setAuthTag(bytes.subarray(12,28))
      return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString('utf8'))
    }
  }
}

// Injected clock and database are test fixtures. Owner authority is an in-process
// capability. Never expose it over HTTP or accept an identity from a request.
export function fixture({db=new DatabaseSync(':memory:'),clock=Date.now,enabled=false}={}){
  const box=sealedBox(),salt=randomBytes(32),owner=Object.freeze({})
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA secure_delete=ON;
    CREATE TABLE originals(id TEXT PRIMARY KEY,expires INTEGER NOT NULL,payload BLOB NOT NULL);
    CREATE TABLE reviews(id TEXT PRIMARY KEY REFERENCES originals(id) ON DELETE CASCADE,payload BLOB NOT NULL);
    CREATE TABLE limits(bucket TEXT PRIMARY KEY,expires INTEGER,hits INTEGER);
    CREATE TABLE audit(at INTEGER,event TEXT);
  `)
  const run=(sql,...values)=>db.prepare(sql).run(...values)
  const log=event=>run('INSERT INTO audit VALUES(?,?)',clock(),event)
  function sweep(){
    const now=clock()
    run('DELETE FROM originals WHERE expires<=?',now)
    run('DELETE FROM limits WHERE expires<=?',now)
    run('DELETE FROM audit WHERE at<=?',now-30*day)
  }
  function permit(source){
    const window=Math.floor(clock()/60000)
    const bucket=createHmac('sha256',salt).update(JSON.stringify([window,source])).digest('hex')
    const hit=db.prepare('INSERT INTO limits VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits')
    const end=(window+1)*60000
    return hit.get('all',end).hits<=120 && hit.get(bucket,end).hits<=5
  }
  async function submit(request,source){
    if(!enabled)return reply(503)
    if(request.url!==origin+'/api/open-door' || request.method!=='POST')return reply(404)
    if(request.headers.get('Origin')!==origin || request.headers.get('Sec-Fetch-Site')!=='same-origin')return reply(403)
    if(request.headers.get('Content-Type')!=='application/json')return reply(415)
    if(typeof source!=='string'|| !source)return reply(503)
    try{
      sweep()
      if(!permit(source))return reply(429)
      const data=await parse(request)
      if(typeof data==='number')return reply(data)
      const id=randomUUID()
      run('INSERT INTO originals VALUES(?,?,?)',id,clock()+30*day,box.seal('original/'+id,data))
      return reply(201)
    }catch{return reply(503)}
  }
  function authorize(capability,event){
    sweep()
    if(capability!==owner){log('denied');throw Error('Access denied')}
    log(event)
  }
  function list(capability,{text='',state,category}={}){
    authorize(capability,'list')
    return db.prepare('SELECT o.id,o.payload,r.payload AS review FROM originals o LEFT JOIN reviews r USING(id) ORDER BY o.rowid DESC')
      .all().map(({id,payload,review})=>({
        id,original:box.open('original/'+id,payload),
        review:review?box.open('review/'+id,review):{state:'New',read:false,notes:'',draft:'',followUp:false}
      })).filter(({original:o,review:r})=>
        (!state||state===r.state)&&(!category||category===o.category)&&
        [o.subject,o.message].some(s=>s?.toLowerCase().includes(text.toLowerCase())))
  }
  function review(capability,id,data){
    authorize(capability,'review')
    check(states.includes(data.state) && typeof data.read==='boolean' && typeof data.followUp==='boolean')
    check(validText(data.draft,5000) && validText(data.notes,5000))
    const {state,read,notes,draft,followUp}=data
    run('INSERT INTO reviews VALUES(?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload',
      id,box.seal('review/'+id,{state,read,notes,draft,followUp}))
  }
  function remove(capability,id){
    authorize(capability,'delete')
    run('DELETE FROM originals WHERE id=?',id)
  }
  return {submit,owner,list,review,remove,sweep,close:()=>db.close()}
}
