import {capacity,instrumentation,lightCount} from './racecraft.js'
import {touchControls} from './touch.js'
import {engine} from './audio.js'
import {packLap,lapKey,sampleAt} from './telemetry.js'
import {gamepad} from './gamepad.js'
import {classify,paceStep,scoredTime,DT,LENGTH,initial,setup,step,forces,trackAt,speedGuide} from './physics.js'
import {fixedLoop} from './loop.js'
import {makeScene} from './scene.js'
import {tune,keep,recall} from '../src/experiments.js'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search),saved=tune()
const car={...setup(Number(params.get('mass')??saved.mass??800),Math.round(Number(params.get('wing')??saved.wing??1))),
 assist:(params.get('assist')??saved.assist)==='manual'?'manual':'auto'}
const manual=car.assist==='manual'
const canvas=$('race-view'),overlay=$('overlay')
$('steering').hidden=!manual
const pace=JSON.parse($('delta').dataset.pace).map(([distance,time])=>({distance,time,penalties:0,v:0,a:0,offset:0}))
$('keys').textContent=(manual?'Slide across the arrows to steer. ':'')+'Hold Gas and slide up for boost. Brake to recharge.'
if(matchMedia('(pointer:fine)').matches&&innerHeight>520)$('keys').textContent='W gas · S brake · Shift boost · C camera · Esc pause'+(manual?' · A / D steer':'')
let guide=recall('guide')!==false
function updateGuide(){
 $('guide').textContent='Line · '+(guide?'On':'Off')
 $('guide').setAttribute('aria-pressed',String(guide))
}
$('guide').onclick=()=>{guide=!guide;keep('guide',guide);updateGuide();render()}
updateGuide()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function format(t){
 const ticks=Math.round(t*100)
 return Math.floor(ticks/6000)+':'+((ticks%6000)/100).toFixed(2).padStart(5,'0')
}
const instructions=$('keys').textContent,trace=[]
function showTrace(){
 const chart=$('trace'),c=chart.getContext('2d'),w=chart.width,h=chart.height
 const index=+$('sample').value,point=trace[index]
 c.clearRect(0,0,w,h)
 c.lineWidth=2;c.strokeStyle='#ffffff40'
 for(let y=0;y<=h;y+=h/4){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 const x=p=>p.distance/LENGTH*w, y=p=>h-5-p.v/peak*(h-10)
 c.lineWidth=5;c.strokeStyle='#ff5338';c.beginPath()
 for(const p of trace)c.lineTo(x(p),y(p))
 c.stroke()
 c.strokeStyle='white';c.lineWidth=3;c.beginPath();c.moveTo(x(point),0);c.lineTo(x(point),h);c.stroke()
 $('reading').textContent=Math.round(point.distance)+' m · '+Math.round(point.v*3.6)+' km/h · '+point.a.toFixed(1)+' m/s²'
 $('sample').setAttribute('aria-valuetext',$('reading').textContent)
}
$('sample').oninput=showTrace
let state,rival,phase='grid',timer,peak,scene=null,notice='',until=0
let sound,synth,enabled=false
let onboard=recall('onboard')===true
function updateCamera(){
  $('camera-mode').textContent='Camera · '+(onboard?'Onboard':'Chase')
  $('switch-view').setAttribute('aria-label','Switch to '+(onboard?'chase':'onboard')+' camera')
  $('switch-view').setAttribute('aria-pressed',String(onboard))
}
function switchView(){onboard=!onboard;keep('onboard',onboard);updateCamera();render()}
$('camera-mode').onclick=$('switch-view').onclick=switchView
updateCamera()
const held=new Set()
let controller=null
const braking=()=>held.has('brake')?1:controller?.brake||0
const driving=()=>braking()?0:held.has('gas')?1:controller?.throttle||0
gamepad((pad,prev)=>{
 controller=pad
 if(!pad){pause();$('pad').textContent='Controller disconnected';return}
 if(!prev)$('pad').textContent='Controller ready · A to drive · triggers for gas and brake · left stick to steer in Manual · X for camera · Start to pause'
 if(document.hidden||!document.hasFocus()||document.querySelector('dialog[open]'))return
 if(pad.camera&&!prev?.camera&&!canvas.hidden)switchView()
 if(pad.start&&!prev?.start){
   if(phase==='paused')resume()
   else if(overlay.hidden)pause()
   else race()
 }else if(pad.accept&&!prev?.accept&&!overlay.hidden)$('start').click()
 else if(pad.restart&&!prev?.restart&&phase==='paused')race()
})
const presets=['Auto','High','Performance']
let preset=presets.includes(recall('graphics'))?recall('graphics'):'Auto'
$('quality').textContent='Graphics · '+preset
$('quality').onclick=()=>{
 preset=presets[(presets.indexOf(preset)+1)%presets.length]
 keep('graphics',preset)
 $('quality').textContent='Graphics · '+preset
 scene?.graphics(preset);render()
}
const points=Array.from({length:420},(_,i)=>trackAt(i/420*LENGTH))
let outline
function map(el){
 const c=el.getContext('2d'),w=el.width,h=el.height
 const at=p=>[w*(.5+(p.x+5)/680),h*(.5+(p.z+16)/550)]
 c.clearRect(0,0,w,h)
 if(!outline){
 const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h
 const c=sheet.getContext('2d');c.lineJoin='round'
 c.beginPath();for(const p of points)c.lineTo(...at(p));c.closePath()
 c.lineWidth=20;c.strokeStyle='#03060d';c.stroke();c.lineWidth=10;c.strokeStyle='#e3e9f2';c.stroke()
 outline=sheet
 }
 c.drawImage(outline,0,0)
 for(const [d,color] of [[rival.distance,'#37f7ff'],[state.distance,'#ff4827']]){
   const p=trackAt(d);c.beginPath();c.arc(...at(p),12,0,Math.PI*2)
   c.fillStyle=color;c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke()
 }
}
$('radar').width=420;$('radar').height=280
function visual(on){
 if(on&&!scene)try{scene=makeScene(canvas,car);scene.graphics(preset)}catch{scene=null}
 canvas.hidden=!on||!scene;$('flat').hidden=!canvas.hidden;$('route').hidden=canvas.hidden
 $('guide').hidden=$('quality').hidden=$('camera-mode').hidden=$('switch-view').hidden=canvas.hidden
 $('visual').textContent=canvas.hidden?'3D camera':'Track map mode'
 if(on&&canvas.hidden)$('visual').textContent='3D unavailable'
 render()
}
function motor(){synth?.(state,driving(),enabled&&phase==='race')}
$('audio').onclick=async()=>{
 try{
  if(!sound){sound=new AudioContext();synth=engine(sound)}
  await sound.resume();enabled=!enabled;$('audio').setAttribute('aria-pressed',String(enabled));motor()
 }catch{$('audio').disabled=true}
}
const keys={w:'gas',s:'brake',a:'left',d:'right',arrowup:'gas',arrowdown:'brake',arrowleft:'left',arrowright:'right'}
function press(id,on){
 if(on&&phase!=='race'&&phase!=='count')return
 on?held.add(id):held.delete(id);$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))
}
const touch=touchControls({pedals:[...new Set(Object.values(keys))].map($),steering:$('steering'),manual,press,
 toggle:id=>press(id,!held.has(id)),active:()=>phase==='race'||phase==='count'})
