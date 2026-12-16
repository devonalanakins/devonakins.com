import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

export function studioLights(renderer,car){
  const scene=new T.Scene()
  const room=new RoomEnvironment()
  const generator=new T.PMREMGenerator(renderer)
  const reflection=generator.fromScene(room,.03)
  scene.environment=reflection.texture
  room.dispose()
  generator.dispose()
  scene.environmentIntensity=.85
  scene.add(car)
  const key=new T.DirectionalLight(0xfff2e3,1.86)
  key.position.set(4,8,5)
  const rim=new T.DirectionalLight(0x387aff,4.6)
  rim.position.set(-4,3,-4)
  const fill=new T.DirectionalLight(0xff5227,1.55)
  fill.position.set(2,3,-4)
  scene.add(key,rim,fill)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.94
  const mask=document.createElement('canvas')
  mask.width=mask.height=128
  const ctx=mask.getContext('2d')
  const shade=ctx.createRadialGradient(64,64,0,64,64,64)
  shade.addColorStop(0,'#000000fa')
  shade.addColorStop(.55,'#000000b0')
  shade.addColorStop(1,'#00000000')
  ctx.fillStyle=shade
  ctx.fillRect(0,0,128,128)
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(mask),transparent:true,depthWrite:false})
  for(const [x,z,w,d] of [[0,.15,3.8,7.5],[1,1.55,1.2,1.4],[-1,1.55,1.2,1.4],[1,-1.5,1.2,1.4],[-1,-1.5,1.2,1.4]]){
    const ground=new T.Mesh(new T.PlaneGeometry(w,d),shadow)
    ground.position.set(x,0,z)
    ground.rotation.x=-Math.PI/2
    scene.add(ground)
  }
  return camera=>renderer.render(scene,camera)
}

// Project the same mesh on devices with no WebGL2. Flat lighting and a painter's
// sort trade fine specular reflections for a working, rotatable model.
export function softwareStudio(canvas,car){
  const ctx=canvas.getContext('2d')
  const point=new T.Vector3(),normal=new T.Vector3(),side=new T.Vector3()
  const faces=[], vertices=[]
  const light=new T.Vector3(.55,1,.3).normalize()
  car.updateMatrixWorld(true)
  car.traverse(part=>{
    if(!part.isMesh)return
    const geometry=part.geometry, coords=geometry.attributes.position
    const offset=vertices.length
    for(let i=0;i<coords.count;i++){
      const v=new T.Vector3().fromBufferAttribute(coords,i).applyMatrix4(part.matrixWorld)
      vertices.push({v,x:0,y:0,z:0})
    }
    const index=geometry.index
    const at=i=>vertices[offset+(index?index.getX(i):i)]
    for(let i=0;i<(index?.count??coords.count);i+=3){
      const a=at(i),b=at(i+1),c=at(i+2)
      normal.subVectors(b.v,a.v).cross(side.subVectors(c.v,a.v)).normalize()
      faces.push({a,b,c,normal:normal.clone(),color:part.material.color,z:0})
    }
  })
  const matrix=new T.Matrix4()
  const rgb=new T.Color()
  return camera=>{
    const {width:w,height:h}=canvas
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    for(const p of vertices){
      point.copy(p.v).applyMatrix4(matrix)
      p.x=(point.x+1)*w*.5
      p.y=(1-point.y)*h*.5
      p.z=point.z
    }
    for(const f of faces)f.z=f.a.z+f.b.z+f.c.z
    faces.sort((a,b)=>b.z-a.z)
    ctx.clearRect(0,0,w,h)
    ctx.lineWidth=.7
    ctx.lineJoin='round'
    const direction=camera.position.clone().normalize()
    const halfway=direction.clone().add(light).normalize()
    for(const {a,b,c,normal:n,color} of faces){
      const area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
      if(Math.abs(area)<.15)continue
      const sign=n.dot(direction)<0?-1:1
      const shine=Math.max(0,n.dot(halfway)*sign)**26
      const edge=(1-Math.abs(n.dot(direction)))**4
      rgb.copy(color).multiplyScalar(.34+Math.max(0,n.dot(light)*sign)*.92)
      rgb.addScalar(.18*shine+.065*edge)
      rgb.b+=edge*.095
      ctx.fillStyle=ctx.strokeStyle=rgb.getStyle()
      ctx.beginPath()
      ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y)
      ctx.closePath()
      ctx.fill();ctx.stroke()
    }
  }
}
