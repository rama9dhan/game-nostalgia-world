import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const assets=new Map(),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

export const interior=['arcadeseat','Bookshelf','Bed_Single','Light_Desk','furniture-kit__desk','furniture-kit__computerScreen']
export function prepare(names){
 return Promise.all(names.map(n=>{
  if(!assets.has(n)){
   const p=loader.loadAsync((n==='arcadeseat'?'/models/':'/models/village/')+n+'.glb').then(g=>{
    const extras=[]
    g.scene.traverse(m=>{if(m.isLight||m.isCamera)extras.push(m)})
    extras.forEach(m=>m.removeFromParent())
    assets.set(n,g)
    return g
   }).catch(e=>{assets.delete(n);throw e})
   assets.set(n,p)
  }
  return assets.get(n)
 }))
}
export function model(parent,n,x,y,z,w,h,d,yaw=0){
 const g=assets.get(n),mesh=clone(g.scene),root=new T.Group()
 root.name=n
 root.add(mesh)
 parent.add(root)
 root.updateMatrixWorld(true)
 const b=new T.Box3().setFromObject(root,true),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 mesh.position.sub(c.setY(b.min.y))
 const k=h?h/s.y:w/s.x
 root.scale.set(w?w/s.x:k,k,d?d/s.z:k)
 root.rotation.y=yaw
 root.position.set(x,y,z)
 root.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=!m.isSkinnedMesh}})
 return root
}
export function motion(root){
 const mixer=new T.AnimationMixer(root.children[0])
 const clips=assets.get(root.name).animations
 let current
 return (name,dt,rate=1)=>{
  const clip=clips.find(c=>c.name.endsWith(name))||clips[0]
  if(!clip)return
  if(current?.getClip()!==clip){
   if(name==='Carry'){
    mixer.stopAllAction();current=mixer.clipAction(clip).reset().play()
    current.time=Math.min(.15,clip.duration*.25)
   }else{
    current?.fadeOut(.14)
    current=mixer.clipAction(clip).reset().fadeIn(.14).play()
   }
  }
  mixer.update(dt*rate)
 }
}
export function mesh(p,g,c,x,y,z){
 const m=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.76}))
 p.add(m)
 m.position.set(x,y,z)
 m.castShadow=m.receiveShadow=true
 return m
}
export const slab=(p,c,x,y,z,w,h,d,r=.025)=>mesh(p,new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,r)),c,x,y,z)
export function tex(draw,w=512,h=256){
 const a=document.createElement('canvas');a.width=w;a.height=h
 draw(a.getContext('2d'),w,h)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
export function disposeScene(scene){
 scene.traverse(m=>{
  if(!m.isMesh&&!m.isPoints&&!m.isLine)return
  m.geometry.dispose()
  for(const mat of [m.material].flat()){mat.map?.dispose();mat.normalMap?.dispose();mat.roughnessMap?.dispose();if(mat.metalnessMap!==mat.roughnessMap)mat.metalnessMap?.dispose();mat.dispose()}
 })
}
