export const rad=degrees=>degrees*Math.PI/180
export function vector(angle,radius=1){
 const a=rad(angle)
 return [radius*Math.cos(a),radius*Math.sin(a)]
}
// Unit basis u=(1,0), w=(cos(alpha),sin(alpha)). A unique decomposition
// requires sin(alpha) != 0. The interface limits alpha to [50,130] to keep the components in frame.
export function coordinates(angle,alpha,radius=100){
 const [x,y]=vector(angle,radius)
 const [c,s]=vector(alpha)
 if(Math.abs(s)<1e-8)throw RangeError('The axes must point in different, nonparallel directions.')
 const b=y/s
 return {x,y,a:x-b*c,b}
}
export function rose(angle,petals){return vector(angle,Math.cos(petals*rad(angle)))}
export function destinations(multiplier,n=120){return Array.from({length:n},(_,i)=>i*multiplier%n)}
