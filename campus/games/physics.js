import {capacity,hybrid} from './racecraft.js'
import {LENGTH,trackAt} from './track.js'
export {LENGTH,trackAt}
export const G=9.80665,RHO=1.225,DT=1/120
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export const DEFAULT={mass:800,wing:1,mu:1.45}
export function setup(mass,wing,mu=1.45){
  return {mass:clamp(Number.isFinite(mass)?mass:800,700,1000),
    wing:clamp(Number.isFinite(wing)?wing:1,0,2),mu:clamp(Number.isFinite(mu)?mu:1.45,.7,1.6)}
}
export function initial(){return {energy:capacity,distance:0,offset:0,heading:0,v:0,time:0,penalties:0,off:false,done:false,a:0}}
export function forces(v,distance,config,throttle=0,brake=0,curvature=trackAt(distance).curvature){
  const {mass,wing,mu}=config
  const drag=.5*RHO*(.85+.35*wing)*v*v
  const downforce=.5*RHO*(.8+1.2*wing)*v*v
  const available=mu*(mass*G+downforce)
  const lateral=mass*v*v*Math.abs(curvature)
  const traction=Math.sqrt(Math.max(0, available**2-lateral**2))
  const engine=Math.min(10500,510000/Math.max(v,1))*clamp(throttle,0,1)
  const braking=18000*clamp(brake,0,1)
  const longitudinal=clamp(engine-braking,-traction,traction)
  const rolling=.014*mass*G
  return {drag,downforce,available,lateral,traction,engine,braking,
    grip:lateral/available, net:longitudinal-drag-rolling}
}
export function step(state,config,input={},dt=DT){
  if(state.done)return state
  dt=clamp(Number.isFinite(dt)?dt:0,0,.05)
  const p=trackAt(state.distance)
  const manual=config.assist==='manual'
  // Frenet coordinates: positive offset is to the driver's right.
  const metric=1-state.offset*p.turn
  const desired=manual?clamp(input.steer||0,-1,1)*Math.min(.08,22/Math.max(1,state.v**2)):
    p.turn/metric-state.heading*.115-state.offset*.004
  const f=forces(state.v,state.distance,config,Number(input.throttle)||0,Number(input.brake)||0,desired)
  const demand=clamp(f.grip,0,1)
  const actual=desired/Math.max(1,f.grip)
  const {energy,extra,charge}=hybrid(state,input,f,dt)
  const a=(f.net+extra)/config.mass
  let v=Math.max(0,state.v+a*dt)
  const ds=(state.v+v)*.5*dt
  const along=ds*Math.cos(state.heading)/metric
  let heading=clamp(state.heading+actual*ds-p.turn*along,-.68,.68)
  let offset=state.offset+Math.sin((state.heading+heading)/2)*ds
  const off=Math.abs(offset)>5.65
  // Arcade recovery: scrub speed on the shoulder and guide back inbounds.
  if(off){
    offset=clamp(offset,-6,6)
    v=Math.max(0,v-15*dt)
    heading=-Math.sign(offset)*.09
  }
  const done=state.distance+along>=LENGTH
  const fraction=done&&along>0?(LENGTH-state.distance)/along:1
  return {energy,boosting:extra>0,charging:charge>0,distance:Math.min(LENGTH,state.distance+along),heading,offset,v,
    time:state.time+dt*fraction,penalties:state.penalties+Number(off&&!state.off),off,done,
    a:(v-state.v)/(dt||1),demand,sliding:f.grip>1}
}
// Ideal steady-state speed at which the curve requires all available lateral grip.
export function limitAt(s,c){
 const k=c.mass*trackAt(s).curvature-c.mu*.5*RHO*(.8+1.2*c.wing)
 return k<=0?Infinity:Math.sqrt(c.mu*c.mass*G/k)
}
export function speedGuide(s,c){
 let speed=96
 for(let d=0;d<=180;d+=6){
   const bound=.88*limitAt(s+d,c)
   speed=Math.min(speed,Math.sqrt(bound*bound+2*11*d))
 }
 return speed
}

// Both display and scoring use exactly the same deterministic reference driver.
export function paceStep(s){
 const goal=speedGuide(s.distance,DEFAULT)*.79
 return step(s,DEFAULT,{throttle:s.v<goal,brake:s.v>goal+1})
}
export function scoredTime(s){return s.time+2*s.penalties}
export function classify(driver,ghost){
 // A driver crossing first can still lose on corrected time.
 for(let i=0;!ghost.done&&i<120*150;i++)ghost=paceStep(ghost)
 const score=scoredTime(driver),reference=scoredTime(ghost)
 return {score,reference,won:ghost.done&&score<reference}
}
