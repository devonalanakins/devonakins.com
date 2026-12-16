import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Combine fixed parts in local coordinates. Separate materials still share
// their original lighting state. Movable parts keep independent transforms.
export function batchParts(group,except=new Set()){
 const batches=new Map()
 for(const o of [...group.children]){
   if(!o.isMesh||except.has(o)||o.material.transparent)continue
   if(!batches.has(o.material))batches.set(o.material,[])
   batches.get(o.material).push(o)
 }
 for(const [mat,parts] of batches){
   if(parts.length<2)continue
   const pieces=parts.map(o=>{
     o.updateMatrix()
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
     return g.applyMatrix4(o.matrix)
   })
   const geometry=mergeGeometries(pieces)
   if(!geometry)continue
   for(const o of parts)group.remove(o)
   group.add(new T.Mesh(geometry,mat))
   for(const g of pieces)g.dispose()
 }
}

export function runningGear(car,materials,box){
 const {rubber,silver,carbon,amber,paint}=materials
 const wheels=[]
 const profile=[[-.25,.30],[-.265,.41],[-.26,.46],[-.22,.486],[-.18,.494],
  [.18,.494],[.22,.486],[.26,.46],[.265,.41],[.25,.30]].map(([x,r])=>new T.Vector2(r,x))
 const tire=new T.LatheGeometry(profile,56)
 const disk=new T.CylinderGeometry(.309,.309,.525,40)
 const bearing=new T.CylinderGeometry(.088,.088,.59,16)
 const band=new T.TorusGeometry(.384,.012,6,56)
 for(const sign of [-1,1])for(const front of [false,true]){
   const pivot=new T.Group()
   pivot.position.set(sign,.5,front?1.55:-1.5)
   const rolling=new T.Group()
   car.add(pivot);pivot.add(rolling)
   for(const [geometry,mat] of [[tire,rubber],[disk,carbon],[bearing,silver]]){
     const m=new T.Mesh(geometry,mat)
     m.rotation.z=Math.PI/2;rolling.add(m)
   }
   for(const outside of [-1,1]){
     const ring=new T.Mesh(band,amber)
     ring.rotation.y=Math.PI/2;ring.position.x=outside*.266;rolling.add(ring)
   }
   for(let k=0;k<10;k++){
     const t=k*Math.PI/5
     const spoke=box(.027,.036,.215,k===0?paint:silver,sign*.268,Math.sin(t)*.18,Math.cos(t)*.18,rolling)
     spoke.rotation.x=-t+.23
   }
   batchParts(rolling)
   wheels.push({front,pivot,rolling})
 }
 // Rear impact structure, suspension wishbones, twin exhaust lip, diffuser fins.
 const exhaust=new T.Mesh(new T.TorusGeometry(.104,.021,8,28),silver)
 exhaust.position.set(0,.82,-2.36);car.add(exhaust)
 const bore=new T.Mesh(new T.CylinderGeometry(.09,.09,.17,24),carbon)
 bore.rotation.x=Math.PI/2;bore.position.set(0,.82,-2.30);car.add(bore)
 for(const side of [-1,1]){
   for(const k of [-1,1]){
     const arm=box(.77,.039,.045,silver,.58*side,.575,-1.82+k*.12,car)
     arm.rotation.z=-.28*side;arm.rotation.y=.64*side*k
   }
   for(let k=0;k<3;k++){
     const foil=box(.78,.038,.14,carbon,.48*side,.31+.08*k,2.59-.125*k,car)
     foil.rotation.x=.25
   }
   box(.042,.305,.84,paint,.957*side,.313,2.68,car)
   box(.046,.029,.875,silver,.96*side,.44,2.68,car)
   box(.046,.037,.78,paint,.958*side,1.439,-2.11,car)
   box(.847,.045,.32,carbon,.47*side,.265,-2.19,car).rotation.x=.29
 }
 return (distance,angle)=>{
   for(const w of wheels){
     w.rolling.rotation.x=distance/.494
     if(w.front)w.pivot.rotation.y=angle
   }
 }
}
