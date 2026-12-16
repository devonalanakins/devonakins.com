import {coordinates,vector,rose,destinations} from './geometry.js'
const $=id=>document.getElementById(id)
const chapters=[
 ['Who says the axes have to meet at 90°?', 'Take a bend with a radius of 100 m. Change the grid without moving the car. Try My axes and choose your own angle. Your rule still has to place each point unambiguously. The distance to the center stays the same.', 'Car position',0,359,42,'Cornering','learn/cornering','A car on a circular bend with a changeable coordinate grid'],
 ['What keeps a moon turning?', 'A tire pushes against the road. Gravity bends the path of a moon. In this ideal circular orbit, velocity points along the tangent and acceleration points inward. Move the moon and watch both arrows turn.', 'Orbital angle',0,359,42,'Orbit Lab','orbit-lab','Circular orbit with perpendicular velocity and acceleration arrows'],
 ['Can a circle grow petals?', 'Make the radius oscillate as you travel around a circle. A negative radius draws the point on the opposite side. Try an even number and then an odd one. Can you predict the petal count?', 'Frequency k',1,12,5,'Waves','waves','A polar rose drawn with an oscillating signed radius'],
 ['When can you undo a code?', 'Put 120 numbers around a circle. Multiply each by the same key and keep the remainder after division by 120. Draw a line to the result. Can every starting number be recovered? This toy code illustrates modular arithmetic and offers no secrecy.', 'Multiplier k',2,59,7,'Cryptography','research','Circular multiplication diagram showing destinations modulo 120']
]
let chapter=0,mode=0
const steps=[...document.querySelectorAll('.steps button')],modes=[...$('measures').querySelectorAll('button')]
const point=([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)
const path=(pts,color,width=1,extra='')=>`<polyline points="${pts.map(point).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`
const ring=(r,color,width=1,extra='')=>`<circle r="${r}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`
const dot=([x,y],r,c)=>`<circle cx="${x}" cy="${-y}" r="${r}" fill="${c}"/>`
const sum=([x,y],[a,b])=>[x+a,y+b]
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const fmt=v=>Number(v.toFixed(1))
function arrow(p,angle,len,color){
 const end=sum(p,vector(angle,len))
 return path([p,end],color,2.5)+path([sum(end,vector(angle+155,10)),end,sum(end,vector(angle-155,10))],color,2.5)
}
function draw(){
 const t=+$('angle').value,alpha=mode===2?+$('tilt').value:90
 $('degrees').textContent=alpha+'°';$('value').textContent=t+(chapter<2?'°':'')
 $('custom').hidden=chapter!==0||mode!==2
 let art='',result,math
 const red='#ff5436',blue='#82deff',gold='#ffce84',grid='#91b9eb3d',white='#ffffff'
 art+=series(120,i=>path([vector(i*3,i%5?201:195),vector(i*3,205)],i%5?grid:'#a1b6ccaa')).join('')
 if(chapter===0){
  if(mode===1){
   for(let i=1;i<7;i++)art+=ring(32*i,grid)
   for(let a=0;a<360;a+=15)art+=path([[0,0],vector(a,198)],grid)
  }else{
   for(let j=-10;j<=10;j++){
     const p=vector(alpha,j*32)
     const col=j?grid:'#afc9e6'
     art+=path([sum(p,[-700,0]),sum(p,[700,0])],col)+path([sum([j*32,0],vector(alpha,-700)),sum([j*32,0],vector(alpha,700))],col)
   }
  }
  const p=vector(t,160),{a,b}=coordinates(t,alpha)
  art+=ring(160,'#516174',22)+ring(160,'#101824',19)+ring(160,'#c2d2e1',1,'stroke-dasharray="5 6"')
  if(mode!==1)art+=path([[0,0],[a*1.6,0],p],blue,2,'stroke-dasharray="5 4"')
  art+=path([[0,0],p],gold,2)+dot([0,0],4,white)+`<g transform="rotate(${-t}) translate(160 0)"><path d="M-7 -10H7V11H-7Z" fill="#060813"/><path d="M0 -13L6 7H-6Z" fill="${red}"/><path d="M-7 10H7" stroke="white" stroke-width="2"/></g>`
  result=mode===1?'r = 100 m  ·  θ = '+t+'°':(mode?'a, b':'x, y')+' = ('+fmt(a)+', '+fmt(b)+') m'
  math=mode===1?'x = r cos θ   ·   y = r sin θ':mode===2?'x = a + b cos '+alpha+'°   ·   y = b sin '+alpha+'°':'x² + y² = 10,000 m²'
 }else if(chapter===1){
  const planet=vector(t,134)
  art+=series(150,i=>dot(vector(i*137.5,Math.sqrt(i/150)*197),.3+i%4*.23,'#cae6ff9c')).join('')
  art+=ring(134,grid,2)+dot([0,0],56,'url(#sun)')+dot([0,0],18,gold)+dot(planet,10,white)
  art+=arrow(planet,t+90,78,blue)+arrow(planet,t+180,65,red)
  result='Blue · velocity     /     Red · inward acceleration'
  math='a = v² / r   ·   At twice the speed, the same radius needs four times the acceleration.'
 }else if(chapter===2){
  for(let k=1;k<6;k++)art+=ring(36*k,grid)
  for(let j=0;j<16;j++){
    const pts=series(1081,i=>rose(i/3,t).map(n=>n*(182-j*6)))
    art+=path(pts,j%2?gold:red,1.35,'opacity="'+(1-j*.045)+'"')
  }
  result=t%2?t+' petals':(2*t)+' petals'
  math='r = cos('+t+'θ)   ·   x = r cos θ   ·   y = r sin θ'
 }else{
  const dest=destinations(t),size=new Set(dest).size
  dest.forEach((d,i)=>{art+=path([vector(i*3,176),vector(d*3,176)],i%2?red:blue,1.15,'opacity=".69"')})
  for(const d of new Set(dest))art+=dot(vector(d*3,176),2,gold)
  result=size+' distinct outputs  ·  '+(size===120?'Reversible':'Information lost')
  math='f(n) = '+t+'n mod 120   ·   '+(size===120?'The key and 120 share no factor above 1.':'Each output used has '+(120/size)+' possible inputs.')
 }
 $('sketch').innerHTML='<defs><clipPath id="limit"><circle r="216"/></clipPath><radialGradient id="sun"><stop stop-color="#ffda8e"/><stop offset="1" stop-color="#ff451500"/></radialGradient></defs><g clip-path="url(#limit)">'+art+'</g>'
 $('readout').textContent=result;$('math').textContent=math
}
function open(i){
 chapter=i
 const [title,story,label,min,max,v,related,url,alt]=chapters[i]
 steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('question').textContent=title;$('story').textContent=story;$('variable').textContent=label
 $('sketch').setAttribute('aria-label',alt)
 $('measures').hidden=i!==0
 const input=$('angle'),prev=input.value
 input.min=min;input.max=max;input.value=i===1&&steps[0].dataset.seen?prev:v
 steps[0].dataset.seen=i===0?'yes':''
 $('related').textContent=related;$('related').href='/'+url+'/'
 $('next').textContent=['Follow the orbit','Grow a flower','Find the code','Back to racing'][i]
 draw()
}
steps.forEach((button,i)=>button.onclick=()=>open(i))
modes.forEach((button,i)=>button.onclick=()=>{mode=i;modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));draw()})
$('next').onclick=()=>{open((chapter+1)%4);steps[chapter].focus({preventScroll:true});document.querySelector('.steps').scrollIntoView({block:'nearest'})}
$('angle').oninput=$('tilt').oninput=draw
open(0)
