import test from 'node:test'
import assert from 'node:assert/strict'
import {G,DT,LENGTH,trackAt,initial,setup,forces,step,speedGuide,paceStep,classify,limitAt} from '../games/physics.js'
import {fixedLoop} from '../games/loop.js'
import {calculate,graph} from '../src/experiments.js'
import {labs} from '../scripts/paddock.mjs'
import {readFileSync} from 'node:fs'
const cfg=setup(800,1)
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b)
test('arc length, periodic closure, tangent, curvature and direction changes',()=>{
 assert.ok(LENGTH>1900&&LENGTH<1901)
 assert.deepEqual(trackAt(0),trackAt(LENGTH))
 let length=0,prev=trackAt(0),turns=new Set()
 for(let i=1;i<=5000;i++){
   const s=LENGTH*i/5000,p=trackAt(s),a=trackAt(s-.2),b=trackAt(s+.2)
   length+=Math.hypot(p.x-prev.x,p.z-prev.z);prev=p
   near(Math.hypot(p.tx,p.tz),1)
   near(p.turn,(p.tx*(b.tz-a.tz)-p.tz*(b.tx-a.tx))/.4,.00015)
   turns.add(Math.sign(p.turn))
 }
 near(length,LENGTH,.01)
 assert.ok(turns.has(-1)&&turns.has(1))
})
test('quadratic drag & downforce, Newtonian acceleration, power and grip limits',()=>{
 const a=forces(20,0,cfg,1),b=forces(40,0,cfg,1)
 near(b.drag,4*a.drag);near(b.downforce,4*a.downforce)
 near(forces(50,0,cfg).drag,1837.5)
 near(forces(70,0,cfg,1).engine*70,510000)
 const bend=forces(20,120,cfg,1)
 assert.ok(bend.lateral>0)
 near(bend.lateral,800*400*trackAt(120).curvature)
 near(bend.available,cfg.mu*(cfg.mass*G+bend.downforce))
 near(bend.traction**2+bend.lateral**2,bend.available**2,1e-6)
 near(forces(limitAt(120,cfg),120,cfg).grip,1)
 assert.ok(limitAt(120,setup(800,2))>limitAt(120,cfg))
 near(step(initial(),cfg,{throttle:true}).v,(10500-.014*800*G)/800*DT)
})
test('braking slows, rest cannot reverse, run-off counts once per event',()=>{
 assert.equal(step(initial(),cfg,{brake:true}).v,0)
 assert.ok(step({...initial(),v:20},cfg,{brake:true}).v<20)
 const s=step({...initial(),v:35,offset:5.8,heading:.1},cfg)
 assert.equal(s.penalties,1);assert.equal(s.off,true)
 assert.equal(step(s,cfg).penalties,1)
})
function lap(mode){
 let s=initial()
 for(let i=0;i<120*150&&!s.done;i++){
  if(mode==='ghost'){s=paceStep(s);continue}
  const goal=.92*speedGuide(s.distance,cfg)
  const steer=trackAt(s.distance).turn/Math.min(.08,22/Math.max(s.v*s.v,1))
  s=step(s,{...cfg,assist:mode},{throttle:mode==='flat'||s.v<goal,brake:mode!=='flat'&&s.v>goal+1,steer})
 }
 assert.ok(s.done);assert.equal(s.distance,LENGTH)
 assert.equal(step(s,cfg,{throttle:true}),s)
 return s
}
test('controlled braking beats pace car in both steering modes, flat out loses even after finishing first',()=>{
 const ghost=lap('ghost'),flat=lap('flat')
 assert.ok(ghost.time>59&&ghost.time<61);assert.equal(ghost.penalties,0)
 assert.ok(flat.time<ghost.time);assert.ok(flat.penalties>0)
 const rank=classify(flat,initial())
 near(rank.score,flat.time+2*flat.penalties)
 assert.equal(rank.won,false);near(rank.reference,ghost.time)
 for(const mode of ['auto','manual']){
  const driver=lap(mode)
  assert.equal(driver.penalties,0);assert.equal(classify(driver,ghost).won,true)
 }
})
test('manual steering responds in opposite directions on a straight',()=>{
 for(const steer of [-1,1]){
  const s=step({...initial(),v:15},{...cfg,assist:'manual'},{steer})
  assert.equal(Math.sign(s.offset),steer)
 }
})
test('invalid inputs default, extremes clamp',()=>{
 assert.deepEqual(setup(NaN,Infinity,NaN),cfg)
 assert.deepEqual(setup(-1,99,0),{mass:700,wing:2,mu:.7})
})
test('pause stops time and resume ignores elapsed background time',()=>{
 let frame,count=0
 const clock=fixedLoop({dt:DT,update(){count++},render(){},requestFrame:cb=>(frame=cb,1),cancelFrame(){}})
 clock.start();frame(0);frame(100);assert.equal(count,12)
 clock.stop();frame(5000);assert.equal(count,12)
 clock.start();frame(12000);frame(12100);assert.equal(count,24)
})
test('academy challenges are initially unsolved and each has reachable solutions in SI units',()=>{
 const targets=[[180,0,1301.5625],[180,20,62.5],[180,200,12.5/G],[90,5,5]]
 for(const [i,lab] of labs.entries()){
  const [x,y,expected]=targets[i]
  assert.equal(calculate(i,lab[10],lab[15]).success,false)
  assert.ok(x>=lab[7]&&x<=lab[8]&&(x-lab[7])%lab[9]===0)
  assert.ok(y>=lab[12]&&y<=lab[13]&&(y-lab[12])%lab[14]===0)
  const result=calculate(i,x,y)
  near(result.n,expected);assert.equal(result.success,true)
 }
 for(const wing of [0,1,2])near(calculate(0,216,wing).n,forces(60,0,setup(800,wing)).drag)
})
test('installation assets and bounded local media caching',()=>{
 const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest'))
 assert.equal(manifest.start_url,'/');assert.equal(manifest.display,'standalone')
 for (const icon of manifest.icons){
   const png=readFileSync('dist'+icon.src)
   assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
 }
 const sw=readFileSync('dist/sw.js','utf8')
 assert.match(sw,/private\|no-store/);assert.match(sw,/!res.redirected/)
})
test('all reachable challenge plots are finite with matching current markers',()=>{
 for(const [i,lab] of labs.entries()){
  for(let y=lab[12];y<=lab[13];y+=lab[14]){
   for(let x=lab[7];x<=lab[8];x+=lab[9]){
     const svg=graph(i,x,y,lab[7],lab[8])
     assert.doesNotMatch(svg,/NaN|Infinity/)
     const marker=svg.match(/<circle cx="([^"]+)" cy="([^"]+)"/)
     assert.ok(marker&&Number(marker[1])>=8&&Number(marker[1])<=342&&Number(marker[2])>=8&&Number(marker[2])<=101)
   }
  }
 }
})

