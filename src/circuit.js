import * as T from 'three'
import {palm} from './land.js'
import {group,bake,box,pole,ball,cyl,shadow} from './art.js'
import {model,mesh,tex} from './village.js'
const {sin,cos,PI}=Math
const neon=['SOTO BETAWI','NOSTALGIA FM','APOTEK','JAYA MOTOR','SENEN','BAKMI 88','KOPI MALAM','FOTO KILAT']
const colors=['#fa3c71','#40f6ff','#c55fff','#ffac46']
export function circuit(scene){
 const L=1120,side=8.25
 const center=s=>{const a=2*PI*s/L
  return new T.Vector3(33*sin(.021*s)+14*sin(.038*s),-.065*s+1.28*sin(.027*s),-s)}
 function point(s,d=0,h=0){
  const p=center(s),dir=center(s+.1).sub(p),yaw=Math.atan2(dir.x,dir.z)
  p.x-=cos(yaw)*d;p.z+=sin(yaw)*d;p.y+=h
  p.yaw=yaw
  return p
 }
 function place(o,s,d,h=0,spin=0){
  const p=point(s,d,h);o.position.copy(p);o.rotation.set(0,p.yaw+spin,0)
  return o
 }
 function strip(a,b,h,material,start=-50,end=L+130,step=1,elev=()=>0){
  const pos=[],uv=[],ix=[]
  for(let i=0;i<=Math.ceil((end-start)/step);i++){
   const s=Math.min(end,start+i*step)
   for(const d of [a,b]){const p=point(s,d,h+elev(s));pos.push(p.x,p.y,p.z);uv.push((d-a)/(b-a),(s-start)/9)}
   const n=i*2;if(i)ix.push(n-2,n-1,n,n,n-1,n+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  const m=mesh(scene,g,material,0,0,0);m.material.side=T.DoubleSide
  return m
 }
 const paving=tex((a,w,h)=>{
  a.fillStyle='#171933';a.fillRect(0,0,w,h)
  for(let i=0;i<48000;i++){
   a.fillStyle=i%2?'#fff2':'#0002';a.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,1.5)
  }
  for(const x of [16,w-22]){a.fillStyle='#fff6bc';a.fillRect(x,0,6,h)}
  a.fillStyle='#fffbe4';for(const f of ([.25,.5,.75]))a.fillRect(w*f,0,5,228)
  for(let i=0;i<11;i++){
   let x=Math.random()*w,y=Math.random()*h,g=a.createRadialGradient(x,y,0,x,y,85)
   g.addColorStop(0,colors[i%4]+'66');g.addColorStop(1,colors[i%4]+'00')
   a.fillStyle=g;a.fillRect(0,0,w,h)
  }
 },1024,512)
 paving.wrapT=T.RepeatWrapping
 const mat=new T.MeshStandardMaterial({map:paving,roughness:.17})
 {mat.emissiveMap=paving;mat.emissive.setScalar(.58)}
 strip(-side,side,0,mat)
 for(const dir of [-1,1]){
  strip(side*dir,(side+1.4)*dir,.029,0x777994)
  strip((side+1.4)*dir,(side+35)*dir,-.05,0x262039)
 }
 const checks=tex((a,w,h)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){a.fillStyle=(i+j)%2?'#292339':'#fffaec';a.fillRect(i*16,j*16,16,16)}},512,64)
 const finish=strip(-side,side,.024,new T.MeshBasicMaterial({map:checks}),L-1.3,L,.65)
 const fuv=finish.geometry.attributes.uv
 for(let i=0;i<fuv.count;i++)fuv.setY(i,fuv.getY(i)*9/1.3)
 const details=group(scene),samples=new Map(),buildings=[]
 function fixture(n,s,d,h,angle){
  if(!samples.has(n))samples.set(n,model(scene,n,0,0,0,null,h))
  const o=samples.get(n).clone()
  scene.add(o);place(o,s,d,0,angle)
  return o
 }
 const signs=neon.map((label,i)=>new T.MeshBasicMaterial({map:tex((a,w,h)=>{
  a.fillStyle='#0e1124';a.fillRect(0,0,w,h);a.shadowColor=a.strokeStyle=colors[i%4];a.shadowBlur=19;a.lineWidth=6;a.strokeRect(10,10,w-20,h-20)
  a.fillStyle=colors[i%4];a.font='900 61px Arial';a.textAlign='center';a.fillText(label,w/2,88,w-58);a.fillText(label,w/2,88,w-58)
 },512,128)}))
 const blinds=[0,1,2].map(i=>new T.MeshBasicMaterial({map:tex((a,w,h)=>{
  a.fillStyle=['#191832','#111836','#15284b'][i];a.fillRect(0,0,w,h)
  for(let x=0;x<8;x++)for(let y=0;y<14;y++){
   a.fillStyle=Math.random()<.55?'#1b2946':Math.random()<.5?'#f6bc72':'#5b9ab8'
   a.fillRect(x*32+6,y*36+5,21,19);a.fillStyle='#191934';a.fillRect(x*32+15,y*36+5,2,19)
  }
 },256,512)}))
 const lamp=new T.MeshBasicMaterial({color:0xffdb80}),cube=new T.BoxGeometry(),bill=new T.PlaneGeometry(6.6,1.65)
 for(let i=0,s=-25;s<(L+90);i++,s+=17){
  for(const dir of [-1,1]){
   const d=side*dir
   {
    const block=place(group(scene),s,d+dir*9.6,0,dir*PI/2)
    const height=14+(i*7+(dir+1)*3)%26
    mesh(block,cube,blinds[(i+dir+1)%3],0,height/2,0).scale.set(16,height,12)
    mesh(block,bill,signs[(i+dir+1)%8],0,4,6.08)
    const rail=place(group(details),s,d+dir*.55);rail.rotateX(.054)
    box(rail,0xb2bacc,0,.68,0,.22,.23,19)
    for(const z of [-5,0,5])box(rail,0x53607c,0,.415,z,.18,.78,.18)
    if(dir===(i%2?1:-1)){
     fixture('Streetlight_Single',s,d+dir*.87,6.9,dir*PI/2)
     place(mesh(scene,cube,lamp,0,0,0),s,d+dir*.87,5.5).scale.set(.22,1.73,.22)
    }
    if(i%7===4)fixture('TrafficLight',s,d+dir*1.02,4.6,-PI/2)
    if(i%8===2&&dir===1){
     const span=place(group(details),s,0)
     for(const k of [-1,1])box(span,0x818598,k*9,3.4,0,.43,6.8,.43)
     box(span,0x4f536c,0,6.75,0,19,.58,2.4)
     place(mesh(scene,bill,signs[4],0,0,0),s-1.22,0,6.72,PI)
    }
   }
  }
 }
 samples.forEach(m=>m.removeFromParent())
 const arch=place(group(details),L,0)
 for(const dir of [-1,1])cyl(arch,0xe34935,dir*(side+.23),2.8,0,.245,5.6)
 const banner=tex((a,w,h)=>{a.fillStyle='#3256d9';a.fillRect(0,0,w,h);a.font='italic 900 63px Arial';a.fillStyle='white';a.textAlign='center';a.fillText('FINIS    /    BLOK M',w/2,72)},640,96)
 place(mesh(scene,new T.PlaneGeometry(side*2+.7,1.12),new T.MeshBasicMaterial({map:banner,side:T.DoubleSide}),0,0,0),L,0,5.39,PI)
 bake(details)
 return {point,place,side,L,update(s,t,dt){
  const p=point(s)
  for(const o of buildings)o.visible=p.distanceToSquared(o.position)<110*110
 }}
}
