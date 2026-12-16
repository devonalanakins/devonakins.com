import * as T from 'three'
import {apexSigns} from './driver.js'

export function distanceBoards(scene){
  const signs=apexSigns()
  for(const distance of [50,100]){
    const canvas=document.createElement('canvas')
    canvas.width=384;canvas.height=256
    const ink=canvas.getContext('2d')
    ink.fillStyle='#080e19';ink.fillRect(0,0,384,256)
    ink.fillStyle='#fbfcff';ink.fillRect(8,8,368,240)
    ink.fillStyle='#fa401c';ink.fillRect(8,215,368,33)
    ink.fillStyle='#091423';ink.font='900 179px Arial';ink.textAlign='center'
    ink.fillText(String(distance),192,177)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=4
    const group=signs.filter(s=>s.metres===distance)
    const boards=new T.InstancedMesh(new T.PlaneGeometry(1.5,1),
      new T.MeshBasicMaterial({map:texture,toneMapped:false}),group.length)
    const temp=new T.Object3D()
    group.forEach((s,i)=>{
      temp.position.set(s.x,1.85,s.z);temp.rotation.y=s.yaw
      temp.updateMatrix();boards.setMatrixAt(i,temp.matrix)
    })
    scene.add(boards)
  }
}
