import {batchParts,runningGear} from './chassis.js'
import {framePressure} from './racecraft.js'
import {staticBoxes,racingLine,forest,brakeReflection,asphaltShader} from './lighting.js'
import {driverView} from './driver.js'
import {distanceBoards} from './trackside.js'
import {grandstand,branding} from './stands.js'
import {surface} from './surface.js'
import * as T from 'three'
import {LENGTH,trackAt} from './physics.js'
export function makeScene(canvas,config){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  const mobile=matchMedia('(pointer:coarse)').matches
  const quality=Math.min(devicePixelRatio,2.5,Math.sqrt(2650000/(innerWidth*innerHeight)))
  const autoQuality=Math.min(quality,mobile?1.75:2)
  renderer.setPixelRatio(quality)
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.27
  const scene=new T.Scene();scene.background=new T.Color(0x07101e);scene.fog=new T.FogExp2(0x12233c,.0034)
  const camera=new T.PerspectiveCamera(62,1,.1,1300)
  // Lighting needs only a low-frequency version of the panorama. Limit the
  // radiance prefilter, while retaining a sharp full-resolution background.
  const env=new T.TextureLoader().load('/assets/sky.webp',texture=>{
    const map=document.createElement('canvas')
    map.width=512;map.height=256
    map.getContext('2d').drawImage(texture.image,0,0,512,256)
    const lightMap=new T.CanvasTexture(map)
    lightMap.mapping=T.EquirectangularReflectionMapping
    lightMap.colorSpace=T.SRGBColorSpace
    scene.environment=lightMap
    if(lastState)draw(lastState)
  })
  env.colorSpace=T.SRGBColorSpace
  scene.environmentIntensity=.95
  const dome=new T.Mesh(new T.CylinderGeometry(720,720,510,96,1,true),
    new T.MeshBasicMaterial({map:env,side:T.BackSide,fog:false,toneMapped:false}))
  const skyUV=dome.geometry.attributes.uv
  for(let i=0;i<skyUV.count;i++)skyUV.setX(i,Math.abs(skyUV.getX(i)*2-1))
  dome.rotation.y=1.6;dome.position.y=40;scene.add(dome)
  let lastState
  scene.add(new T.HemisphereLight(0xb9d8ff,0x29313d,1.12))
  const sun=new T.DirectionalLight(0xcaddff,2.4);sun.position.set(-80,120,35);scene.add(sun)
  const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.62,...extra})
  const asphalt=material(0x292c34,{roughness:.43,metalness:.19}),ground=material(0x081018),kerb=material(0xe05a37),white=material(0xe1e7ef),dark=material(0x172737)
  const light=material(0xb1dfff,{emissive:0xb7d8ff,emissiveIntensity:4}),amber=material(0xfabe56,{emissive:0xf5a838,emissiveIntensity:1.3})
  const structures=staticBoxes(scene)
  function box(w,h,d,mat,x,y,z,parent=scene){
    if(parent===scene)return structures.add(w,h,d,mat,x,y,z)
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);parent.add(o);return o}
  const floor=new T.Mesh(new T.PlaneGeometry(2300,2300),ground);floor.rotation.x=-Math.PI/2;floor.position.y=-.09;scene.add(floor)
  function strip(offset,width,y,mat){const verts=[],indices=[],uv=[];const samples=720
    for(let i=0;i<=samples;i++){const p=trackAt(i/samples*LENGTH)
      for(const k of [-.5,.5]){const o=offset+k*width;verts.push(p.x+p.tz*o,y,p.z-p.tx*o);uv.push(k+.5,i/samples*LENGTH/width)}
      if(i<samples){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    const m=mat.clone();m.side=T.DoubleSide;const piece=new T.Mesh(g,m);scene.add(piece);return piece
  }
  // Procedural asphalt grain in linear color space.
  const noise=document.createElement('canvas');noise.width=noise.height=128;const ctx=noise.getContext('2d'),pixels=ctx.createImageData(128,128)
  let n=71;for(let i=0;i<pixels.data.length;i+=4){n=(n*1664525+1013904223)>>>0;const v=105+(n>>>26);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255}
  ctx.putImageData(pixels,0,0);const grain=new T.CanvasTexture(noise);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(7,7);grain.anisotropy=4;asphalt.map=grain;asphalt.bumpMap=grain;asphalt.bumpScale=.035
  const tarmac=strip(0,13,.01,asphalt)
  tarmac.material.dispose()
  tarmac.material=asphaltShader(grain)
  const line=racingLine(scene,config)
  const wet=renderer.extensions.has('EXT_color_buffer_float')?surface(tarmac.geometry,grain,innerHeight>innerWidth,mobile):null
  if(wet){scene.add(wet);tarmac.visible=false}
  let slow=0,grade=0,last=0,preset='Auto'
  function graphics(mode){
    preset=mode;slow=grade=last=0
    if(wet){wet.visible=mode!=='Performance';tarmac.visible=!wet.visible}
    renderer.setPixelRatio(mode==='Performance'?Math.min(quality,1.2):mode==='High'?quality:autoQuality)
  }
  strip(-6.65,.35,.035,white);strip(6.65,.35,.035,white)
  function trackBox(d,offset,w,h,len,y,mat){
    const p=trackAt(d)
    const o=box(w,h,len,mat,p.x+p.tz*offset,y,p.z-p.tx*offset)
    o.rotation.y=Math.atan2(p.tx,p.tz)
    return o
  }
  const wall=material(0x263243),silver=material(0xa8b7c4,{metalness:.65}),red=material(0xb41c0c,{emissive:0xff2414,emissiveIntensity:.65})
  const soft=document.createElement('canvas');soft.width=soft.height=128
  const brush=soft.getContext('2d'),glow=brush.createRadialGradient(64,64,0,64,64,64)
  for(const [pos,alpha] of [[0,1],[.07,.7],[.26,.22],[1,0]])glow.addColorStop(pos,'rgba(255,255,255,'+alpha+')')
  brush.fillStyle=glow;brush.fillRect(0,0,128,128)
  const haloMap=new T.CanvasTexture(soft)
  const lamps=[]
  for(const side of [-1,1]){
    strip(7.23*side,.9,.024,kerb)
    for(let i=0;i<340;i++){
      const d=i*LENGTH/340
      trackBox(d,side*7.23,.9,.035,2.79,.031,white)
      trackBox(d,side*8.8,.48,1.24,LENGTH/340+.18,.57,wall)
      trackBox(d,side*8.8,.54,.15,LENGTH/340+.18,1.19,i%8<4?red:white)
      trackBox(d,side*8.8,.52,.08,LENGTH/340+.18,.22,silver)
      if(i%2===0)trackBox(d,side*8.8,.075,3,.075,2.5,silver)
      if(i%4===0){
        trackBox(d,side*9.2,.16,8,.18,4,dark)
        trackBox(d,side*7.1,4.45,.12,.22,8,dark)
        const lamp=trackBox(d,side*5.9,2.0,.29,2.1,7.85,light)
        lamps.push(...lamp.position.toArray())
      }
    }
    for(let j=0;j<2;j++)strip(side*8.8,.065,2.5+1.2*j,dark)
    for(let i=0;i<85;i++){
      const d=i*LENGTH/85
      trackBox(d,side*8.48,.045,.11,13,.86,i%3===0?red:silver)
    }
    for(let i=0;i<15;i++){
      const d=-i*9+5
      trackBox(d,side*3.3,2.5,.025,.115,.036,white)
      trackBox(d,side*4.52,.1,.025,1.45,.036,white)
      trackBox(d,side*2.08,.1,.025,1.45,.036,white)
    }
  }
  const lightGeo=new T.BufferGeometry();lightGeo.setAttribute('position',new T.Float32BufferAttribute(lamps,3))
  scene.add(new T.Points(lightGeo,new T.PointsMaterial({map:haloMap,color:0xc7e5ff,transparent:true,opacity:.7,size:11,depthWrite:false,blending:T.AdditiveBlending})))
  const sheen=new T.MeshBasicMaterial({map:haloMap,color:0x749bd3,opacity:.35,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const streaks=new T.InstancedMesh(new T.PlaneGeometry(3,24),sheen,170)
  const marker=new T.Object3D()
  for(let i=0;i<170;i++){
    const p=trackAt(Math.floor(i/2)*LENGTH/85),o=i%2?5.6:-5.6
    marker.position.set(p.x+o*p.tz,.031,p.z-o*p.tx)
    marker.rotation.set(-Math.PI/2,Math.atan2(p.tx,p.tz),0,'YXZ')
    marker.updateMatrix();streaks.setMatrixAt(i,marker.matrix)
  }
  scene.add(streaks)
  // Original skyline with deterministic window placement: no remote assets.
  let seed=912;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
  const city=material(0x243952),windowMat=material(0x293449,{emissive:0xfecc90,emissiveIntensity:.19})
  for(let i=0;i<48;i++){
    const a=i/48*Math.PI*2,r=390+random()*145,h=13+random()*75,w=12+random()*27
    const x=Math.cos(a)*r,z=Math.sin(a)*r
    box(w,h,w,city,x,h/2,z)
    for(let y=5;y<h-2;y+=7)for(let j=-2;j<=2;j++)if(random()>.35){box(w*.1,.8,w+.08,windowMat,x+j*w*.16,y,z);box(w+.08,.8,w*.1,windowMat,x,y,z+j*w*.16)}
  }
  // Parallel pit lane and terraced grandstand.
  for(let j=0;j<24;j++){
    const z=6*j-96
    box(14,10,5.99,dark,249,5,z)
    for(let i=0;i<3;i++)for(let b=-1;b<=1;b++)box(.08,1.59,1.74,random()>.45?windowMat:city,256,1.7+i*3,z+b*1.88)
    box(4,.4,6,silver,256,10,z);box(.2,.12,6,light,258,10,z)
    for(let i=0;i<10;i++)box(1.6,.65,6,dark,284+i*1.4,1+i*.67,z)
    for(const x of [257.35,257.55]){
      box(.1,10,.19,silver,x,5,z+2.88)
      for(let k=0;k<3;k++)box(.1,.13,6,silver,x,3*k+.9,z)
    }
    box(.18,.22,6,red,257.68,6.6,z)
    box(.1,.14,6,light,257.68,3.76,z)
    box(.9,.08,5.95,light,282.4,10.68,z)
    box(.35,11,.35,dark,295,5.5,z);box(17,.35,6,wall,290,11,z)
    box(.2,.19,6,light,281.5,10.9,z)
  }
  forest(scene,random)
  grandstand(scene,random);branding(scene,trackAt);distanceBoards(scene)
  const start=trackAt(12)
  box(.9,7,.9,dark,start.x-8,3.5,start.z);box(.9,7,.9,dark,start.x+8,3.5,start.z)
  box(17,1.2,1.1,dark,start.x,6.5,start.z);box(14,.19,.2,amber,start.x,6.5,start.z-.62)
  for(let j=0;j<12;j++)box(1,.03,.7,j%2?dark:white,start.x-5.5+j,.05,trackAt(0).z)
  const signals=[]
  for(let i=-2;i<=2;i++){
    const lamp=material(0x110a0a,{emissive:0xff0e03,emissiveIntensity:0})
    const disc=new T.Mesh(new T.CylinderGeometry(.32,.32,.14,24),lamp)
    disc.rotation.x=Math.PI/2;disc.position.set(start.x+i*.94,6.78,start.z-.6)
    scene.add(disc);signals.push(lamp)
  }
  const car=new T.Group();scene.add(car)
  const paint=material(0xf32208,{metalness:.4,roughness:.17}),carbon=material(0x131922,{metalness:.25}),rubber=material(0x090a0d,{roughness:.48})
  function loft(sections,mat){
    const v=[],idx=[],count=12
    for(const [z,w,h,y] of sections)for(let i=0;i<count;i++){const t=i/count*Math.PI*2;v.push(Math.cos(t)*w,y+Math.sin(t)*h,z)}
    for(let j=0;j<sections.length-1;j++)for(let i=0;i<count;i++){const a=j*count+i,b=j*count+(i+1)%count;idx.push(a,b,a+count,b,b+count,a+count)}
    for(let i=1;i<count-1;i++){idx.push(0,i+1,i);const end=(sections.length-1)*count;idx.push(end,end+i,end+i+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const m=mat.clone();m.side=T.DoubleSide;car.add(new T.Mesh(g,m))
  }
  loft([[-2.28,.23,.16,.47],[-1.5,.58,.36,.52],[-.55,.64,.45,.55],[.55,.43,.35,.57],[1.5,.24,.2,.49],[2.72,.15,.1,.35]],paint)
  box(1.65,.08,3.25,carbon,0,.18,-.3,car)
  box(1.62,.16,.66,carbon,0,.27,2.9,car);box(1.9,.1,.43,paint,0,.4,2.9,car)
  for(const sign of [-1,1]){const side=box(.47,.28,1.5,paint,sign*.65,.42,-.45,car);side.rotation.y=sign*.09
    box(.38,.19,.04,carbon,sign*.65,.45,.31,car)
    box(.08,.035,1.2,white,sign*.83,.58,-.48,car)
  }
  const cockpit=new T.Mesh(new T.SphereGeometry(.37,20,12),carbon);cockpit.scale.set(.88,.62,1.45);cockpit.position.set(0,.89,.05);car.add(cockpit)
  const helmet=new T.Mesh(new T.SphereGeometry(.24,20,16),white);helmet.position.set(0,.99,-.08);car.add(helmet)
  const halo=new T.Mesh(new T.TorusGeometry(.42,.046,8,24,Math.PI),carbon);halo.rotation.x=-Math.PI/2;halo.position.set(0,1.09,.1);car.add(halo)
  box(.05,.35,.05,carbon,0,.95,.56,car)
  box(.09,.9,.09,carbon,-.58,.95,-2.06,car);box(.09,.9,.09,carbon,.58,.95,-2.06,car)
  box(1.95,.10,.66,paint,0,1.34,-2.08,car);box(1.9,.08,.35,carbon,0,1.2,-2.16,car)
  for(const side of [-1,1])box(.07,.32,.72,carbon,side*.96,1.31,-2.08,car)
  // Printed livery on the angled rear wing.
  const decal=document.createElement('canvas');decal.width=1024;decal.height=160
  const ink=decal.getContext('2d')
  const enamel=ink.createLinearGradient(0,0,0,160)
  enamel.addColorStop(0,'#ff4626');enamel.addColorStop(.17,'#d91c06');enamel.addColorStop(1,'#820b00')
  ink.fillStyle=enamel;ink.fillRect(0,0,1024,160)
  ink.fillStyle='#200807'
  for(const x of [0,35,70,875,910,945]){
    ink.beginPath();ink.moveTo(x,160);ink.lineTo(x+62,0);ink.lineTo(x+82,0);ink.lineTo(x+20,160);ink.fill()
  }
  ink.fillStyle='#fff';ink.font='italic 900 104px Arial';ink.textAlign='center'
  ink.fillText('FORMULA   PHYSICS',512,118,730)
  const livery=new T.CanvasTexture(decal);livery.colorSpace=T.SRGBColorSpace;livery.anisotropy=8
  const foil=new T.Mesh(new T.PlaneGeometry(1.83,.308),material(0xffffff,{map:livery,roughness:.34,side:T.DoubleSide}))
  foil.rotation.y=Math.PI;foil.rotation.order='YXZ';foil.rotation.x=-.24-.1*(lastState?.wing||1)
  foil.position.set(0,1.38,-2.51);car.add(foil)
  loft([[-2.17,.11,.09,.64],[-1.8,.18,.21,.8],[-.8,.25,.38,.95],[-.45,.22,.25,1.04]],paint)
  for(const sign of [-1,1]){
    for(let j=0;j<7;j++){
      const blade=box(.036,.19,.063,carbon,sign*.215,.94+j*.023,-1.42+j*.115,car)
      blade.rotation.x=-.38
    }
    for(const z of [-1.5,1.55]){
      const contact=new T.Mesh(new T.PlaneGeometry(.78,1.45),new T.MeshBasicMaterial({map:haloMap,color:0x000000,transparent:true,opacity:1,depthWrite:false}))
      contact.rotation.x=-Math.PI/2;contact.position.set(sign,.082,z);car.add(contact)
    }
    for(let j=0;j<8;j++)box(.045,.024,.02,red,sign*.963,1.21+j*.036,-2.53,car)
  }
  const tail=material(0xff382e,{emissive:0xff1600,emissiveIntensity:3})
  box(.24,.32,.12,carbon,0,.49,-2.33,car)
  for(let col=-1;col<=1;col++)for(let row=0;row<6;row++)box(.042,.03,.025,tail,col*.058,.375+row*.045,-2.402,car)
  const wheels=runningGear(car,{rubber,silver,carbon,amber,paint},box)
  const tailGlow=brakeReflection(car,haloMap)
  for(const sign of [-1,1]){
    for(const z of [-1.48,1.55])for(const h of [.32,.58]){
      const arm=box(.78,.055,.11,carbon,sign*.62,h,z,car);arm.rotation.y=sign*.29
    }
    box(.18,.14,.5,carbon,sign*.93,1.32,-2.16,car)
    box(.065,.2,.05,red,sign*.968,1.29,-2.44,car)
    for(let i=0;i<4;i++)box(.025,.17,.64,carbon,sign*(.2+i*.129),.2,-1.99,car)
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(5.3,8),new T.MeshBasicMaterial({map:haloMap,color:0x000000,transparent:true,opacity:1,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.075;car.add(shadow)
  const brakeLight=new T.Sprite(new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff2005}))
  brakeLight.position.set(0,.49,-2.46);car.add(brakeLight)
  // Onboard details stay attached to the chassis when the camera changes.
  for(const sign of [-1,1]){
    box(.45,.044,.08,carbon,sign*.64,.86,.53,car)
    box(.24,.13,.15,paint,sign*.9,.91,.53,car)
    box(.19,.085,.009,silver,sign*.9,.91,.45,car)
    box(.044,.07,.9,carbon,sign*.38,.87,-.02,car)
    box(.027,.024,.82,paint,sign*.38,.915,.015,car)
  }
  box(.44,.20,.055,carbon,0,.98,.37,car)
  box(.24,.105,.01,dark,0,.985,.338,car)
  const shiftLights=[]
  for(let j=0;j<11;j++){
    const led=new T.MeshBasicMaterial({color:0x242d33,toneMapped:false})
    box(.022,.014,.012,led,(j-5)*.03,1.065,.337,car)
    shiftLights.push(led)
  }
  batchParts(car,new Set([foil,helmet]))
  const ghost=car.clone()
  const phantom=new T.MeshBasicMaterial({color:0x57f1ff,transparent:true,opacity:.32,depthWrite:false})
  ghost.traverse(o=>{if(o.isMesh){if(o.material.transparent)o.visible=false;o.material=phantom;}if(o.isSprite)o.visible=false})
  phantom.side=T.DoubleSide
  phantom.forceSinglePass=true
  scene.add(ghost)
  structures.flush()
  const key=new T.PointLight(0xfff4e6,125,30,1.6);scene.add(key);
  function draw(state){
    lastState=state
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
    // Step down expensive reflections first on sustained slow frames.
    const now=performance.now()
    if(preset==='Auto'&&last&&!state.grid){
      slow=framePressure(slow,now-last)
      if(grade<1&&slow>=6){
        grade=1
        if(wet){wet.visible=false;tarmac.visible=true}
      }
      if(grade<2&&slow>=12){
        grade=2
        renderer.setPixelRatio(Math.min(autoQuality,1.24,Math.sqrt(810000/(w*h))))
      }
      if(grade<3&&slow>=20){
        grade=3
        renderer.setPixelRatio(Math.min(autoQuality,.92,Math.sqrt(400000/(w*h))))
      }
    }
    last=now
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
    signals.forEach((m,i)=>m.emissiveIntensity=i<state.lights?5:0)
    tail.emissiveIntensity=state.brake?4:1.1
    foil.rotation.x=-.21-.135*state.wing
    key.intensity=80+31*Math.cos(state.distance*85/LENGTH*2*Math.PI)
    camera.aspect=w/h
    line(state)
    tailGlow(state.brake)
    const p=trackAt(state.distance)
    const x=p.x-p.tz*state.offset,z=p.z+p.tx*state.offset
    key.position.set(x-p.tx*3+p.tz*3,6,z-p.tz*3-p.tx*3)
    const bend=Math.max(-1,Math.min(1,p.turn*state.v**2/23))
    wheels(state.distance,config.assist==='manual'?-state.steer*.19:-p.turn*3.2)
    car.position.set(x,0,z);car.rotation.y=Math.atan2(p.tx,p.tz)-state.heading
    brakeLight.scale.setScalar(state.brake?2.2:.8)
    ghost.visible=state.ghost>state.distance+3&&state.ghost-state.distance<180&&state.ghost<LENGTH
    if(ghost.visible){
      const rival=trackAt(state.ghost);ghost.position.set(rival.x,0,rival.z);ghost.rotation.y=Math.atan2(rival.tx,rival.tz)
    }
    const portrait=camera.aspect<1
    helmet.visible=!state.onboard
    if(state.onboard){
      const view=driverView(state,camera.aspect)
      camera.clearViewOffset()
      camera.position.set(...view.eye)
      camera.lookAt(...view.aim)
      camera.fov=view.fov+Math.min(5,state.v*.068)
      camera.rotateZ(.012*bend)
      camera.setViewOffset(w,h,0,h*.085,w,h)
      const level=state.revs*11
      shiftLights.forEach((led,i)=>led.color.set(i<level?(i<5?0x51f898:i<8?0xff3a26:0x8dccff):0x242d33))
      renderer.render(scene,camera)
      return
    }
    const lift=Math.max(-.12,Math.min(.095,state.a*.006))
    const back=state.grid?(portrait?9.6:6.18):(portrait?8.7:6.64+lift)
    const side=state.grid?(portrait?1.35:3.45):Math.sin(state.heading)*1.5-bend*.46
    camera.position.set(x-p.tx*back+side*p.tz,state.grid?1.84:2.31-lift,z-p.tz*back-side*p.tx)
    const ahead=trackAt(state.distance+(state.grid?2:13))
    camera.lookAt(ahead.x-p.tz*(state.offset*.65+side*.55),state.grid?.95:(portrait?.28:.36),ahead.z+p.tx*(state.offset*.65+side*.55))
    if(!state.grid)camera.rotateZ(.017*bend)
    camera.fov=(state.grid&&!portrait?36:portrait?67:49)+Math.min(13,state.v*.163)
    const offsetX=state.grid&&!portrait?-w*.204:0
    const offsetY=state.grid&&portrait?h*.28:state.grid?h*.04:portrait?h*.06:h*.022
    camera.setViewOffset(w,h,offsetX,offsetY,w,h)
    renderer.render(scene,camera)
  }
  return {draw,graphics,dispose(){wet?.dispose();renderer.dispose()}}
}
