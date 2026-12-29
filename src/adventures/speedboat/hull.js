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
  skin(ivory,[s*1.013,.493],[s,.54],[s*.957,.609],[s*.81,.648],[s*.66,.65],[s*.54,.503],[s*.5,.295],[0,.292])
  const rail=(pts,r,mat)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,r,7,false),mat,0,0,0)
  rail([0,.12,.5,.78,.94,1].map(k=>point(k,[s,.465])),.036,rubber)
  rail([.14,.43,.66,.84,.94,.99].map(k=>point(k,[s*.86,.66])),.022,steel)
  slab(g,rubber,s*.391,.387,-.138,.198,.037,1.21)
  slab(g,steel,s*.44,.37,-1.9,.08,.166,.065)
  slab(g,new T.MeshBasicMaterial({color:0xff4b31}),s*.315,.426,-1.923,.168,.057,.034)
  for(let j=0;j<6;j++)slab(g,steel,s*.411,.418,-.705+j*.087,.129,.012,.017)
 }
 slab(g,ivory,0,.281,-1.845,.91,.53,.114,.055)
 slab(g,rubber,0,.33,-1.948,.5,.29,.186,.061)
 for(const [z,w,c] of [[-2.05,.128,steel],[-2.086,.09,rubber]]){
  mesh(g,new T.CylinderGeometry(w,w,.095,28),c,0,.267,z).rotation.x=Math.PI/2
 }
 const leather=paint(0xce8452)
 slab(g,rubber,0,.543,-.355,.689,.284,.598,.077)
 slab(g,leather,0,.69,-.364,.644,.113,.542,.073)
 slab(g,ivory,0,.912,-.652,.703,.547,.116,.071).rotation.x=-.108
 slab(g,leather,0,.923,-.602,.623,.441,.122,.052).rotation.x=-.111
 for(let j=0;j<5;j++)slab(g,0x7d462e,0,.752,-.525+j*.088,.538,.008,.008)
 slab(g,ivory,0,.699,-1.16,1.07,.116,.48,.056)
 slab(g,0xb57a46,0,.76,-1.166,.913,.02,.426,.01)
 for(let i=-3;i<=3;i++)slab(g,0x533c38,.119*i,.772,-1.16,.012,.007,.409)
 const hood=mesh(g,new T.SphereGeometry(1,36,16),lacquer,0,.598,1.092)
 hood.scale.set(.576,.258,.704);hood.rotation.x=-.13
 slab(g,ivory,0,.654,.65,1.094,.633,.325,.106)
 slab(g,0x163c43,0,.921,.494,.966,.243,.129,.05).rotation.x=-.33
 for(const s of [-1,1]){
   const gauge=mesh(g,new T.CylinderGeometry(.081,.081,.024,28),steel,s*.184,.938,.419)
   gauge.rotation.x=-1.22
   mesh(g,new T.CircleGeometry(.068,30),rubber,s*.184,.947,.401).rotation.x=3.46
   slab(g,0xe97636,s*.17,.959,.377,.064,.009,.012).rotation.z=.52*s
 }
 const wind=new T.MeshPhysicalMaterial({color:0x9ae3e2,opacity:.29,transparent:true,depthWrite:false,side:2,roughness:.12})
 const visor=mesh(g,new T.CylinderGeometry(.596,.65,.376,42,2,true,-1.48,2.96),wind,0,1.132,.539)
 visor.rotation.x=-.29;visor.scale.z=.688
 const arc=new T.CatmullRomCurve3(Array.from({length:24},(_,i)=>{
   const a=-1.48+i*2.96/23
   return new T.Vector3(.596*Math.sin(a),.188,.596*Math.cos(a)).applyMatrix4((visor.updateMatrix(),visor.matrix))
 }))
 mesh(g,new T.TubeGeometry(arc,32,.016,7,false),steel,0,0,0)
 const handle=new T.Group();handle.position.set(0,1.091,.111);g.add(handle)
 mesh(g,new T.CylinderGeometry(.052,.067,.42,18),steel,0,1.012,.286).rotation.x=-1.09
 mesh(handle,new T.TorusGeometry(.24,.019,12,64),rubber,0,.015,-.02).scale.set(1.038,.74,1)
 for(const s of [-1,1]){
   slab(handle,steel,s*.106,.012,-.019,.193,.034,.027)
   mesh(handle,new T.CylinderGeometry(.026,.026,.129,20),rubber,s*.249,.015,-.02)
   slab(g,steel,s*.588,1.041,.534,.129,.072,.078,.03)
 }
 mesh(handle,new T.CylinderGeometry(.063,.063,.063,24),steel,0,.014,-.018).rotation.x=1.571
 const decal=tex((c,w,h)=>{
  c.fillStyle='#163546';c.fillRect(0,0,w,h)
  c.fillStyle='#fff';c.font='italic 900 62px Arial';c.fillText('MELATI   /   18',49,83)
 },512,128)
 const sign=mesh(g,new T.PlaneGeometry(.495,.119),new T.MeshBasicMaterial({map:decal}),0,.6,-1.915)
 sign.rotation.y=Math.PI;g.userData.handle=handle
 return g
}
