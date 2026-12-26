import * as T from 'three'
import {mesh,slab,tex} from '../../village.js'
export function jet(parent,color){
 const g=new T.Group();parent.add(g)
 const steel=new T.MeshStandardMaterial({color:0xb9c9ce,roughness:.17,metalness:.49})
 const rubber=new T.MeshStandardMaterial({color:0x152030,roughness:.64})
 const paint=(color)=>new T.MeshPhysicalMaterial({color,roughness:.23,clearcoat:.87,clearcoatRoughness:.16})
 const lacquer=paint(color),ivory=paint(0xfcf7ef)
 // A swept hull with chines, a raised bow and rounded transom.
 const width=t=>.81*(.72+.25*Math.sin(t*3.03)+.15*t)*Math.sqrt(Math.max(.002,1-t**5))*(.76+.24*Math.min(1,Math.sqrt(t*14)))
 const point=(t,v)=>new T.Vector3(v[0]*width(t),v[1]+.35*t**3-.053*Math.sin(t*Math.PI),-1.89+3.84*t)
 function skin(material,...strip){
  const coords=[],index=[]
  for(let j=0;j<=42;j++){
   for(const [k,p] of strip.entries()){
    coords.push(...point(j/42,p).toArray())
    const u=j*strip.length+k,b=u-strip.length
    if(j&&k)index.push(b-1,b,u,u,u-1,b-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(index);geo.computeVertexNormals()
  material.side=T.DoubleSide;mesh(g,geo,material,0,0,0)
 }
 for(const s of [1,-1]){
  skin(rubber,[0,-.14],[s*.31,-.053],[s*.65,.07],[s*.85,.19])
  skin(lacquer,[s*.85,.19],[s*.946,.278],[s,.425])
  skin(steel,[s,.425],[s*1.013,.45],[s*1.013,.493])
  skin(ivory,[s*1.013,.493],[s,.54],[s*.957,.609],[s*.81,.648],[s*.66,.65],[s*.43,.58],[0,.56])
  const rail=(pts,r,mat)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,r,7,false),mat,0,0,0)
  rail([0,.12,.5,.78,.94,1].map(k=>point(k,[s,.465])),.036,rubber)
  rail([.14,.43,.66,.84,.94,.99].map(k=>point(k,[s*.86,.66])),.022,steel)
  slab(g,rubber,s*.47,.598,-.29,.255,.04,1.34)
  slab(g,steel,s*.44,.37,-1.9,.08,.166,.065)
  slab(g,new T.MeshBasicMaterial({color:0xff4b31}),s*.315,.426,-1.923,.168,.057,.034)
  for(let j=0;j<6;j++)slab(g,steel,s*.455,.636,-.87+j*.087,.129,.012,.017)
 }
 slab(g,ivory,0,.281,-1.845,.91,.53,.114,.055)
 slab(g,rubber,0,.33,-1.948,.5,.29,.186,.061)
 for(const [z,w,c] of [[-2.05,.128,steel],[-2.086,.09,rubber]]){
  mesh(g,new T.CylinderGeometry(w,w,.095,28),c,0,.267,z).rotation.x=Math.PI/2
 }
 const seat=slab(g,rubber,0,.705,-.346,.52,.21,1.17,.103)
 slab(g,0x393638,0,.799,-.381,.484,.072,1.055,.035)
 for(let j=0;j<8;j++)slab(g,0x252832,0,.838,-.835+j*.085,.364,.008,.019)
 slab(g,ivory,0,.699,-1.16,1.07,.116,.48,.056)
 slab(g,0xb57a46,0,.76,-1.166,.913,.02,.426,.01)
 for(let i=-3;i<=3;i++)slab(g,0x533c38,.119*i,.772,-1.16,.012,.007,.409)
 const hood=mesh(g,new T.SphereGeometry(1,36,16),lacquer,0,.713,.66)
 hood.scale.set(.53,.347,.92);hood.rotation.x=-.074
 const wind=new T.MeshPhysicalMaterial({color:0x225163,opacity:.68,transparent:true,side:2,roughness:.1})
 const visor=mesh(g,new T.CylinderGeometry(.416,.555,.439,42,4,true,-1.31,2.62),wind,0,1.054,.669)
 visor.rotation.x=-.44;visor.scale.z=.61
 const handle=new T.Group();handle.position.set(0,1.083,.246);g.add(handle)
 for(const s of [-1,1]){
  const pipe=mesh(handle,new T.CylinderGeometry(.023,.029,.347,16),steel,s*.144,-.047,0)
  pipe.rotation.z=s*-1.18
  mesh(handle,new T.CylinderGeometry(.039,.039,.158,16),rubber,s*.294,.015,-.02).rotation.z=1.571
  slab(g,steel,s*.527,1.041,.534,.174,.096,.078,.034)
 }
 const decal=tex((c,w,h)=>{
  c.fillStyle='#163546';c.fillRect(0,0,w,h)
  c.fillStyle='#fff';c.font='italic 900 62px Arial';c.fillText('MELATI   /   11',49,83)
 },512,128)
 const sign=mesh(g,new T.PlaneGeometry(.495,.119),new T.MeshBasicMaterial({map:decal}),0,.6,-1.915)
 sign.rotation.y=Math.PI;g.userData.handle=handle
 return g
}