const steering=()=>Number(held.has('right'))-Number(held.has('left'))||touch.steer||controller?.steer||0
function clear(){touch.clear();held.delete('boost');for(const k of [...held])press(k,false)}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'&&!e.repeat){if(phase==='paused')resume();else pause();return}
 if(e.key.toLowerCase()==='c'&&!e.repeat&&!canvas.hidden){switchView();return}
 if(!overlay.hidden)return
 if(e.key==='Shift'){held.add('boost');return}
 if(e.key==='/'){e.preventDefault();e.stopPropagation();return}
 const id=keys[e.key.toLowerCase()]
 if(id){e.preventDefault();press(id,true)}
},true)
window.addEventListener('keyup',e=>{if(e.key==='Shift')held.delete('boost');const id=keys[e.key.toLowerCase()];if(id)press(id,false)})
function reset(){
 $('preview-lap').hidden=false;$('keys').textContent=instructions;$('analysis').hidden=true;trace.length=0;trace.push(initial())
 clear();state=initial();rival=initial();peak=timer=until=0;notice=''
 $('summary').textContent=car.mass+' kg · '+['Low','Balanced','High'][car.wing]+' wing · '+(manual?'Manual':'Assisted')+' steering'
}
function render(){
 const count=phase==='count'?lightCount(timer):0
 const target=speedGuide(state.distance,car)
 const sector=Math.min(3,Math.floor(state.distance*3/LENGTH)+1)
 const delta=scoredTime(state)-sampleAt(pace,state.distance).time
 const {gear,revs}=instrumentation(state.v)
 const lightBox=$('lights')
 lightBox.hidden=!count
 if(count)Array.from(lightBox.children).forEach((el,i)=>el.classList.toggle('lit',i<count))
 $('gear').textContent=gear
 $('sector').textContent='Sector '+sector+' / 3'
 $('delta').textContent=(delta>0?'+':'')+delta.toFixed(2)+' s'
 $('delta').classList.toggle('ahead',delta<0)
 const percent=Math.round(100*state.energy/capacity)
 $('energy').textContent=(state.charging?'Regen ':'Boost ')+percent+'%'
 $('store').style.width=percent+'%'
 $('gas').parentElement.classList.toggle('deploy',!!state.boosting)
 $('stick').style.left=(50+steering()*42)+'%'
 if(!canvas.hidden&&scene)scene.draw({...state,onboard,brake:!!braking(),ghost:rival.distance,grid:phase==='grid',lights:count,wing:car.wing,guide:guide&&phase!=='grid',revs,steer:steering()})
 map(canvas.hidden?$('radar'):$('route'))
 $('line-guide').hidden=!manual||!canvas.hidden
 $('line-mark').style.left=(50+state.offset*7.6)+'%'
 $('line-mark').style.transform='rotate('+state.heading+'rad)'
 for(const [id,pressed] of [['gas',driving()],['brake',braking()],['left',steering()<0],['right',steering()>0]]){
   const btn=$(id)
   if(btn.classList.contains('on')!==!!pressed){btn.classList.toggle('on',!!pressed);btn.setAttribute('aria-pressed',String(!!pressed))}
 }
 const speed=Math.round(state.v*3.6)
 $('speed').textContent=speed;$('rev').style.width=Math.round(100*revs)+'%'
 $('time').textContent=format(scoredTime(state))
 $('place').textContent=state.distance>=rival.distance?'1 / 2':'2 / 2'
 $('split').textContent=Math.round(Math.abs(state.distance-rival.distance))+' m '+(state.distance>=rival.distance?'ahead':'behind')
 $('progress').textContent=Math.round(state.distance)+' / '+Math.round(LENGTH)+' m'
 $('tip').textContent='Target '+Math.round(3.6*target)+' km/h'
 const msg=phase==='count'?String(Math.ceil(timer)):phase!=='race'?'':state.time<.7?'Go':state.time<until?notice:state.v>target+1?'Brake':state.sliding?'Grip limit':state.v<target-5&&!driving()&&!braking()?'Gas':''
 $('call').classList.toggle('urgent',msg==='Brake'||state.off)
 if($('call').textContent!==msg)$('call').textContent=msg
 motor()
}
const clock=fixedLoop({dt:DT,update(dt){
 if(phase==='count'){timer-=dt;if(timer<=0)phase='race';return}
 if(phase!=='race')return
 const prev=state,brake=braking()
 state=step(state,car,{throttle:driving(),brake,boost:touch.boost||held.has('boost')||controller?.boost,steer:steering()},dt)
 if(!rival.done)rival=paceStep(rival)
 if(state.distance-trace.at(-1).distance>=5||state.done)trace.push(state)
 peak=Math.max(state.v,peak)
 if(Math.floor(state.distance*3/LENGTH)>Math.floor(prev.distance*3/LENGTH)&&!state.done){
   const gap=scoredTime(state)-sampleAt(pace,state.distance).time
   notice='S'+Math.floor(state.distance*3/LENGTH)+'   '+(gap>0?'+':'')+gap.toFixed(2)+' s'
   until=state.time+1.3
 }
 if(state.penalties>prev.penalties){notice='Wide  +2 s';until=state.time+1.2}
 if(state.done)finish()
},render})
function race(){
 $('install-release').hidden=true;reset();timer=3;phase='count';overlay.hidden=true;render();$('pause').focus({preventScroll:true});clock.start()
}
function pause(){
 if(!['count','race'].includes(phase))return
 phase='paused';clock.stop();clear();motor()
 $('title').textContent='Race paused';$('mission').textContent=format(state.time)+' · '+Math.round(state.distance)+' m · '+state.penalties+' excursions'
 $('start').textContent='Resume';$('restart').hidden=false;overlay.hidden=false;overlay.scrollTop=0;$('start').focus()
}
function resume(){phase=timer>0?'count':'race';overlay.hidden=true;$('pause').focus({preventScroll:true});clock.start()}
function finish(){
 phase='done';clock.stop();clear();motor()
 const {score,reference,won}=classify(state,rival)
 $('preview-lap').hidden=true
 const recorded=packLap(trace,car)
 let saved=false
 try {
   sessionStorage.setItem('fp-'+lapKey,JSON.stringify(recorded))
   saved=true
 } catch {}
 $('review-lap').hidden=!saved
 $('save-warning').textContent=saved?'':'Replay storage is unavailable. Inspect this lap with the slider above.'
 $('analysis').hidden=false;$('sample').max=trace.length-1
 $('sample').value=trace.reduce((best,p,i)=>p.v>trace[best].v?i:best,0)
 showTrace()
 const record=recall('record-'+car.assist)
 if(!record||score<record)keep('record-'+car.assist,score)
 $('overlay').scrollTop=0
 $('title').textContent=won?'Victory':'Lap complete'
 $('mission').textContent='You '+format(score)+' (includes '+state.penalties*2+' s penalties) · Ghost '+format(reference)+' · Best '+format(Math.min(record||Infinity,score))
 const f=forces(peak,0,car)
 $('summary').textContent='At your peak of '+Math.round(peak*3.6)+' km/h, drag reached '+Math.round(f.drag)+' N. At half that speed it would be '+Math.round(f.drag/4)+' N.'
 $('keys').textContent='Try another wing setting and compare your best time in this tab.'
 checkRelease()
 $('start').textContent='Race again';$('restart').hidden=true;overlay.hidden=false;overlay.scrollTop=0;$('start').focus({preventScroll:true})
}
$('start').onclick=()=>phase==='paused'?resume():race()
$('pause').onclick=pause;$('restart').onclick=race;$('visual').onclick=()=>visual(canvas.hidden)
window.addEventListener('blur',pause)
window.addEventListener('resize',()=>{if(!overlay.hidden)render()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('toggle',e=>{if(e.target.matches('dialog[open]'))pause()},true)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();scene?.dispose();scene=null;visual(false)})
reset()
visual(false)
if(!reduced.matches&&!navigator.connection?.saveData){
 // Paint an interactive lightweight grid before the first GPU compilation.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(phase==='grid'&&!scene)visual(true)
 }))
}

import {availableRelease} from './releases.js'
async function checkRelease(){
 const button=$('install-release')
 const ready=await availableRelease(phase,button.dataset.release)
 button.hidden=!ready||!['grid','done'].includes(phase)
}
$('install-release').onclick=()=>{if(phase==='grid'||phase==='done')location.reload()}
window.addEventListener('pageshow',e=>{if(e.persisted)checkRelease()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkRelease()})
