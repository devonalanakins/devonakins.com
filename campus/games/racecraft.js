// Fictional hybrid system. Energy is in joules at the driven wheels.
// A limited extra 120 kW shares the same tire force budget as the engine.
export const capacity=540000
export const deployPower=120000
export const recoverPower=95000
export function hybrid(state, input, forces, dt) {
  const stored=state.energy??capacity
  const v=state.v
  if(!dt||v<1||state.off)return {energy:stored,extra:0,charge:0}
  if(input.brake>0){
    // Limit capture to a fraction of work actually removed by the brakes.
    const recovered=Math.min(capacity-stored,dt*recoverPower,
      dt*.52*Math.min(forces.traction,Math.max(0,forces.braking-forces.engine))*v)
    return {energy:stored+recovered,extra:0,charge:recovered/dt}
  }
  if(!input.boost||!input.throttle||stored<=0)return {energy:stored,extra:0,charge:0}
  const extra=Math.min(3200,Math.max(0,forces.traction-forces.engine),
    deployPower/v,stored/(v*dt))
  return {energy:Math.max(0,stored-extra*v*dt),extra,charge:0}
}
export function steeringAxis(x,left,width){
  const relative=(x-left)*2/width-1
  return Math.sign(relative)*Math.min(1,Math.max(0,(Math.abs(relative)-.06)/.79))
}
export function instrumentation(speed){
  const gear=Math.min(8,1+Math.floor(speed/11))
  const rpm=Math.round(3700+Math.min(1,speed/11)*4400+
    Math.min(1,(speed-(gear-1)*11)/11)*4000)
  return {gear,rpm,revs:(rpm-3700)/8400}
}
export function lightCount(remaining){
  return remaining<=0?0:Math.min(5,Math.max(1,1+Math.floor((3-remaining)*5/3)))
}

// Auto mode backs off on consecutive misses. A single stall (texture load,
// app switch) cannot permanently reduce resolution.
export function framePressure(pressure,elapsed){
  return Math.max(0,Math.min(24,pressure+(elapsed>100?4:elapsed>29?1:-1)))
}
