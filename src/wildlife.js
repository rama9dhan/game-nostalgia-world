import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { tideLine } from './shore.js'

export function wildlife(parent,floorY){
 const list=[],loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const ring=new T.RingGeometry(.9,1,36).rotateX(-Math.PI/2)
 async function populate(name,points){
  const {scene}=await loader.loadAsync('/models/'+name+'.glb')
  const deer=name==='deer'
  for(const [x,z] of points){
   const root=new T.Group(),model=clone(scene),bones={}
   root.add(model);parent.add(root)
   model.scale.setScalar(deer?1.39:.44)
   model.position.y=(deer?.476:.465)*model.scale.x
   model.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}})
   const ripple=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xc6fcff,transparent:true,depthWrite:false}))
   if(!deer)root.add(ripple)
   else{
    const shade=new T.Mesh(new T.CircleGeometry(.38,22).rotateX(-Math.PI/2),ripple.material)
    shade.position.y=.029;shade.scale.set(.55,1,1.23)
    shade.material.color.set(0x432817);shade.material.opacity=.18
    root.add(shade)
   }
   root.traverse(m=>m.layers.mask=parent.layers.mask)
   root.position.set(x,0,z)
   list.push({id:name+list.length,root,rig:{root},bones,deer,model,x,z,u:x,v:z,ripple,t:list.length*3.71,phase:0})
  }
 }
 populate('duck',[[0,3.3],[0,4.18],[0,9.62],[0,22.15]])
 populate('deer',[[4.72,9.41],[6.97,9.13],[17.08,35.32]])
 function update(dt){
  for(const o of list){
   if(o.frozen)continue
   const {deer,root,bones:b,ripple,model}=o,t=o.t+=dt
   o.panic=Math.max(0,(o.panic||0)-dt)
   const flee=o.panic>0,pace=deer?.415:.711
   o.phase+=dt*(flee?2.75:pace*(.6+.4*Math.sin(t*.67)))
   const h=o.phase+o.v
   o.z=o.v+(deer?.62:1.01)*Math.sin(h)
   o.x=deer?o.u+1.32*Math.cos(h):tideLine(o.z)+.29+.49*Math.cos(h)
   const angle=Math.atan2(-(deer?1.32:.49)*Math.sin(h),(deer?.62:1.01)*Math.cos(h))
   root.rotation.y+=Math.atan2(Math.sin(angle-root.rotation.y),Math.cos(angle-root.rotation.y))*(1-Math.exp(-6*dt))
   const dip=deer?T.MathUtils.smoothstep(-Math.sin(t*.67),.12,.92):.5+.5*Math.sin(t*2.89)
   const step=flee?1:deer?1-dip:.78,w=Math.sin(o.phase*(deer?13:22))*step
   const y=deer?floorY(o.x,o.z):Math.max(-.097,floorY(o.x,o.z))
   root.position.set(o.x,y,o.z)
   model.rotation.z=w*(deer?.024:.084)
   model.position.y=(deer?.476:.465)*model.scale.x+.018*w*w
   b.Neck.rotation.set((flee?0:dip)*(deer?1.41:.29),.21*Math.sin(t*1.48),0)
   b['Fore1'].rotation.x=.46*w;b['Fore-1'].rotation.x=-.46*w
   if(deer){b['Back1'].rotation.x=-.32*w;b['Back-1'].rotation.x=.32*w}
   else{const f=(t*.92)%1;ripple.position.y=.016-y;ripple.scale.setScalar(.07+f*.48);ripple.material.opacity=y<-.04?.56*(1-f):0}
  }
 }
 return {list,update}
}