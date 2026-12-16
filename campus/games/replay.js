import { LENGTH, trackAt, scoredTime } from './physics.js'
import { readLap, lapInsight, referenceLap, sectors, sampleAt, aero, position, lapKey, timeText } from './telemetry.js'
import { recall } from '../src/experiments.js'

const $ = id => document.getElementById(id)
const reference = referenceLap()
const saved = readLap(recall(lapKey))
const {samples,car} = saved || reference
const finish = samples.at(-1)
const peak = samples.reduce((a,b)=>a.v>b.v?a:b)
const splits = sectors(samples)
const pace = sectors(reference.samples)
const sectorButtons = [...document.querySelectorAll('.sector-picker button')]
const wingButtons = [...document.querySelectorAll('.wing-options button')]
const wingNames = ['low','balanced','high']
const control = $('scrub')
control.max = LENGTH
let wing = car.wing
let cursor = peak
let frame = null, last = null, rate = 1
const segment = (points, convert) => points.map((p,i) => (i?'L':'M')+
  convert(p).map(x=>x.toFixed(2)).join(' ')).join('')
const circuit = Array.from({length:661}, (_,i) => trackAt(i*LENGTH/660))
const line = segment(circuit,p=>[p.x,p.z])
const colors = ['#ff784b','#c7d4ff','#a095ff']
$('circuit-lines').innerHTML =
  '<path d="'+line+'" stroke="#000811" stroke-width="34"/>' +
  '<path d="'+line+'" stroke="#364457" stroke-width="22"/>' +
  '<path d="'+line+'" stroke="#0c121e" stroke-width="18"/>' +
  splits.map((s,i) => '<path stroke="'+colors[i]+'" stroke-width="6" d="'+
    segment(circuit.slice(i*220,(i+1)*220+1),p=>[p.x,p.z])+'"/>').join('') +
  '<path d="M252 1h36" stroke="white" stroke-width="5" stroke-dasharray="4 5"/>'
const vmax = Math.max(peak.v,...reference.samples.map(p=>p.v))
const curve = rows => segment(rows,p=>[600*p.distance/LENGTH,128-122*p.v/vmax])
const path = curve(samples)
$('race-speed').setAttribute('d',path)
$('fill-speed').setAttribute('d',path+'L600 132H0Z')
if (saved) {
  $('lap-source').textContent='Your last lap'
  $('strategy').hidden=false
  $('strategy').textContent=lapInsight(finish,reference.samples.at(-1))
  $('ghost-label').hidden=false
  $('pace-speed').setAttribute('d',curve(reference.samples))
  $('rival-dot').setAttribute('visibility','visible')
  $('discard').hidden=false
  $('discard').onclick = () => {
    try { sessionStorage.removeItem('fp-'+lapKey); location.reload() }
    catch { $('discard').textContent='Storage unavailable' }
  }
}
const delta = d => Math.abs(d)<.005?'Even':Math.abs(d).toFixed(2)+' s '+(d<0?'faster':'slower')
sectorButtons.forEach((button,i)=>{
  button.querySelector('b').textContent=splits[i].time.toFixed(2)+' s'
  button.querySelector('small').textContent=saved?delta(splits[i].time-pace[i].time):
    Math.round(splits[i].start)+'–'+Math.round(splits[i].end)+' m'
  button.style.setProperty('--sector',colors[i])
  button.onclick=()=>seek(splits[i].start)
})
$('final-time').textContent=(saved?'Your score ':'Pace lap ')+timeText(scoredTime(finish))+
  (saved?' · '+finish.penalties*2+' s penalties · Ghost '+timeText(scoredTime(reference.samples.at(-1))):' · Run a lap to compare')
$('provenance').textContent=(saved?'Your latest simulated lap is stored in this tab. ':'This is a simulated reference run. Complete a time trial to see your own data. ')+
  car.mass+' kg · '+wingNames[car.wing]+' wing. Values are interpolated between samples roughly 5 m apart. Sector times and the gap at equal distance exclude penalties. The map compares positions at equal time.'
function compare(){
  const {drag,downforce,difference}=aero(cursor,car,wing)
  $('drag').textContent=Math.round(drag).toLocaleString('en-US')+' N'
  $('down').textContent=Math.round(downforce).toLocaleString('en-US')+' N'
  $('difference').textContent=(wing===car.wing?'Recorded wing setting. ':Math.abs(difference)<.5?'Less than 1 N difference in drag. ':
    Math.round(Math.abs(difference))+' N '+(difference>0?'more':'less')+' drag than the recorded setup. ')+
    'The recorded lap stays fixed.'
  $('try-wing').href='/garage/?'+new URLSearchParams({wing,mass:car.mass,assist:car.assist})
}
function draw(point){
  cursor=point
  const {distance,v,a,time}=point
  control.value=distance
  const [x,z]=position(point)
  $('driver-dot').setAttribute('transform','translate('+x+' '+z+')')
  if(saved){
    const [gx,gz]=position(sampleAt(reference.samples,time,'time'))
    $('rival-dot').setAttribute('cx',gx)
    $('rival-dot').setAttribute('cy',gz)
    $('gap').textContent=delta(time-sampleAt(reference.samples,distance).time)
  }
  $('elapsed').textContent=timeText(time)
  $('distance').textContent=Math.round(distance)+' / '+Math.round(LENGTH)+' m'
  $('velocity').textContent=Math.round(3.6*v)
  $('acceleration').textContent=(a>0?'+':'')+a.toFixed(1)+' m/s² · '+(Math.abs(a)<.2?'Steady speed':a<0?'Slowing down':'Accelerating')
  $('marker').setAttribute('transform','translate('+600*distance/LENGTH+' 0)')
  const sector= Math.min(2, Math.floor(3*distance/LENGTH+1e-9))
  sectorButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===sector)))
  control.setAttribute('aria-valuetext',Math.round(distance)+' meters, '+$('velocity').textContent+' kilometers per hour, '+$('acceleration').textContent)
  compare()
}
const playMarkup=$('run').innerHTML
function stop(){
  if(frame!==null)cancelAnimationFrame(frame)
  frame=last=null
  $('run').innerHTML=playMarkup
}
let firstPlay=true
function seek(distance){firstPlay=false;stop();draw(sampleAt(samples,distance))}
function tick(now){
  const elapsed=last===null?0:Math.min(.25,(now-last)/1000)
  last=now
  draw(sampleAt(samples,cursor.time+rate*elapsed,'time'))
  if(cursor.time>=finish.time)stop()
  else frame=requestAnimationFrame(tick)
}
$('run').onclick=()=>{
  if(frame!==null)return stop()
  if(firstPlay||cursor.time>=finish.time)draw(samples[0])
  firstPlay=false
  $('run').textContent='Pause'
  frame=requestAnimationFrame(tick)
}
$('rate').onclick=()=>{
  rate=rate===4 ? .5 : rate*2
  $('rate').textContent=rate+'×'
  $('rate').setAttribute('aria-label','Playback speed '+rate+'×')
}
$('peak').onclick=()=>seek(peak.distance)
control.oninput=()=>seek(+control.value)
function setWing(i){
  wing=i
  wingButtons.forEach((button,index)=>button.setAttribute('aria-pressed',String(i===index)))
  compare()
}
wingButtons.forEach((button,i)=>button.onclick=()=>{stop();setWing(i)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
document.addEventListener('toggle',e=>{if(e.target.matches('dialog[open]'))stop()},true)
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
setWing(wing)
draw(sampleAt(samples,LENGTH*.08))
