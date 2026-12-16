import * as T from 'three'
import {LENGTH,trackAt,speedGuide} from './physics.js'

// World-locked arrows. Cost stays fixed as the circuit grows. The speed
// envelope is sampled once per marker for the selected wing and mass.
export function racingLine(scene,config){
  const shape=new T.Shape()
  shape.moveTo(-.62,-.98)
  shape.lineTo(0,.13);shape.lineTo(.62,-.98);shape.lineTo(.62,-.18)
  shape.lineTo(0,1.1);shape.lineTo(-.62,-.18);shape.closePath()
  const geometry=new T.ShapeGeometry(shape)
  const paint=new T.MeshBasicMaterial({transparent:true,opacity:.82,side:T.DoubleSide,
    toneMapped:false,depthWrite:false})
  const count=21,markers=new T.InstancedMesh(geometry,paint,count)
  const steps=Math.ceil(LENGTH/5),spacing=LENGTH/steps
  const rail=Array.from({length:steps},(_,i)=>{
    const s=i*spacing,p=trackAt(s)
    const transform=new T.Matrix4().makeRotationY(Math.atan2(p.tx,p.tz))
      .multiply(new T.Matrix4().makeRotationX(Math.PI/2))
    transform.setPosition(p.x,.044,p.z)
    return {transform,speed:speedGuide(s,config)}
  })
  markers.frustumCulled=false
  markers.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(markers)
  const color=new T.Color()
  return state=>{
    markers.visible=state.guide
    if(!markers.visible)return
    const first=Math.floor(state.distance/spacing)+2
    for(let i=0;i<count;i++){
      const {transform,speed}=rail[(first+i)%steps]
      markers.setMatrixAt(i,transform)
      const diff=speed-state.v
      color.setHex(diff<0?0xff3620:diff<5?0xffb433:0x48f6d2)
      markers.setColorAt(i,color.multiplyScalar((1-i/count)**1.25))
    }
    markers.instanceMatrix.needsUpdate=true
    markers.instanceColor.needsUpdate=true
  }
}

// A single pass on hardware without mirror render targets. The streaks
// follow the 85 pairs of floodlights around the track, rather than the camera.
export function asphaltShader(grain){
  return new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{grain:{value:grain},cycles:{value:13*85/LENGTH}},
    vertexShader:`varying vec2 road;
      void main(){road=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 road;
      uniform sampler2D grain;
      uniform float cycles;
      void main(){
        float n=texture2D(grain,road*5.).r-.53;
        float rough=texture2D(grain,road*vec2(2.,.46)).r-.53;
        float side=abs(road.x-.5+n*.09);
        float lamp=pow(max(0.,cos((road.y*cycles+.16*rough)*6.283185)),4.);
        float band=exp(-abs(side-.411)*16.);
        float rubber=smoothstep(.02,.12,abs(side-.082));
        vec3 c=vec3(.024,.033,.049)*(.66+.34*rubber+n*2.6+rough);
        c+=vec3(.33,.48,.67)*(.05+.95*band)*(.14+lamp)*max(0.,.42+2.2*n+rough);
        c+=vec3(.092,.009,.005)*smoothstep(.42,.5,side)*(.7+rough);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

// Silhouettes in the middle distance give the mountain panorama parallax.
export function forest(scene,random){
  const count=490,geometry=new T.ConeGeometry(1,1,7)
  const material=new T.MeshLambertMaterial({color:0x132f39})
  const pines=new T.InstancedMesh(geometry,material,count*3)
  const dummy=new T.Object3D(),color=new T.Color()
  let index=0
  for(let i=0;i<count;i++){
    const distance=165+random()*(LENGTH-320),p=trackAt(distance)
    const side=(random()>.5?-1:1)*(21+random()*33)
    const h=5+random()*13
    color.setScalar(.35+random()*.8)
    for(let j=0;j<3;j++){
      const radius=h*(.19-.036*j)
      dummy.scale.set(radius,h*.6,radius)
      dummy.position.set(p.x+side*p.tz,h*(.24+j*.23),p.z-side*p.tx)
      dummy.rotation.y=random()*Math.PI
      dummy.updateMatrix()
      pines.setColorAt(index,color);pines.setMatrixAt(index++,dummy.matrix)
    }
  }
  scene.add(pines)
}

export function brakeReflection(car,haloMap){
 const mat=new T.MeshBasicMaterial({map:haloMap,color:0xff1c04,transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,toneMapped:false})
 const glow=new T.Mesh(new T.PlaneGeometry(1.75,4.4),mat)
 glow.rotation.x=-Math.PI/2;glow.position.set(0,.088,-3.15);car.add(glow)
 return active=>{mat.opacity=active?.9:.18}
}

// Batch trackside boxes before allocating geometry. This avoids thousands of
// throw-away GPU buffers and individual scene-graph nodes at startup.
export function staticBoxes(scene){
 const groups=new Map()
 const unit=new T.BoxGeometry(1,1,1)
 return {
  add(w,h,d,mat,x,y,z){
   if(!groups.has(mat))groups.set(mat,[])
   const o=new T.Object3D()
   o.scale.set(w,h,d);o.position.set(x,y,z)
   groups.get(mat).push(o)
   return o
  },
  flush(){
   for(const [mat,items] of groups){
    const batch=new T.InstancedMesh(unit,mat,items.length)
    for(const [i,o] of items.entries()){
     o.updateMatrix()
     batch.setMatrixAt(i,o.matrix)
    }
    scene.add(batch)
   }
   groups.clear()
  }
 }
}
