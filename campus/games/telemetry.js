import { LENGTH, scoredTime, initial, paceStep, forces, setup, trackAt } from './physics.js'

// One completed lap per tab. Store numbers only, never device or driver IDs.
export const lapKey = 'lap-v1'
const fields = ['distance', 'time', 'v', 'a', 'offset', 'penalties']
export function packLap(trace, car) {
  return {
    mass: car.mass, wing: car.wing, assist: car.assist,
    samples: trace.map(p => fields.map(key => p[key])),
  }
}
export function readLap(raw) {
  if (!raw || !Array.isArray(raw.samples) || raw.samples.length < 2 ||
      raw.samples.length > 400 || !Number.isFinite(raw.mass) ||
      raw.mass < 700 || raw.mass > 1000 || ![0,1,2].includes(raw.wing) ||
      !['manual','auto'].includes(raw.assist)) return null
  const samples = []
  for (const row of raw.samples) {
    if (!Array.isArray(row) || row.length !== fields.length || !row.every(Number.isFinite)) return null
    const [distance,time,v,a,offset,penalties] = row
    const prev = samples.at(-1)
    if (v < 0 || v > 200 || Math.abs(a) > 250 || Math.abs(offset) > 6 ||
        time > 1e8 || !Number.isSafeInteger(penalties) || penalties > 1e6) return null
    if (!prev ? distance !== 0 || time !== 0 || penalties !== 0 || v !== 0 :
      distance <= prev.distance || distance > prev.distance + 7 ||
      time <= prev.time || penalties < prev.penalties) return null
    samples.push({distance,time,v,a,offset,penalties})
  }
  if (samples.at(-1).distance !== LENGTH) return null
  return { car: {...setup(raw.mass,raw.wing),assist:raw.assist}, samples }
}
export function referenceLap() {
  let state = initial()
  const samples = [state]
  for (let i=0; !state.done && i<18000; i++) {
    state = paceStep(state)
    if (state.distance - samples.at(-1).distance >= 5 || state.done) samples.push(state)
  }
  if (!state.done) throw Error('The pace car did not finish')
  return {car: {...setup(800,1),assist:'auto'}, samples}
}

// Both axes increase monotonically. Match laps by track distance, not frame index.
export function sampleAt(samples, value, field = 'distance') {
  let lo=0, hi=samples.length-1
  if (value <= samples[lo][field]) return samples[lo]
  if (value >= samples[hi][field]) return samples[hi]
  while (hi-lo>1) {
    const mid = (lo+hi)>>1
    if (samples[mid][field]<=value) lo=mid
    else hi=mid
  }
  const a=samples[lo], b=samples[hi]
  const t=(value-a[field])/(b[field]-a[field])
  const p={penalties:a.penalties}
  for (const k of fields.slice(0,-1)) p[k]=a[k]+t*(b[k]-a[k])
  return p
}
export function sectors(samples) {
  return [0,1,2].map(i => {
    const start=i*LENGTH/3, end=(i+1)*LENGTH/3
    return {start,end,time:sampleAt(samples,end).time-sampleAt(samples,start).time}
  })
}
export function position(point) {
  const p=trackAt(point.distance)
  return [p.x-p.tz*point.offset, p.z+p.tx*point.offset]
}
export function aero(point, car, wing) {
  const {drag,downforce}=forces(point.v,point.distance,{...car,wing})
  const baseline=forces(point.v,point.distance,car)
  return {drag, downforce, difference:drag-baseline.drag}
}
export function lapInsight(finish, pace) {
  const raw = finish.time-pace.time
  const penalty = finish.penalties*2
  const gap = scoredTime(finish)-scoredTime(pace)
  const result = Math.abs(gap)<.005?'The corrected scores are level to the nearest hundredth.':
    'You finished '+Math.abs(gap).toFixed(2)+' s '+(gap<0?'ahead':'behind')+' on corrected time.'
  if (penalty && raw<0 && gap>0)
    return 'You crossed '+(-raw).toFixed(2)+' s before the ghost. '+penalty+' s in penalties put you '+gap.toFixed(2)+' s behind. Try braking earlier before the tight bends.'
  if(penalty) return result+' Each trip off the track adds two seconds. Aim for a clean lap.'
  return result+' You stayed on the track for the whole lap.'
}
export function timeText(seconds) {
  const ticks=Math.round(seconds*100)
  return Math.floor(ticks/6000)+':'+((ticks%6000)/100).toFixed(2).padStart(5,'0')
}
