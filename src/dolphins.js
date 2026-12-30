import * as T from 'three'
const {cos,sin,PI}=Math
// Longitudinal stations from the tail stock to the rostrum. Colours are laid
// across the girth so the lighter countershading follows the moving silhouette.
const stations=[[-1.24,.024,.021,.006],[-1.06,.05,.061,-.008],[-.82,.081,.104,-.022],[-.54,.142,.171,-.005],[-.25,.197,.214,.026],[.06,.222,.235,.054],[.36,.211,.213,.063],[.55,.176,.172,.061],[.66,.135,.145,.056],[.748,.11,.088,.025],[.773,.09,.054,-.016],[.89,.075,.048,-.022],[1.028,.057,.038,-.014],[1.074,.032,.022,-.012],[1.084,.001,.002,-.012]]
function dolphin(){
 const geometry=new T.BufferGeometry(),verts=[],colors=[],index=[]
 function point(x,y,z,col){
   verts.push(x,y,z);colors.push(...new T.Color(col).toArray())
   return verts.length/3-1
 }
 const slices=28
 for(const [j,[z,w,h,y]] of stations.entries()){
   for(let i=0;i<slices;i++){
     const a=i*2*PI/slices,c=cos(a)
     const k=point(w*sin(a),y+h*c,z,c<-.29?0xdbe6e0:c<-.1?0xa1c1c5:c<.25?0x6492a6:c<.82?0x456981:0x34566d)
     if(j){
       const n=i===slices-1?k+1-slices:k+1
       index.push(k-slices,k,n,n,n-slices,k-slices)
     }
   }
 }
 // Lenticular fins with a swept leading edge and tapered trailing edge.
 function fin(a,b,c,d,normal){
  const ids=[a,b,c,d].map(p=>point(...p,0x355d74))
  for(const sign of [-1,1]){
   const m=point(...a.map((v,j)=>(v+b[j]+c[j]+d[j])*.25+normal[j]*sign),0x588097)
   for(let j=0;j<4;j++)index.push(m,ids[j],ids[(j+1)%4])
  }
 }
 fin([0,.211,.07],[0,.432,-.122],[0,.543,-.332],[0,.197,-.291],[.046,0,0])
 for(const s of [-1,1]){
  fin([s*.163,.016,.389],[s*.323,-.092,.232],[s*.52,-.221,-.076],[s*.163,-.075,.088],[0,.032,0])
  fin([0,.023,-.97],[s*.24,.047,-1.087],[s*.433,.011,-1.291],[0,0,-1.207],[0,.026,0])
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(index);geometry.computeVertexNormals()
 const body=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.29,metalness:.05}))
 const mat=new T.MeshStandardMaterial({color:0x0b1723,roughness:.12})
 for(const s of [-1,1]){
  const eye=new T.Mesh(new T.SphereGeometry(.023,9,6),mat)
  eye.position.set(s*.155,.056,.617);body.add(eye)
  const lip=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.147,.025,.627],[.094,-.019,.762],[.074,-.021,.896],[.039,-.014,1.064]].map(([x,y,z])=>new T.Vector3(x*s,y,z))),10,.005,4,false),mat)
  body.add(lip)
 }
 const attr=geometry.attributes.position
 attr.setUsage(T.DynamicDrawUsage)
 return {body,flex(phase,arch){
   for(let i=0;i<attr.count;i++){
     const z=verts[3*i+2],f=T.MathUtils.smoothstep(-z,.16,1.27)
     attr.setY(i,verts[3*i+1]+f*(.195*Math.sin(phase+z*1.61)-arch*.224))
   }
   attr.needsUpdate=true;geometry.computeVertexNormals()
 }}
}
export function dolphins(parent,water){
 const route=new T.CatmullRomCurve3([[-37,11],[-36,-6],[-29,-18],[-9,-23],[31,-23],[48,-16],[54,4],[54,27],[48,43],[24,49],[-10,49],[-31,41],[-37,27]].map(([x,z])=>new T.Vector3(x,0,z)),true)
 route.arcLengthDivisions=600
 const circuit=route.getLength(),pod=[],speed=4.45
 const foam=new T.InstancedMesh(new T.RingGeometry(.82,1,36),new T.MeshBasicMaterial({color:0xdcffff,side:2,transparent:true,opacity:.66,depthWrite:false}),16)
 const drops=new T.InstancedMesh(new T.SphereGeometry(.048,5,4),new T.MeshBasicMaterial({color:0xe8fbff}),256)
 const tr=new T.Object3D(),bursts=[]
 foam.frustumCulled=drops.frustumCulled=false
 parent.add(foam,drops)
 const p=new T.Vector3(),dir=new T.Vector3()
 for(let i=0;i<12;i++){
  const fish=dolphin()
  fish.body.scale.setScalar([1,.92,.78,1.03][i%4]);parent.add(fish.body)
  pod.push(fish)
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),2.45)
 let lastSplash=-1
 function update(t,cam,x=0,z=0,sound){
  if(cam){cam.updateMatrixWorld();frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}
  const u=(speed*t/circuit)%1
  for(const [i,o] of pod.entries()){
   const f=(u+1+Math.floor(i/4)/3-((i%4)*1.85)/circuit)%1
   route.getPointAt(f,p);route.getTangentAt(f,dir)
   const side=[0,-2.05,1.74,-.41][i%4]+.48*Math.sin(.69*t+i)
   p.x+=dir.z*side;p.z-=dir.x*side
   const phase=(t+4.2-i*.22)%4.95
   const a=Math.min(1,phase/1.61),lift=4*a*(1-a)
   const h=1.53+.22*Math.cos(i*1.7)
   p.y=water(p.x,p.z,t)-.338+lift*h-.31*Math.sin(PI*Math.max(0,phase-1.61)/3.34)
   const out=lift*h>.31
   const near=Math.hypot(x-p.x,z-p.z)
   sphere.center.copy(p)
   const visible=near<57&&(!cam||frustum.intersectsSphere(sphere))
   if(o.out!==undefined&&o.out!==out&&near<48){
    bursts.push({x:p.x,z:p.z,t})
    if(near<24&&t-lastSplash>.32){sound?.('dolphin',1-near/24);lastSplash=t}
   }
   o.body.visible=visible
   o.out=out
   o.body.position.copy(p)
   const slope=phase<1.61?4*h*(1-2*a)/1.61:-.72*Math.cos((phase-1.61)*PI/3.34)
   o.body.rotation.set(-Math.atan2(slope,speed),Math.atan2(dir.x,dir.z),.189*sin(t*3+i),'YXZ')
   if(visible)o.flex(7.48*t+.93*i,lift)
  }
  while(bursts.length&&t-bursts[0].t>1.12)bursts.shift()
  foam.count=drops.count=0
  for(const b of bursts){
   const age=t-b.t,y=water(b.x,b.z,t)+.061
   tr.rotation.set(-PI/2,0,0)
   for(const delay of [0,.165]){
    const a=age-delay
    if(a<0||a>1||foam.count>=16)continue
    tr.position.set(b.x,y,b.z);tr.scale.setScalar((.17+a*.88)*(1-T.MathUtils.smoothstep(a,.63,1)));tr.updateMatrix()
    foam.setMatrixAt(foam.count++,tr.matrix)
   }
   for(let j=0;j<30&&age<.7&&drops.count<256;j++){
    const k=j*2.4,r=.09+age*(.71+(j%6)*.22),h=age*(1.67+(j%7)*.348-5.8*age)
    if(h<0)continue
    tr.position.set(b.x+r*cos(k),y+h,b.z+r*sin(k));tr.rotation.set(0,-k,-.4)
    tr.scale.setScalar(1.09-age);tr.scale.y*=1.94;tr.updateMatrix();drops.setMatrixAt(drops.count++,tr.matrix)
   }
  }
  foam.instanceMatrix.needsUpdate=drops.instanceMatrix.needsUpdate=true
 }
 return {update,stats:()=>({count:pod.length,first:pod[0].body.position.toArray(),air:pod.filter(o=>o.out).length,foam:foam.count})}
}
