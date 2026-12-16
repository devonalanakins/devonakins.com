import {instrumentation} from './racecraft.js'

// Build one local graph after a deliberate tap. Smooth every control change.
export function engine(context){
  const master=context.createGain(), filter=context.createBiquadFilter()
  master.gain.value=0
  filter.type='lowpass'
  filter.Q.value=.7
  filter.connect(master).connect(context.destination)
  const voices=[['triangle',1,.32],['sawtooth',3,.12],['square',6.02,.054],['sine',9,.046]].map(([type,ratio,weight])=>{
    const source=context.createOscillator(), gain=context.createGain()
    source.type=type
    gain.gain.value=weight
    source.connect(gain).connect(filter)
    source.start()
    return {source,ratio}
  })
  const buffer=context.createBuffer(1,context.sampleRate,context.sampleRate)
  const values=buffer.getChannelData(0)
  for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1
  const noise=context.createBufferSource(), wind=context.createGain()
  noise.buffer=buffer
  noise.loop=true
  wind.gain.value=0
  noise.connect(wind).connect(filter)
  noise.start()
  let prev=1
  return (state,throttle,active)=>{
    const now=context.currentTime,{gear,rpm}=instrumentation(state.v)
    for(const {source,ratio} of voices)source.frequency.setTargetAtTime(ratio*rpm/60,now,.032)
    filter.frequency.setTargetAtTime(530+rpm*.11+throttle*1450+(state.boosting?800:0),now,.05)
    wind.gain.setTargetAtTime(.14*Math.min(1,state.v/70)**2+(state.sliding?.18:0)+(state.off?.3:0),now,.04)
    const volume=active?.11+.088*throttle:0
    master.gain.cancelScheduledValues(now)
    if(active&&prev<gear)master.gain.setValueAtTime(volume*.28,now)
    master.gain.setTargetAtTime(volume,now,.045)
    prev=gear
  }
}
