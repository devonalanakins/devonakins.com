import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parseHTML} from 'linkedom'
import {DT,initial,setup,step,speedGuide,forces,scoredTime,classify} from '../games/physics.js'
import {readPad} from '../games/gamepad.js'
import {referenceLap,sampleAt,packLap,readLap} from '../games/telemetry.js'
import {capacity,hybrid,steeringAxis,instrumentation,lightCount,framePressure} from '../games/racecraft.js'
import {touchControls} from '../games/touch.js'
import * as T from 'three'
import {racingLine,forest,staticBoxes} from '../games/lighting.js'
import {runningGear,batchParts} from '../games/chassis.js'
const car={...setup(800,1),assist:'auto'}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b)
test('boost costs wheel work and respects the tire budget, energy limits and brake priority',()=>{
  for(const v of [10,30,50,80]){
    const cfg={throttle:1,boost:true}
    const state={...initial(),v}
    const f=forces(v,0,car,1)
    const normal=step(state,car,{throttle:1})
    const boosted=step(state,car,cfg)
    const extra=(boosted.a-normal.a)*car.mass
    assert.ok(extra>0&&extra+f.engine<=f.traction+1e-7)
    close(capacity-boosted.energy,extra*v*DT)
    close(step({...state,energy:0},car,cfg).v,normal.v)
    assert.ok(step({...state,energy:.1},car,cfg).energy<1e-6)
    assert.ok(!step(state,car,{...cfg,brake:1}).boosting)
    assert.equal(hybrid(state,cfg,{...f,traction:0},DT).extra,0)
  }
})
test('energy capture requires actual braking and stays bounded across a stop',()=>{
 let state={...initial(),v:37,energy:0}
 assert.equal(step(state,car,{}).energy,0)
 for(let i=0;i<400;i++){
   const next=step(state,car,{brake:1})
   assert.ok(next.energy>=state.energy&&next.energy<=capacity)
   assert.ok(next.energy-state.energy<=95000*DT+1e-7)
   state=next
 }
 assert.equal(state.v,0)
 assert.ok(state.energy>0&&state.energy<.5*car.mass*37**2)
 assert.equal(step(state,car,{brake:1}).energy,state.energy)
})
test('a boosted lap remains replayable and keeps corrected scoring',()=>{
 let state=initial(),fired=false,recovered=false
 const lap=[state]
 for(let i=0;i<16000&&!state.done;i++){
   const goal=speedGuide(state.distance,car)*.9
   state=step(state,car,{throttle:state.v<goal,boost:state.v<goal-3,brake:state.v>goal+1})
   fired||=state.boosting;recovered||=state.charging
   if(state.distance-lap.at(-1).distance>=5||state.done)lap.push(state)
 }
 assert.ok(fired&&recovered&&state.done)
 const restored=readLap(packLap(lap,car))
 close(scoredTime(restored.samples.at(-1)),classify(state,initial()).score)
})
test('two separate pointers steer and deploy boost, cancellation and pause reset both inputs',()=>{
 const events=[]
 const pedals=['gas','left','right','brake'].map(id=>({id,setPointerCapture(i){this.pointer=i},
  hasPointerCapture(i){return this.pointer===i},releasePointerCapture(){this.pointer=null}}))
 const pad=touchControls({pedals,steering:{getBoundingClientRect:()=>({left:10,width:160})},manual:true,active:()=>true,
  press:(id,state)=>events.push([id,state]),toggle:()=>{}})
 const [gas,left]=pedals
 const ev=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,pointerType:'touch'})
 gas.onpointerdown(ev(1,600,280));left.onpointerdown(ev(2,15,265))
 assert.equal(pad.steer,-1)
 gas.onpointermove(ev(2,500,180));assert.equal(pad.boost,false)
 gas.onpointermove(ev(1,600,245));assert.ok(pad.boost)
 left.onpointermove(ev(2,140,256));assert.ok(pad.steer>0&&pad.steer<1)
 gas.onpointercancel(ev(1));assert.ok(!pad.boost&&pad.steer>0)
 assert.deepEqual(events,[['gas',true],['gas',false]])
 gas.onpointerdown(ev(3,620,243));pad.clear()
 assert.ok(!pad.boost&&!pad.steer&&!gas.pointer&&!left.pointer)
 assert.equal(steeringAxis(90,10,160),0)
 assert.equal(readPad({mapping:'standard',buttons:{5:{pressed:true}},axes:[0]}).boost,true)
})
test('grid lights, shifts and adaptive resolution respond in order',()=>{
 assert.deepEqual([3,2.3,1.7,1.1,.5,0].map(lightCount),[1,2,3,4,5,0])
 assert.equal(instrumentation(0).gear,1)
 assert.ok(instrumentation(11).rpm<instrumentation(10.99).rpm)
 assert.equal(instrumentation(100).gear,8)
 assert.ok(framePressure(0,1000)<6)
 assert.equal([150,160,180,129,144].reduce(framePressure,0),20)
 assert.equal(framePressure(1,15),0)
})
test('the race clock compares the same reference as replay and scoring',()=>{
 const {document}=parseHTML(readFileSync('dist/formula-physics/index.html','utf8'))
 const timing=JSON.parse(document.querySelector('#delta').getAttribute('data-pace'))
 const ref=referenceLap().samples
 assert.equal(timing.length,ref.length)
 for(const [s,t] of timing)assert.ok(Math.abs(sampleAt(ref,s).time-t)<.001)
})
test('the underlying 3D objects build with bounded batches, finite transforms, moving wheels and visible guide',()=>{
 const root=new T.Scene(),metal=new T.MeshStandardMaterial()
 const b=staticBoxes(root)
 for(let i=0;i<30;i++)b.add(.1,.2,1,metal,i,2,4)
 b.flush();assert.equal(root.children.length,1);assert.equal(root.children[0].count,30)
 forest(root,()=>.5)
 const line=racingLine(root,car)
 line({distance:1899,v:63,guide:true})
 const strip=root.children.at(-1)
 assert.ok(strip.visible&&strip.instanceColor.array.every(Number.isFinite))
 line({guide:false});assert.equal(strip.visible,false)
 const chassis=new T.Group()
 const wheel=runningGear(chassis,{rubber:metal,silver:metal,carbon:metal,amber:metal,paint:metal},
 (w,h,d,m,x,y,z,parent)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh})
 batchParts(chassis);wheel(12,.12);root.add(chassis)
 assert.equal(chassis.children.filter(x=>x.isGroup&&x.rotation.y).length,2)
 root.updateMatrixWorld(true)
 root.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite));if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))})
})

import {availableRelease} from '../games/releases.js'
test('same release, offline and mid-lap remain undisturbed, a new build is offered between laps',async()=>{
 const {id}=JSON.parse(readFileSync('dist/race-release.json','utf8'))
 const {document}=parseHTML(readFileSync('dist/formula-physics/index.html','utf8'))
 assert.equal(document.querySelector('#install-release').getAttribute('data-release'),id)
 let calls=0
 const request=async (url,options)=>{
   assert.equal(url,'/race-release.json');assert.equal(options.credentials,'omit')
   calls++
   return Response.json({id:'000000000000abcd'})
 }
 for(const mode of ['count','race','paused'])assert.equal(await availableRelease(mode,id,request),false)
 assert.equal(calls,0)
 assert.equal(await availableRelease('done',id,request),true)
 assert.equal(await availableRelease('grid',id,async()=>Response.json({id})),false)
 assert.equal(await availableRelease('done',id,()=>{throw Error('offline')}),false)
})
