import * as T from 'three'

// A seeded crowd atlas keeps thousands of distant spectators to one draw call.
export function grandstand(scene,random){
 const seats=document.createElement('canvas')
 seats.width=2048;seats.height=320
 const ctx=seats.getContext('2d')
 ctx.fillStyle='#152035';ctx.fillRect(0,0,2048,320)
 const palette=['#21354c','#ab2b1e','#2d4567','#101520','#fbb35b','#8598ba','#dddfe4']
 for(let row=0;row<8;row++){
  const y=40*row
  ctx.fillStyle='#28313d';ctx.fillRect(0,y+35,2048,4)
  for(let j=0;j<90;j++){
   const x=j*23+random()*5
   if(j%30<3||random()<.08)continue
   const top=y+random()*10
   ctx.fillStyle=palette[Math.floor(random()*palette.length)]
   ctx.beginPath();ctx.ellipse(x,top+24,10,14,0,0,2*Math.PI);ctx.fill()
   ctx.fillStyle=['#be8256','#573a2c','#835941','#dfae97'][Math.floor(random()*4)]
   ctx.beginPath();ctx.arc(x,top+7,5,0,Math.PI*2);ctx.fill()
   ctx.fillStyle=random()<.3?'#ab3322':'#0d1421';ctx.fillRect(x-6,top,12,5)
   if(random()<.035){ctx.fillStyle='#fff';ctx.fillRect(x+3,top+3,3,3)}
  }
 }
 const tex=new T.CanvasTexture(seats);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 tex.wrapS=T.RepeatWrapping;tex.repeat.x=3
 const crowd=new T.Mesh(new T.PlaneGeometry(144,16.2),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,color:0x9da5c2}))
 crowd.rotation.order='YXZ';crowd.rotation.y=-Math.PI/2;crowd.rotation.x=-1.11
 crowd.position.set(289.4,5.15,-27);scene.add(crowd)
}
export function branding(scene,trackAt){
 const board=document.createElement('canvas')
 board.width=1536;board.height=128
 const c=board.getContext('2d')
 c.fillStyle='#090e17';c.fillRect(0,0,1536,128)
 c.font='italic 900 84px Arial';c.fillStyle='#f1f5fa';c.textAlign='center'
 c.fillText('F O R M U L A   P H Y S I C S',768,97)
 c.fillStyle='#ed2b10'
 for(const i of [1,2,3,26,27,28]){
  c.beginPath();c.moveTo(i*51,110);c.lineTo(i*51+39,18);c.lineTo(i*51+69,18);c.lineTo(i*51+30,110);c.fill()
 }
 const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const material=new T.MeshBasicMaterial({map:tex})
 for(const [distance,side] of [[4,-1],[-16,1],[86,1],[138,-1],[325,-1],[487,1],[721,-1],[1100,1],[1440,-1],[1640,1]]){
   const p=trackAt(distance),o=side*8.33
   const ad=new T.Mesh(new T.PlaneGeometry(10.5,.87),material)
   ad.position.set(p.x+p.tz*o,.66,p.z-p.tx*o);ad.rotation.y=Math.atan2(p.tx,p.tz)-side*Math.PI/2;scene.add(ad)
 }
}
