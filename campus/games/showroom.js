import {centre,studioFov,turntable} from './studio-camera.js'
import * as T from 'three'
import {studioCar} from './studio-car.js'
import {softwareStudio,studioLights} from './studio-render.js'

export function createStudio(dialog,reduced){
  const stage=dialog.querySelector('.stage')
  const spin=dialog.querySelector('#spin')
  let canvas=document.createElement('canvas'),renderer
  try {
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
    if(context)renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  } catch { canvas=document.createElement('canvas') }
  const {car,paint}=studioCar(!renderer)
  const fit=turntable(car)
  const camera=new T.PerspectiveCamera(studioFov,1,.1,100)
  const draw=renderer?studioLights(renderer,car):softwareStudio(canvas,car)
  let yaw=.83,pitch=.29,drag,active=false,frame=0,last=0,auto=!reduced.matches
  function render(){
    const distance=fit(pitch,camera.aspect)
    const radius=distance*Math.cos(pitch)
    camera.position.set(radius*Math.sin(yaw),centre[1]+distance*Math.sin(pitch),radius*Math.cos(yaw)+centre[2])
    camera.lookAt(...centre)
    draw(camera)
  }
  function resize(){
    if(!active)return
    const {clientWidth:w,clientHeight:h}=stage
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio,2.5,Math.sqrt((renderer?3600000:1080000)/w/h))
    if(renderer) renderer.setSize(w*dpr,h*dpr,false)
    else {canvas.width=w*dpr;canvas.height=h*dpr}
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    render()
  }
  function loop(now){
    if(now-last>=(renderer?24:70)){
      yaw+=Math.min(100,now-last)*.00022
      last=now
      render()
    }
    frame=requestAnimationFrame(loop)
  }
  function update(){
    cancelAnimationFrame(frame)
    spin.setAttribute('aria-label',auto?'Pause rotation':'Start rotation')
    spin.classList.toggle('paused',!auto)
    if(active && auto && !document.hidden){
      last=performance.now()
      frame=requestAnimationFrame(loop)
    }
  }
  function rotate(dx,dy=0){
    auto=false
    update()
    yaw+=dx
    pitch=Math.max(.04,Math.min(1.48,pitch+dy))
    render()
  }
  spin.onclick=()=>{auto=!auto;update()}
  for(const button of dialog.querySelectorAll('[data-turn]')){
    button.onclick=()=>rotate(Number(button.dataset.turn)*Math.PI/6)
  }
  const colors=['#ff2b0f','#1672ff','#00c697','#eef3ff']
  const paints=dialog.querySelectorAll('[data-paint]')
  paints.forEach((button,i)=>{
    button.style.setProperty('--paint',colors[i])
    button.onclick=()=>{
      paint.color.set(colors[i])
      paints.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
      render()
    }
  })
  canvas.tabIndex=0
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','3D open-wheel car. Drag or use the arrow keys to turn and tilt.')
  canvas.onkeydown=e=>{
    const moves={ArrowLeft:[-.2],ArrowRight:[.2],ArrowUp:[0,.12],ArrowDown:[0,-.12]}
    if(Object.hasOwn(moves,e.key)){
      e.preventDefault()
      rotate(...moves[e.key])
    }
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag=e
    auto=false
    update()
  }
  canvas.onpointermove=e=>{
    if(drag?.pointerId!==e.pointerId)return
    rotate((drag.clientX-e.clientX)*5/canvas.clientWidth,(e.clientY-drag.clientY)*2/canvas.clientHeight)
    drag=e
  }
  canvas.onlostpointercapture=()=>{drag=null}
  stage.append(canvas)
  dialog.querySelector('.model-tools').hidden=false
  new ResizeObserver(resize).observe(stage)
  document.addEventListener('visibilitychange',update)
  reduced.addEventListener('change',()=>{if(reduced.matches){auto=false;update()}})
  return {
    start(){active=true;resize();update()},
    stop(){active=false;drag=null;update()},
  }
}
