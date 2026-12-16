import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseHTML} from 'linkedom'
import {initial, setup, step, trackAt, LENGTH, scoredTime, speedGuide} from '../games/physics.js'
import {apexSigns,driverView} from '../games/driver.js'
import {aero,packLap,position,readLap,lapInsight,referenceLap,sampleAt,sectors,timeText} from '../games/telemetry.js'
import {readPad} from '../games/gamepad.js'

const near=(a,b,error=1e-6)=>assert.ok(Math.abs(a-b)<error, a+' differs from '+b)
const ghost=referenceLap()
test('pace replay matches the reference time and all three splits partition a lap',()=>{
  const last=ghost.samples.at(-1)
  assert.equal(timeText(last.time),'1:00.01')
  assert.equal(last.distance,LENGTH)
  const parts=sectors(ghost.samples)
  near(parts.reduce((a,b)=>a+b.time,0),last.time)
  for(const s of parts)near(s.end-s.start,LENGTH/3)
  assert.equal(timeText(59.999),'1:00.00')
})
test('real race samples round-trip for light, heavy and penalized full-throttle drivers',()=>{
  for(const [mass,wing,flat] of [[700,2,false],[1000,0,false],[800,1,true]]){
    const car={...setup(mass,wing),assist:'auto'}
    let s=initial()
    const points=[s]
    for(let i=0;!s.done&&i<24000;i++){
      const goal=.92*speedGuide(s.distance,car)
      s=step(s,car,{throttle:flat || s.v<goal,brake:!flat && s.v>goal+1})
      if(s.distance-points.at(-1).distance>=5||s.done)points.push(s)
    }
    assert.ok(s.done)
    const parsed=readLap(JSON.parse(JSON.stringify(packLap(points,car))))
    assert.deepEqual(parsed.car,car)
    const final=parsed.samples.at(-1)
    near(scoredTime(final),scoredTime(s))
    near(sectors(parsed.samples).reduce((t,v)=>t+v.time,0),s.time)
    if(flat){assert.ok(final.penalties>0);near(scoredTime(final),71.60,.01)}
  }
})
test('reject malformed, oversized, stale and non-monotonic stored laps',()=>{
  const pack=()=>packLap(ghost.samples,ghost.car)
  for(const bad of [undefined,0,{},[],{samples:Array(401).fill(1)}, {...pack(),wing:3},
    {...pack(),assist:'invalid'}, {...pack(),mass:NaN}])assert.equal(readLap(bad),null)
  for(const [col,value] of [[0,0],[1,0],[2,Infinity],[3,'fake'],[4,9],[5,-1]]){
    const bad=pack()
    bad.samples[3][col]=value
    assert.equal(readLap(bad),null)
  }
  const short=pack();short.samples.pop();assert.equal(readLap(short),null)
})
test('time and distance lookups agree and endpoint clamping respects the finish',()=>{
  const rows=ghost.samples
  for(let d=0;d<=LENGTH;d+=.9){
    const at=sampleAt(rows,d)
    near(at.distance,d)
    near(sampleAt(rows,at.time,'time').distance,d)
    assert.ok(position(at).every(Number.isFinite))
  }
  assert.equal(sampleAt(rows,-1),rows[0])
  assert.equal(sampleAt(rows,1e6,'time'),rows.at(-1))
})
test('one variable at a time, wing comparison uses recorded speed without changing the lap',()=>{
  const car=Object.freeze({...setup(800,1)})
  const point=Object.freeze({v:50,distance:610})
  const a=aero(point,car,0), b=aero(point,car,2)
  near(b.difference,.5*1.225*.35*2500)
  near(a.downforce,.5*1.225*.8*2500)
  assert.ok(b.drag>a.drag && b.downforce>a.downforce)
  near(aero(point,car,1).difference,0)
  near(aero({...point,v:25},car,0).drag*4,a.drag)
})
test('onboard mount stays on the car and boards align with track curvature',()=>{
  for(const aspect of [.5,1,1.9,2.3])for(let distance=0;distance<=LENGTH;distance+=11){
    const s={distance,offset:4,heading:.25,a:-15}
    const {eye,aim,fov}=driverView(s,aspect)
    const [x,z]=position(s)
    near(Math.hypot(x-eye[0],z-eye[2]),.48)
    near(Math.hypot(x-aim[0],z-aim[2]),13)
    assert.ok(fov>=55&&fov<=87)
  }
  const signs=apexSigns()
  assert.ok(signs.length>=8)
  for(const sign of signs){
    const t=trackAt(sign.apex-sign.metres)
    near(Math.hypot(sign.x-t.x,sign.z-t.z),8.15)
    assert.ok(trackAt(sign.apex).curvature>1/80)
  }
  const pad=readPad({mapping:'standard',buttons:[{},{},{pressed:true}],axes:[0]})
  assert.ok(pad.camera && !pad.restart && !pad.accept)
})
test('replay map includes all the asphalt, both shoulders and marker halo',()=>{
  const html=readFileSync('dist/lap-replay/index.html','utf8')
  const [x,z,w,h]=parseHTML(html).document.querySelector('#lap-map').getAttribute('viewBox').split(' ').map(Number)
  for(let d=0;d<LENGTH;d+=.5){
    const p=trackAt(d)
    assert.ok(p.x>=x+32 && p.z>=z+32 && p.x<=x+w-32 && p.z<=z+h-32)
  }
})
test('corrected time explains an on-track win reversed by excursions',()=>{
  const message=lapInsight({time:37.60,penalties:17},{time:60.01,penalties:0})
  assert.match(message,/22.41 s before/)
  assert.match(message,/11.59 s behind/)
  assert.match(lapInsight({time:50,penalties:0},{time:60,penalties:0}),/10.00 s ahead/)
})
test('the lap, garage, reading room and race work without a remote telemetry service',()=>{
  const page=key=>parseHTML(readFileSync('dist/'+key+'/index.html','utf8')).document
  assert.ok(page('formula-physics').querySelector('#review-lap[href="/lap-replay/"]'))
  assert.equal(page('lap-replay').querySelectorAll('.sector-picker button').length,3)
  assert.ok(page('lap-replay').querySelector('#try-wing[href="/garage/"]'))
  for(const key of ['','academy','laboratory','directory','explore'])
    assert.ok(page(key).querySelector('a[href="/lap-replay/"]'))
  assert.doesNotMatch(readFileSync('dist/replay.js','utf8'),/fetch\(|sendBeacon|localStorage|WebSocket/)
})
