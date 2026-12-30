import * as T from 'three'
import {group,pole,box,cyl,ball,bake} from './art.js'
import {games} from './registry.js'

export function kite(actors){
 const {x,z}=games.find(g=>g.id==='layangan')
 const base=group(actors,x,.425,z),sail=group(base)
 for(let i=0;i<4;i++)box(sail,[0xf7af24,0xe13d32,0xffffff,0x059998][i],i%2?.232:-.232,i>1?.232:-.232,0,.47,.47,.021)
 for(const n of [-1,1])pole(sail,0x905831,[-.463,-.463*n,.022],[.463,.463*n,.022],.022)
 bake(sail)
 function strand(n,width,color){
   const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((n+1)*6),3),indices=[]
   g.setAttribute('position',p)
   for(let i=0;i<n;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}
   g.setIndex(indices)
   const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
   mesh.frustumCulled=false;base.add(mesh)
   return fn=>{
    for(let i=0;i<=n;i++){
      const [u,v,w,a=0]=fn(i/n)
      for(let s=0;s<2;s++)p.setXYZ(i*2+s,u+(s-.5)*width*Math.cos(a),v+(s-.5)*width*Math.sin(a),w+(s-.5)*width*.41)
    }
    p.needsUpdate=true
   }
 }
 const string=strand(24,.012,0xf3e3c2)
 const tails=[strand(18,.067,0xfb4134),strand(18,.056,0xffc53e)]
 const tie=new T.Vector3()
 let last=-2
 return (t,eye,weather)=>{
   const far=eye.distanceToSquared(base.position)>26*26
   if(t-last<(far?.15:1/75))return
   last=t
   const k=weather==='storm'?1.42:1
   const a=t*.91,wind=k*(.62+.23*Math.sin(.61*a)+.15*Math.cos(a*2.31))
   const u=2.02+1.48*Math.sin(a),v=3.62+.426*Math.sin(2*a)+wind,w=-1.75+.49*Math.cos(a*.63)
   sail.position.set(u,v,w)
   sail.rotation.set(-.237+.23*Math.sin(a*1.256),-.21+.33*Math.sin(a-.4),.785+.33*Math.cos(a)+.092*Math.sin(a*4))
   string(q=>[q*u,q*v-(.93-.61*wind)*4*q*(1-q),w*q+.4*q*(1-q)*Math.sin(t+q*3)])
   tie.set(-.466,-.466,0).applyQuaternion(sail.quaternion).add(sail.position)
   tails.forEach((fn,i)=>fn(q=>{
    const j=q*9-t*5+i
    return [tie.x+q*((i?-.28:.21)+.215*Math.sin(j)+.413*Math.cos(a-1.57*q)),tie.y-q*(1.52-.53*wind)+q*.084*Math.cos(j),tie.z-q*(.67+.58*wind)+.18*q*Math.sin(j*1.17),.84*Math.cos(j)]
   }))
 }
}

export function copter(actors){
 const mount=group(actors),rotor=group(mount,0,.124,0)
 // Hairline heights measured at 15-degree intervals, in tenths of a mm
 // relative to the crown. Keep the contact rim fixed during spin-up.
 const edge=[-53,-107,-86,-99,-92,-72,-73,-69,-20,-19,-32,-34,-56,-85,-89,-76,-48,-8,-4,-4,12,-56,-77,-87]
 const xyz=[],tri=[]
 for(const [ring,[radius,y]] of [[.035,0],[.037,.006],[.035,.015],[.031,.022],[.023,.029],[.011,.033],[0,.034]].entries()){
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,j=ring*24+i,k=ring*24+(i+1)%24
   xyz.push(radius*Math.cos(a),ring?y:edge[i]*.0001-.00035,radius*Math.sin(a))
   if(ring)tri.push(j-24,j,k,k,k-24,j-24)
  }
 }
 const cap=new T.BufferGeometry()
 cap.setAttribute('position',new T.Float32BufferAttribute(xyz,3));cap.setIndex(tri);cap.computeVertexNormals()
 const brass=new T.MeshStandardMaterial({color:0xffbe14,metalness:.21,roughness:.28,side:T.DoubleSide})
 mount.add(new T.Mesh(cap,brass))
 const shaft=group(mount)
 cyl(shaft,0xffec6d,0,.038,0,.022,.015,.72,18)
 cyl(shaft,0xb5691c,0,.081,0,.010,.083,.86,16)
 ball(shaft,0xffdd38,0,.116,0,.026,.022,.026,18)
 bake(shaft)
 const wood=group(rotor)
 for(const side of [-1,1]){
  // An elliptical, twisted paddle, narrow at the shaft and rolled at the tip.
  const o=ball(wood,0xffbf24,side*.092,0,0,.172,.009,.043,24)
  const geo=o.geometry=o.geometry.clone(),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)*side+.5,z=p.getZ(i)
    p.setZ(i,z*(.42+u*.76)+side*(u*u*.19-.055))
    p.setY(i,p.getY(i)+side*z*(1.48-u*.99)+.27*u*u)
  }
  geo.computeVertexNormals()
 }
 ball(wood,0xffd527,0,.004,0,.034,.028,.034,20)
 ball(wood,0xfff1a2,0,.017,0,.013,.006,.013,14)
 bake(wood)
 const mat=new T.MeshBasicMaterial({color:0xffdf78,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false})
 rotor.add(new T.Mesh(new T.RingGeometry(.018,.179,64).rotateX(Math.PI/2),mat))
 rotor.add(new T.Mesh(new T.RingGeometry(.174,.179,64).rotateX(Math.PI/2),mat))
 mount.visible=false
 return (player,f,pov)=>{
   mount.visible=!!f&&!pov
   if(!mount.visible)return
   const head=player.joints.Head
   mount.position.copy(head.crown)
   head.bone.localToWorld(mount.position)
   head.bone.getWorldQuaternion(mount.quaternion).multiply(head.crownBasis)
   rotor.rotation.y=f.spin
   mat.opacity=.165*f.rpm
 }
}
