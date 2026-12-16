// Uniform periodic cubic B-spline, metres. Integrate speed along the parametric
// curve once, then invert the table for distance-based sampling.
const points=[[270,-170],[270,0],[270,180],[154,185],[86,65],[5,70],
 [-90,235],[-230,210],[-312,95],[-205,8],[-260,-145],[-105,-225],
 [30,-88],[128,-180],[270,-285]]
const N=points.length*256, arc=new Float64Array(N+1)
function curve(u){
 const i=Math.floor(u), t=u-i, q=1-t
 const a=points[(i+points.length-1)%points.length],b=points[i%points.length],
 c=points[(i+1)%points.length],d=points[(i+2)%points.length]
 const pos=k=>(q**3*a[k]+(3*t**3-6*t*t+4)*b[k]+(1+3*t+3*t*t-3*t**3)*c[k]+t**3*d[k])/6
 const vel=k=>(-q*q*a[k]+(3*t*t-4*t)*b[k]+(1+2*t-3*t*t)*c[k]+t*t*d[k])/2
 const acc=k=>q*a[k]+(3*t-2)*b[k]+(1-3*t)*c[k]+t*d[k]
 const dx=vel(0),dz=vel(1),speed=Math.hypot(dx,dz)
 const turn=(dx*acc(1)-dz*acc(0))/speed**3
 return {x:pos(0),z:pos(1),tx:dx/speed,tz:dz/speed,curvature:Math.abs(turn),turn,speed}
}
for(let i=1;i<=N;i++)arc[i]=arc[i-1]+curve(1+(i-.5)/256).speed/256
export const LENGTH=arc[N]
export function trackAt(distance){
 const s=((distance%LENGTH)+LENGTH)%LENGTH
 let lo=0,hi=N
 while(hi-lo>1){const m=(lo+hi)>>1;if(arc[m]<=s)lo=m;else hi=m}
 return curve(1+(lo+(s-arc[lo])/(arc[hi]-arc[lo]))/256)
}
