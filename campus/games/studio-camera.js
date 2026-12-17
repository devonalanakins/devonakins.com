// Use a radial envelope around the turntable. At each height the farthest
// vertex bounds every yaw, preventing zoom pulsing while the car rotates.
export const studioFov = 28
export const centre = [0,.63,.32]
export function turntable(car){
  const bands=new Map()
  car.updateMatrixWorld(true)
  car.traverse(part=>{
    if(!part.isMesh)return
    const p=part.geometry.attributes.position,e=part.matrixWorld.elements
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const u=e[0]*x+e[4]*y+e[8]*z+e[12]-centre[0]
      const v=e[1]*x+e[5]*y+e[9]*z+e[13]-centre[1]
      const w=e[2]*x+e[6]*y+e[10]*z+e[14]-centre[2]
      // Store both ends of a 2 cm height band so rounding never underestimates.
      const b=Math.floor(v*50),radius=Math.hypot(u,w)
      for(const edge of [b,b+1])bands.set(edge,Math.max(radius,bands.get(edge)||0))
    }
  })
  return (pitch,aspect)=>{
    const cp=Math.cos(pitch),sp=Math.sin(pitch)
    const k=1/(.919*Math.tan(studioFov*Math.PI/360))
    const side=Math.hypot(cp,k/aspect)
    let distance=7
    for(const [b,r] of bands){
      const h=b/50
      distance=Math.max(distance,
        h*sp+r*side,
        h*(sp+k*cp)+r*Math.abs(cp-k*sp),
        h*(sp-k*cp)+r*Math.abs(cp+k*sp))
    }
    return distance
  }
}
