import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { enamel } from './scooter-model.js'
import { chassis } from './bicycle.js'
import { group } from './art.js'

function fit(model){
 const size=new T.Vector3(),box=new T.Box3().setFromObject(model)
 box.getSize(size)
 if(size.x>size.z)model.rotation.y=-Math.PI/2
 box.setFromObject(model).getSize(size)
 model.scale.multiplyScalar(1.53/size.z)
 const c=box.setFromObject(model).getCenter(new T.Vector3())
 model.position.sub(c.setY(box.min.y))
 return model
}
export function vespa(parent,floorY,free){
 const frame=group(parent),fork=group(frame,0,0,.51),rear=group(frame,0,.196,-.51),front=group(fork,0,.196,0)
 const grips=[],pedals=[]
 for(const s of [1,-1]){
  grips.push(group(fork,s*.217,.957,-.308))
  pedals.push(group(frame,s*.125,.213,.104))
 }
 const bike=chassis(parent,floorY,free,{frame,fork,grips,pedals,rear,front,R:.196,half:.51,motor:true})
 function install(model){
  const parts=['Hull','Steer','Front','Rear'].map(n=>model.getObjectByName(n))
  if(parts.every(Boolean)){
   for(const i of [2,3,1,0]){
    parts[i].position.set(0,0,0)
    ;[frame,fork,front,rear][i].add(parts[i])
   }
  }else frame.add(fit(model))
  frame.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.layers.mask=frame.layers.mask}})
 }
 new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/vespa_biru.glb').then(g => {
  install(g.scene)
  bike.model='glb'
 }).catch(()=>{install(enamel());bike.model='fallback'})
 return bike
}