import {readPad} from '../games/gamepad.js'
test('standard controller triggers, dead zone, steering, pause, missing gamepad and analog response',()=>{
 assert.equal(readPad(null),null)
 assert.equal(readPad({mapping:''}),null)
 const pad={mapping:'standard',axes:[.1],buttons:[]}
 assert.equal(readPad(pad).steer,0)
 pad.axes[0]=-.565;pad.buttons[7]={value:.5};pad.buttons[9]={pressed:true}
 const inputs=readPad(pad)
 near(inputs.steer,-.5);assert.ok(inputs.start);near(inputs.throttle,.5)
 near(step(initial(),cfg,inputs).v,(5250-.014*800*G)*DT/800)
 pad.buttons[15]={pressed:true};pad.buttons[6]={value:.8}
 assert.equal(readPad(pad).steer,1);near(readPad(pad).brake,.8)
})
import {coordinates,vector,rose,destinations} from '../src/geometry.js'
test('changing basis preserves the car position, parallel axes are rejected',()=>{
 for(let t=0;t<360;t++)for(let angle=35;angle<=145;angle+=5){
  const {x,y,a,b}=coordinates(t,angle)
  const [dx,dy]=vector(angle,b)
  near(a+dx,x);near(dy,y);near(Math.hypot(x,y),100)
 }
 assert.throws(()=>coordinates(45,180),RangeError)
})
test('polar rose symmetry and reversible modular maps',()=>{
 for(let k=1;k<=12;k++){
  const [a,b]=rose(180,k);near(a,k%2?1:-1);near(b,0)
 }
 for(let key=2;key<=59;key++){
  const invertible=Array.from({length:120},(_,i)=>key*i%120).includes(1)
  assert.equal(new Set(destinations(key)).size===120,invertible)
 }
})
