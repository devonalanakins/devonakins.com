// W3C Standard Gamepad mapping. Ignore non-standard layouts and avoid device IDs.
export function readPad(pad){
 if(!pad||pad.connected===false||pad.mapping!=='standard')return null
 const button=i=>!!pad.buttons[i]?.pressed
 const analog=i=>Math.max(0,Math.min(1,pad.buttons[i]?.value||Number(button(i))))
 const raw=pad.axes[0]||0
 const stick=Math.sign(raw)*Math.max(0,Math.min(1,(Math.abs(raw)-.13)/.87))
 return {
  steer:Number(button(15))-Number(button(14))||stick,
  throttle:Math.max(analog(7),analog(0)),brake:Math.max(analog(6),analog(1)),
  boost:button(5),start:button(9),accept:button(0),restart:button(3),camera:button(2)
 }
}

export function gamepad(callback){
 if(!navigator.getGamepads)return
 let last=null
 function poll(){
  let pad
  try{pad=readPad(Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard'&&p.connected))}
  catch{return}
  if(pad||last)callback(pad,last)
  last=pad
  requestAnimationFrame(poll)
 }
 requestAnimationFrame(poll)
}
