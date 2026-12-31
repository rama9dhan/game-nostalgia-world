import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { tideLine } from './shore.js'

export function wildlife(parent,floorY,street){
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
   root.visible=false
   root.position.set(x,floorY(x,z),z)
   const animal={id:name+list.length,root,rig:{root},bones,deer,model,x,z,u:x,v:z,ripple,t:list.length*3.71,phase:0,panic:0,stride:0}
   if(!safe(animal,x,z)){
    for(let i=1;i<=55;i++){
     const a=i*2.39996,r=.32*Math.sqrt(i),u=x+r*Math.sin(a),v=z+r*Math.cos(a)
     if(safe(animal,u,v)){animal.x=animal.u=u;animal.z=animal.v=v;break}
    }
   }
   list.push(animal)
  }
 }
 const turns=[0,.38,-.38,.79,-.79,1.21,-1.21,1.55,-1.55,2.12,-2.12]
 function safe(o,x,z){
  if(!street.free(x,z))return false
  if(o.deer){
   if(x< -17||z>18||z<5.9)return false
   if(!street.free(x+.266,z)||!street.free(x-.266,z)||!street.free(x,z+.263)||!street.free(x,z-.263))return false
  }else if(x>tideLine(z)+2.16||z<.22||z>28.4)return false
  for(let j=0;j<list.length;j++){
   const b=list[j]
   if(o!==b&&(x-b.x)**2+(z-b.z)**2<2.56)return false
  }
  return true
 }
 populate('duck',[[tideLine(2.81)+.82,2.81],[tideLine(5.39)+.36,5.39],[tideLine(10.62)+.52,10.62],[tideLine(22.15)+.51,22.15]])
 populate('deer',[[3.23,9.1],[6.83,10.45],[-3.76,12.34]])
 function update(dt){
  dt=Math.min(dt,.075)
  for(const o of list){
   if(o.frozen)continue
   const {deer,root,bones:b,ripple,model}=o,t=o.t+=dt
   o.panic=Math.max(0,o.panic-dt)
   const flee=o.panic>0
   if(!flee)o.phase+=dt*(deer?.395:.64)*(.62+.38*Math.sin(t*.67))
   const h=o.phase+o.v
   const gz=o.v+(deer?.82:1.12)*Math.sin(h)
   const gx=deer?o.u+1.39*Math.cos(h):tideLine(gz)+.63+.565*Math.cos(h)
   let du=flee?o.x-o.dangerX:gx-o.x,dv=flee?o.z-o.dangerZ:gz-o.z
   if(!flee)for(let j=0;j<list.length;j++){
    const p=list[j]
    if(p===o)continue
    const dx=o.x-p.x,dz=o.z-p.z,r=Math.hypot(dx,dz)
    if(r<2.15){du+=dx*(2.15-r);dv+=dz*(2.15-r)}
   }
   const wanted=Math.atan2(du,dv)
   const distance=Math.min((flee?(deer?2.57:1.74):deer?.585:.68)*dt,Math.hypot(du,dv))
   let walked=0
   for(let i=0;distance>.0001&&i<turns.length;i++){
    const angle=wanted+turns[i]
    if(flee&&Math.abs(turns[i])>1.56)break
    const x=o.x+Math.sin(angle)*distance,z=o.z+Math.cos(angle)*distance
    if(!safe(o,x,z))continue
    o.x=x;o.z=z;walked=distance
    root.rotation.y+=Math.atan2(Math.sin(angle-root.rotation.y),Math.cos(angle-root.rotation.y))*(1-Math.exp(-(flee?12:7)*dt))
    break
   }
   o.stride+=walked*(deer?11:24)
   root.visible=true
   const dip=deer?T.MathUtils.smoothstep(-Math.sin(t*.67),.12,.92):.5+.5*Math.sin(t*2.89)
   const step=flee?1:deer?1-dip:.78,w=Math.sin(o.stride)*step*Math.min(1,walked/(.001+.21*dt))
   const floor=floorY(o.x,o.z)
   const y=deer?floor:Math.max(-.063,floor+.014)
   root.position.set(o.x,y,o.z)
   model.rotation.z=w*(deer?.024:.084)
   model.position.y=(deer?.476:.481)*model.scale.x+(deer?.013:.008)*w*w
   b.Neck.rotation.set((flee?0:dip)*(deer?1.41:.29),.21*Math.sin(t*1.48),0)
   b['Fore1'].rotation.x=.46*w;b['Fore-1'].rotation.x=-.46*w
   if(deer){b['Back1'].rotation.x=-.32*w;b['Back-1'].rotation.x=.32*w}
   else{const f=(t*.92)%1;ripple.position.y=.016-y;ripple.scale.setScalar(.07+f*.48);ripple.material.opacity=y<-.04?.56*(1-f):0}
  }
 }
 return {list,update}
}