import {trackAt,LENGTH} from './track.js'

// The onboard mount follows the heading of the chassis, not a point on the ideal line.
export function driverView(state, aspect) {
  const p = trackAt(state.distance)
  const yaw = Math.atan2(p.tx, p.tz) - state.heading
  const fx=Math.sin(yaw), fz=Math.cos(yaw)
  const x=p.x-p.tz*state.offset, z=p.z+p.tx*state.offset
  const pitch=Math.max(-.07,Math.min(.07,state.a*.002))
  const eye=[x-.48*fx,1.40,z-.48*fz]
  const aim=[x+13*fx,.48+pitch,z+13*fz]
  const fov = aspect < 1 ? 87 : Math.max(55,Math.min(73,107/aspect))
  return {eye,aim,fov}
}

// Sign distances follow arc length. They mark the approach to maximum
// curvature, not a prescription for braking at any particular speed.
export function apexSigns() {
  const signs=[]
  for(let s=1;s<LENGTH;s++){
    const p=trackAt(s)
    if (p.curvature<1/80 || trackAt(s-1).curvature>=p.curvature ||
        trackAt(s+1).curvature>=p.curvature) continue
    for (const metres of [100,50]){
      const at=trackAt(s-metres)
      const side=Math.sign(p.turn)*8.15
      signs.push({metres,apex:s,x:at.x+side*at.tz,z:at.z-side*at.tx,
        yaw:Math.atan2(at.tx,at.tz)+Math.PI})
    }
  }
  return signs
}
