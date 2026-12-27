import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {arsenal} from './duel.js'
import {canvasMap} from './aula.js'

export function glowMap(){
 return canvasMap(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  for(const [t,a] of [[0,1],[.12,.9],[.36,.28],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 })
}
// The supplied mesh front is -X. To replace one, keep the same file name.
// Optional glTF scene extras.front accepts -Z, +Z, +X or -X. Units normalize here.
export async function loadWeapons(renderer){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 return Promise.all(arsenal.map(async(g,i)=>{
  const {scene}=await loader.loadAsync('/models/pletokan/'+g.id+'.glb')
  const orient=new T.Group()
  orient.add(scene)
  orient.rotation.y=({'-Z':0,'+Z':Math.PI,'+X':Math.PI/2,'-X':-Math.PI/2})[scene.userData.front]??-Math.PI/2
  const bb=new T.Box3().setFromObject(orient,true),size=bb.getSize(new T.Vector3())
  const factor=1.25/Math.max(size.x,size.y,size.z)
  orient.scale.setScalar(factor)
  orient.position.copy(bb.getCenter(new T.Vector3())).multiplyScalar(-factor)
  scene.traverse(o=>{
   if(!o.isMesh)return
   o.material.roughness=.64;o.material.metalness=.04;o.material.color.multiplyScalar(1.15)
   if(o.material.map)o.material.map.anisotropy=renderer.capabilities.getMaxAnisotropy()
  })
  const group=new T.Group()
  group.add(orient);group.userData.half=size.z*factor/2
  return group
 }))
}

export function flyer(template,i,team,glow){
 const root=new T.Group(),body=template.clone()
 root.add(body)
 const blue=team?0xff7941:0x45eaff,mat=new T.MeshStandardMaterial({color:0x6c5646,metalness:.36,roughness:.35})
 const rim=new T.MeshBasicMaterial({color:blue,toneMapped:false}),lit=new T.MeshBasicMaterial({color:0xfffad8,toneMapped:false})
 const jets=[]
 for(const s of [-1,1]){
  const jet=new T.Group()
  jet.position.set(s*(i?.288:.254),i?-.07:.013,i?.06:.295);body.add(jet)
  const metal=new T.Mesh(new T.CylinderGeometry(.052,.06,.18,16),mat)
  metal.rotation.x=Math.PI/2;jet.add(metal)
  const ring=new T.Mesh(new T.TorusGeometry(.05,.012,6,18),rim);ring.position.z=.09;jet.add(ring)
  const nozzle=new T.Mesh(new T.ConeGeometry(.041,.21,12),lit)
  nozzle.rotation.x=Math.PI/2;nozzle.position.z=.19;jet.add(nozzle)
  const fire=new T.Sprite(new T.SpriteMaterial({color:blue,map:glow,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
  fire.position.z=.18;jet.add(fire)
  const tail=new T.Mesh(new T.ConeGeometry(.051,1,9),new T.MeshBasicMaterial({color:blue,blending:T.AdditiveBlending,transparent:true,opacity:.55,depthWrite:false}))
  tail.rotation.x=Math.PI/2;jet.add(tail)
  jets.push({fire,tail})
 }
 const muzzle=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffc467,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 muzzle.position.set(0,i?0:.259,-template.userData.half-.055);body.add(muzzle)
 const sheath=new T.Mesh(new T.SphereGeometry(.76,16,12),new T.MeshBasicMaterial({color:blue,transparent:true,opacity:.17,wireframe:true,depthWrite:false}))
 root.add(sheath)
 return {root,update(a,t){
  root.visible=!a.dead
  if(!root.visible)return
  root.position.copy(a.p);root.position.y+=.037*Math.sin(t*3.9+a.i)
  root.rotation.set(a.pitch,-a.yaw,a.roll,'YXZ')
  sheath.visible=a.inv>.1&&Math.cos(a.inv*22)>.25
  const reload=Math.sin(Math.PI*a.reload/arsenal[i].reload)
  body.rotation.set(a.recoil*.14-.32*reload,reload*.29,1.87*reload)
  body.position.z=a.recoil*.093
  muzzle.scale.setScalar(.97*a.recoil);muzzle.material.opacity=Math.min(1,a.recoil*1.5)
  for(const j of jets){
   const l=.34+a.v.length()*.052+.057*Math.sin(t*27)
   j.fire.scale.setScalar(.32+l*.46)
   j.tail.scale.y=l;j.tail.position.z=.11+l*.5
  }
 }}
}

