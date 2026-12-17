import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {parseHTML} from 'linkedom'
import {PerspectiveCamera,Vector3} from 'three'
import {studioCar} from '../games/studio-car.js'
import {centre,studioFov,turntable} from '../games/studio-camera.js'
import {softwareStudio} from '../games/studio-render.js'
import {LENGTH} from '../games/track.js'

test('headshot is excluded from all published pages and the bundle',()=>{
  assert.equal(existsSync('dist/assets/portrait.webp'),false)
  const pages=JSON.parse(readFileSync('dist/search.json'))
  for(const {key} of pages){
    const html=readFileSync('dist/'+key+'/index.html','utf8')
    assert.doesNotMatch(html,/portrait\.webp|dark cap and yellow hoodie/)
    assert.match(html,/class="signature".*mark.svg/)
  }
})

test('direct routes and motion controls work independently of the optional viewer bundle',()=>{
  const d=parseHTML(readFileSync('dist/studio/index.html','utf8')).document
  for(const page of ['formula-physics','garage','paddock','orbit-lab','lap-replay','explore','campus','laboratory']){
    assert.ok(d.querySelector('main a[href="/'+page+'/"]'))
  }
  assert.match(d.querySelector('.circuit').textContent,new RegExp((LENGTH/1000).toFixed(2)+' km'))
  assert.ok(d.querySelector('button#motion[aria-label]'))
  assert.equal(d.querySelectorAll('button[data-paint][aria-label]').length,4)
  assert.equal(d.querySelector('script[src="/showroom.js"]'),null)
  assert.match(readFileSync('dist/grid.js','utf8'),/import\('\.\/showroom\.js'\)/)
  assert.ok(existsSync('dist/showroom.js'))
  assert.ok(!existsSync('dist/layout.html')&&!existsSync('dist/cpu.html'))
})

test('studio placement keeps every vertex in frame at extreme camera angles and phone sizes',()=>{
  const {car}=studioCar(), fit=turntable(car)
  const corners=[]
  car.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++)corners.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))
  })
  assert.ok(corners.length>10000)
  const p=new Vector3()
  for(const [pitch,aspect,yaw] of [[.04,1.34,1.1],[.29,2.1,.83],[.36,3.4,.06],[1.48,2.4,.28],[1.15,1.3,3],[.65,2.8,5.81]]){
    const camera=new PerspectiveCamera(studioFov,aspect,.1,100)
    const dist=fit(pitch,aspect)
    camera.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,centre[1]+Math.sin(pitch)*dist,centre[2]+Math.cos(yaw)*Math.cos(pitch)*dist)
    camera.lookAt(...centre)
    camera.updateMatrixWorld()
    let extent=0
    for(const v of corners){
      p.copy(v).project(camera)
      extent=Math.max(extent,Math.abs(p.x),Math.abs(p.y))
    }
    assert.ok(extent>.38 && extent<.92, 'visible projected extent '+extent)
  }
})

test('the low-detail projection draws geometry and responds to an in-memory paint change',()=>{
  const {car,paint}=studioCar(true)
  const calls=[]
  const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},fill(){calls.push(this.fillStyle)}}
  const draw=softwareStudio({width:540,height:320,getContext:()=>ctx},car)
  const camera=new PerspectiveCamera(studioFov,540/320,.1,100)
  camera.position.set(6,3,6)
  camera.lookAt(...centre)
  draw(camera)
  const first=calls.splice(0)
  assert.ok(first.length>1000)
  paint.color.set('#1672ff')
  draw(camera)
  assert.equal(first.length,calls.length)
  assert.ok(first.some((c,i)=>c!==calls[i]))
})
