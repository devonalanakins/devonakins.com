import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {fixture} from '../intake/service.mjs'
import {mount} from '../intake/form.mjs'
import {parseHTML} from 'linkedom'
const base='https://synthetic.invalid'
const request=(data,headers={})=>new Request(base+'/api/open-door',{method:'POST',
  headers:{Origin:base,'Sec-Fetch-Site':'same-origin','Content-Type':'application/json',...headers},
  body:JSON.stringify(data)})
function setup(t,enabled=true){
  let now=0
  const db=new DatabaseSync(':memory:')
  const harness=fixture({db,clock:()=>now,enabled})
  t.after(()=>harness.close())
  return {...harness,db,advance:ms=>now+=ms}
}
test('closed by default and no public read or cross-site writes',async t=>{
  assert.equal((await setup(t,false).submit(request({message:'test'}),'one')).status,503)
  const {submit}=setup(t)
  for(const [req,status] of [[new Request(base+'/api/open-door'),404],
    [request({}, {Origin:'https://other.invalid'}),403],[request({},{'Sec-Fetch-Site':'cross-site'}),403],
    [request({},{'Content-Type':'text/plain'}),415]]){
    assert.equal((await submit(req,'one')).status,status)
  }
})
test('anonymous criticism and identified requests stay intact, encrypted, with distinct consent',async t=>{
  const {submit,list,owner,db}=setup(t)
  const message="  this is damn frustrating <b>test</b> '  "
  for(const data of [{message},{message,name:'Example'},{message,email:'test@example.invalid',reply:true},
    {message,category:'Other',themes:true}]){
    const response=await submit(request(data),'one')
    assert.equal(response.status,201)
    assert.deepEqual(await response.json(),{received:true})
    assert.equal(response.headers.get('Cache-Control'),'no-store')
  }
  const rows=list(owner)
  assert.deepEqual(rows[3].original,{message,reply:false,themes:false})
  assert.equal(rows[2].original.name,'Example')
  assert.deepEqual(rows.map(x=>[x.original.reply,x.original.themes]),[[false,true],[true,false],[false,false],[false,false]])
  for(const row of db.prepare('SELECT * FROM originals').all())
    assert.doesNotMatch(Buffer.from(row.payload).toString(),/frustrating|example.invalid/i)
  db.prepare('UPDATE originals SET payload=? WHERE id=?').run(db.prepare('SELECT payload FROM originals WHERE id=?').get(rows[0].id).payload,rows[1].id)
  assert.throws(()=>list(owner))
})
test('strict input, size and storage failures have no positive receipt',async t=>{
  const {submit,db}=setup(t)
  let i=0
  for(const entry of [{},{message:' '},{message:'x',email:'a'},{message:'x',themes:'yes'},
    {message:'x',attachment:'file'},{message:'x',reply:true},{message:'x',category:'unknown'},{message:'x'.repeat(5001)}]){
    assert.equal((await submit(request(entry),String(++i))).status,400)
  }
  assert.equal((await submit(request({message:'x'.repeat(25000)}),'one')).status,413)
  db.exec('DROP TABLE originals')
  const res=await submit(request({message:'x'}),'one')
  assert.equal(res.status,503)
  assert.deepEqual(await res.json(),{received:false})
})
test('bounded rate buckets expire and do not store the source',async t=>{
  const {submit,advance,db}=setup(t)
  const send=()=>submit(request({message:'fixture'}),'synthetic-source')
  for(let i=0;i<5;i++)assert.equal((await send()).status,201)
  assert.equal((await send()).status,429)
  assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM limits').all()),/synthetic-source/)
  advance(60000)
  assert.equal((await send()).status,201)
  assert.equal(db.prepare('SELECT count(*) n FROM limits').get().n,2)
})
test('owner capability gates every operation, private notes cannot rewrite originals, deletion cascades',async t=>{
  const {submit,owner,list,review,remove,advance,db}=setup(t)
  await submit(request({message:'fixture',category:'Other'}),'one')
  const [{id,original,review:initial}]=list(owner)
  for(const fn of [list,review,remove])assert.throws(()=>fn({},id),/Access denied/)
  assert.equal(db.prepare("SELECT count(*) n FROM audit WHERE event='denied'").get().n,3)
  review(owner,id,{...initial,read:true,state:'Archived',notes:'internal',draft:'draft',message:'rewrite'})
  const [item]=list(owner,{text:'FIXTURE',category:'Other',state:'Archived'})
  assert.deepEqual(item.original,original)
  assert.equal(item.review.notes,'internal')
  assert.equal(list(owner,{state:'New'}).length,0)
  remove(owner,id)
  assert.equal(db.prepare('SELECT count(*) n FROM reviews').get().n,0)
  assert.equal(list(owner).length,0)
  await submit(request({message:'another'}),'one')
  advance(30*86400000)
  assert.equal(list(owner).length,0)
})
test('form defaults to minimal disclosure and retains input on unconfirmed delivery',async t=>{
  const {document}=parseHTML('<main></main>')
  const root=document.querySelector('main')
  const {submit}=setup(t)
  let fail=true
  mount(root,async data=>{if(fail)throw Error('offline');return submit(request(data),'form')})
  const form=root.querySelector('form'), button=root.querySelector('button'),msg=root.querySelector('textarea')
  assert.equal(root.querySelectorAll('[required]').length,1)
  assert.equal(root.querySelectorAll('[checked]').length,0)
  assert.equal(root.querySelectorAll('[type=checkbox]').length,2)
  // linkedom lacks native HTMLFormElement validation and reset.
  form.reportValidity=()=>true
  form.reset=()=>{msg.value=''}
  msg.value='fixture'
  await button.onclick()
  assert.match(root.querySelector('[role=status]').textContent,/unconfirmed/)
  assert.equal(msg.value,'fixture')
  fail=false
  await button.onclick()
  assert.match(root.querySelector('[role=status]').textContent,/Test message received/)
  assert.equal(msg.value,'')
})
