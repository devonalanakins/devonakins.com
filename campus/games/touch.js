import {steeringAxis} from './racecraft.js'

// Capture on the original element so the left and right thumbs can move
// independently, even when either slides past a button boundary.
export function touchControls({pedals,steering,manual,press,toggle,active}){
  let steer=0,boost=false,steeringPointer=null
  const cancel=[]
  for(const button of pedals){
    const id=button.id,turn=id==='left'||id==='right'
    let pointer=null,base=0,drag=false
    const move=e=>{
      if(pointer!==e.pointerId||!active())return
      if(turn&&drag){
        const {left,width}=steering.getBoundingClientRect()
        steer=steeringAxis(e.clientX,left,width)
      }
      if(id==='gas')boost=base-e.clientY>(boost?14:28)
    }
    button.onpointerdown=e=>{
      if(!active()||e.button!==0||pointer!==null||(turn&&steeringPointer!==null))return
      pointer=e.pointerId
      button.setPointerCapture(pointer)
      base=e.clientY
      drag=turn&&manual&&e.pointerType!=='mouse'
      if(turn)steeringPointer=pointer
      if(!drag)press(id,true)
      move(e)
    }
    button.onpointermove=move
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if(pointer!==e.pointerId)return
      pointer=null
      if(id==='gas')boost=false
      if(turn){steer=0;steeringPointer=null}
      if(!drag)press(id,false)
    }
    cancel.push(()=>{
      if(pointer===null)return
      const id=pointer
      pointer=null
      if(button.hasPointerCapture(id))button.releasePointerCapture(id)
    })
    button.oncontextmenu=e=>e.preventDefault()
    button.onclick=e=>{if(e.detail===0)toggle(id)}
  }
  return {get steer(){return steer},get boost(){return boost},clear(){
    steer=0;boost=false
    steeringPointer=null
    for(const reset of cancel)reset()
  }}
}
