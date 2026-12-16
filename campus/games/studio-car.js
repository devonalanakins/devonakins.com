import * as T from 'three'
import {batchParts, runningGear} from './chassis.js'

// Metres in the local chassis frame. Positive Z points toward the front wing.
// A lower tessellation is used by the software renderer on GPU-limited devices.
export function studioCar(cpu=false) {
  const car = new T.Group()
  const finish = (color, metalness, roughness) => new T.MeshStandardMaterial({
    color, metalness, roughness, side:T.DoubleSide,
  })
  const paint=finish(0xff2b0f,.46,.19)
  const carbon=finish(0x090f1a,.58,.33)
  const rubber=finish(0x08090d,.08,.56)
  const silver=finish(0x51586c,.75,.21)
  const ivory=finish(0xfff6df,.27,.25)
  const visor=finish(0x067aff,.85,.1)
  const amber=finish(0xff461a,.22,.33)
  const slices=cpu ? 12 : 40
  function add(geometry,material,x=0,y=0,z=0,parent=car){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const box=(w,h,d,mat,...args)=>add(new T.BoxGeometry(w,h,d),mat,...args)
  function oval(mat,x,y,z,a,b,c){
    const mesh=add(new T.SphereGeometry(1,slices,cpu?8:20),mat,x,y,z)
    mesh.scale.set(a,b,c)
    return mesh
  }
  function rod(mat,r,...points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    add(new T.TubeGeometry(curve,(points.length-1)*(cpu?2:6),r,cpu?5:10),mat)
  }
  // A rounded superellipse cross-section defined by z, height, radii and lateral centre.
  function shell(mat,sections,power=.78){
    const pos=[],idx=[]
    const smooth=x=>Math.sign(x)*Math.abs(x)**power
    sections.forEach(([z,y,rx,ry,x=0],i)=>{
      for(let j=0;j<slices;j++){
        const t=j*Math.PI*2/slices
        pos.push(x+rx*smooth(Math.cos(t)),y+ry*smooth(Math.sin(t)),z)
        const a=i*slices+j,b=i*slices+(j+1)%slices
        if(i)idx.push(a-slices,b-slices,a,a,b-slices,b)
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return add(g,mat)
  }
  shell(paint,[
    [-2.28,.55,.01,.1],[-1.9,.55,.22,.22],[-1.2,.57,.35,.32],
    [-.5,.61,.44,.36],[.15,.61,.44,.33],[.7,.63,.38,.28],[1.28,.65,.255,.218],
    [1.75,.633,.18,.17],[2.23,.535,.15,.125],[2.86,.358,.138,.105],[3.03,.307,.13,.085],[3.12,.275,.062,.048],[3.13,.27,.001,.002]
  ])
  shell(paint,[[-2.22,.72,.02,.02],[-1.83,.81,.115,.13],[-.99,.96,.175,.26],
    [-.68,1.06,.197,.34],[-.54,1.08,.186,.377],[-.4,1.07,.146,.36],[-.32,.98,.095,.1]])
  oval(carbon,0,1.311,-.423,.139,.119,.076)
  box(.32,.045,.075,carbon,0,1.49,-.55)
  box(.075,.082,.075,carbon,0,1.455,-.55)
  box(1.82,.057,3.36,carbon,0,.115,-.33)
  oval(carbon,0,.89,0,.346,.14,.64)
  oval(ivory,0,1.049,-.079,.216,.25,.227)
  oval(visor,0,1.089,.034,.213,.111,.165)
  rod(carbon,.038,[0,.823,.65],[0,1.16,.53])
  rod(carbon,.039,[-.36,.929,-.34],[-.39,1.13,.07],[0,1.16,.53],[.39,1.13,.07],[.36,.929,-.34])
  for(const s of [-1,1]){
    shell(paint,[[-1.6,.34,.01,.017,.37*s],[-1.1,.37,.23,.18,.47*s],
      [-.68,.406,.322,.233,.534*s],[-.04,.523,.35,.266,.608*s],
      [.28,.588,.328,.254,.635*s],[.48,.64,.311,.185,.626*s],[.57,.659,.249,.114,.615*s],[.585,.665,.19,.05,.6*s]],.61)
    oval(carbon,.63*s,.65,.552,.267,.115,.07)
    rod(ivory,.014,[.385*s,.81,.7],[.242*s,.778,1.39],[.139*s,.639,2.03],[.122*s,.412,2.85])
    rod(ivory,.012,[.837*s,.731,.48],[.959*s,.644,.21],[.947*s,.52,-.24],[.856*s,.437,-.7],[.701*s,.314,-1.1])
    rod(carbon,.023,[.83*s,.702,.49],[.966*s,.601,.21],[.946*s,.48,-.24],[.858*s,.396,-.7],[.68*s,.29,-1.1])
    // Keep the trailing floor edge and diffuser dark below the bright sidepods.
    box(.045,.073,2.07,carbon,s*.899,.175,-.284)
    box(.03,.015,2.07,paint,s*.905,.215,-.284)
    rod(carbon,.017,[.69*s,.153,.997],[.915*s,.305,.693],[.889*s,.52,.49])
    rod(carbon,.019,[.42*s,.81,.29],[.63*s,.95,.33])
    oval(paint,.689*s,.959,.334,.142,.06,.075)
    for(let i=0;i<6;i++){
      const vent=box(.224,.032,.048,carbon,.638*s,.818-.019*i,.066-.09*i)
      vent.rotation.x=-.22
      vent.rotation.y=.21*s
    }
    for(const level of [.34,.64])for(const k of [-1,1]){
      rod(carbon,.026,[.19*s,level+.09,1.55+k*.48],[.92*s,level,1.55])
      rod(carbon,.025,[.2*s,level,-1.56+k*.39],[.93*s,level,-1.5])
    }
    rod(silver,.018,[.21*s,.75,1.29],[.87*s,.32,1.55])
    // Swept front wing and flaps. The end plates come from the drivable chassis.
    for(let i=0;i<3;i++){
      const wing=box(.91,.032,.21,i===2?paint:carbon,s*.493,.185+i*.054,2.992-i*.172)
      wing.rotation.set(.14+i*.09,s*.105,s*.072)
    }
    box(.035,.073,.865,carbon,s*.978,.184,2.67)
    box(.018,.03,.731,ivory,s*.983,.265,2.694).rotation.x=.108
    box(.034,.86,.131,carbon,s*.269,.848,-2.071).rotation.x=-.14
    box(.039,.368,.69,carbon,s*.956,1.27,-2.102)
    for(let i=0;i<4;i++)box(.025,.19,.64,carbon,s*(.14+.21*i),.185,-2.07).rotation.x=.184
  }
  for(const [y,z,d,mat] of [[1.186,-1.966,.413,carbon],[1.36,-2.221,.26,paint],[1.437,-2.344,.055,ivory]]){
    box(1.929,.052,d,mat,0,y,z).rotation.x=.39
  }
  box(.151,.23,.15,carbon,0,.459,-2.351)
  for(let i=0;i<4;i++)box(.118,.024,.016,amber,0,.388+i*.047,-2.434)
  // Painted number, following the slope of the nose.
  for(const x of [-.077,.077]){
    for(const z of [1.755,1.879,2.003]){
      box(.117,.009,.036,ivory,x,.81-(z-1.755)*.31,z).rotation.x=.3
    }
    box(.033,.009,.278,ivory,x+.043,.77,1.879).rotation.x=.3
  }
  runningGear(car,{rubber,silver,carbon,amber,paint},box)
  for(const s of [-1,1])for(const z of [1.55,-1.5]){
    const hub=(r,depth,mat,x)=>{
      const drum=add(new T.CylinderGeometry(r,r,depth,cpu?20:56),mat,x*s,.5,z)
      drum.rotation.z=Math.PI/2
    }
    hub(.302,.022,carbon,1.284)
    hub(.136,.019,silver,1.302)
    hub(.119,.02,carbon,1.314)
    hub(.062,.022,amber,1.325)
    hub(.04,.025,carbon,1.329)
    for(const r of [.295,.268,.199,.165]){
      const ring=add(new T.TorusGeometry(r,.005,4,cpu?20:56),silver,1.299*s,.5,z)
      ring.rotation.y=Math.PI/2
    }
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      box(.016,.013,.079,silver,s*1.301,.5+.23*Math.sin(a),z+.23*Math.cos(a)).rotation.x=.52-a
    }
  }
  batchParts(car)
  return {car,paint}
}
