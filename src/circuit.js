import * as T from 'three'
import {palm} from './land.js'
import {streetModel} from './diorama.js'
import {group,bake,box,pole,ball,cyl,shadow} from './art.js'
import {model,mesh,tex,motion} from './village.js'
const {sin,cos,PI}=Math
const neon=['SOTO BETAWI','MELATI FM','APOTEK','JAYA MOTOR','SENEN','BAKMI 88','KOPI MALAM','FOTO KILAT']
const colors=['#fa3c71','#40f6ff','#c55fff','#ffac46']
export function circuit(scene,city){
 const L=city?1120:320,side=city?8.25:4.3
 const center=s=>{const a=2*PI*s/L
  return city?new T.Vector3(33*sin(.021*s)+14*sin(.038*s),-.065*s+1.28*sin(.027*s),-s)
   :new T.Vector3(54*sin(a)+6*sin(2*a),.92*sin(a*3),-46*cos(a)+5*sin(3*a))}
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
 function strip(a,b,h,material,start=city?-50:0,end=city?L+130:L,step=1,elev=()=>0){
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
  a.fillStyle=city?'#171933':'#88837c';a.fillRect(0,0,w,h)
  for(let i=0;i<48000;i++){
   a.fillStyle=i%2?'#fff2':'#0002';a.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,1.5)
  }
  for(const x of [16,w-22]){a.fillStyle='#fff6bc';a.fillRect(x,0,6,h)}
  a.fillStyle='#fffbe4';for(const f of (city?[.25,.5,.75]:[.5]))a.fillRect(w*f,0,5,228)
  if(city)for(let i=0;i<11;i++){
   let x=Math.random()*w,y=Math.random()*h,g=a.createRadialGradient(x,y,0,x,y,85)
   g.addColorStop(0,colors[i%4]+'66');g.addColorStop(1,colors[i%4]+'00')
   a.fillStyle=g;a.fillRect(0,0,w,h)
  }
 },1024,512)
 paving.wrapT=T.RepeatWrapping
 const mat=new T.MeshStandardMaterial({map:paving,roughness:city?.17:.93})
 if(city){mat.emissiveMap=paving;mat.emissive.setScalar(.58)}
 strip(-side,side,0,mat)
 for(const dir of [-1,1]){
  strip(side*dir,(side+1.4)*dir,.029,city?0x777994:0xbdac8a)
  strip((side+1.4)*dir,(side+35)*dir,-.05,city?0x262039:0x7db662)
 }
 const checks=tex((a,w,h)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){a.fillStyle=(i+j)%2?'#292339':'#fffaec';a.fillRect(i*16,j*16,16,16)}},512,64)
 const finish=strip(-side,side,.024,new T.MeshBasicMaterial({map:checks}),L-1.3,L,.65)
 const fuv=finish.geometry.attributes.uv
 for(let i=0;i<fuv.count;i++)fuv.setY(i,fuv.getY(i)*9/1.3)
 const details=group(scene),samples=new Map(),hazards=[],buildings=[]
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
 for(let i=0,s=city?-25:0;s<(city?L+90:L);i++,s+=city?17:13.3333334){
  for(const dir of [-1,1]){
   const d=side*dir
   if(city){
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
   }else{
    const home=streetModel([1,2,3,6][(i+dir+1)%4])
    home.scale.setScalar(1.25)
    place(home,s,d+dir*5.75,-.14,dir*PI/2)
    scene.add(home);buildings.push(home)
    if(i%3===0)fixture('Sign_Triangle',s,d+dir*.78,2.45,PI)
    const tree=place(group(details),s+6,d+1.73*dir)
    palm(tree,0,0,.96+.23*(i%3))
    shadow(tree,0,0,4.9,4.7,.06)
    const wire=place(group(details),s,d+dir*1.32)
    cyl(wire,0x646361,0,2.95,0,.123,5.9)
    box(wire,0x322f29,0,5.68,0,1.43,.093,.073)
    for(let k=0;k<2;k++)pole(details,0x322539,point(s,d+dir*1.32+k*.44,5.75).toArray(),point(s+13.333,d+dir*1.32+k*.44,5.75).toArray(),.027)
   }
  }
 }
 samples.forEach(m=>m.removeFromParent())
 const arch=place(group(details),L,0)
 for(const dir of [-1,1])cyl(arch,0xe34935,dir*(side+.23),2.8,0,.245,5.6)
 const banner=tex((a,w,h)=>{a.fillStyle=city?'#3256d9':'#db382b';a.fillRect(0,0,w,h);a.font='italic 900 63px Arial';a.fillStyle='white';a.textAlign='center';a.fillText(city?'FINIS    /    BLOK M':'BMX    /    MELATI',w/2,72)},640,96)
 place(mesh(scene,new T.PlaneGeometry(side*2+.7,1.12),new T.MeshBasicMaterial({map:banner,side:T.DoubleSide}),0,0,0),L,0,5.39,PI)
 if(!city)for(let i=0;i<6;i++){
  const s=32+50*i
  const stripe=tex((a,w,h)=>{for(let j=0;j<16;j++){a.fillStyle=j%2?'#302931':'#ffd436';a.fillRect(j*32,0,32,h)}},512,64)
  strip(-side,side,.01,new T.MeshStandardMaterial({map:stripe}),s-.72,s+.72,.12,x=>.195*cos((x-s)*2.18))
  hazards.push({s,type:'bump'})
  const bird=model(scene,'Chicken',0,0,0,null,.61)
  const move=motion(bird)
  hazards.push({s:s+19,type:'bird',root:bird,move})
  const d=[-1.32,1.64,0][i%3],ice=place(group(scene),s-13,d,.89)
  cyl(ice,0xfbb73e,0,0,0,.37,.93,.95,18)
  for(const y of [-.49,.49])cyl(ice,0xfee9bc,0,y,0,.13,.13,1.9)
  const label=tex((a,w,h)=>{a.fillStyle='#00abaf';a.fillRect(0,0,w,h);a.fillStyle='white';a.textAlign='center';a.font='900 72px Arial';a.fillText('ES',96,80);a.font='900 46px Arial';a.fillText('MAMBO',96,149,170)},192,192)
  mesh(ice,new T.PlaneGeometry(.68,.57),new T.MeshBasicMaterial({map:label}),0,0,-.202).rotation.y=PI
  mesh(ice,new T.TorusGeometry(.675,.043,7,36),new T.MeshBasicMaterial({color:0xffdb3a}),0,0,0)
  bake(ice);hazards.push({s:s-13,type:'ice',root:ice,d})
 }
 bake(details)
 return {point,place,side,L,hazards,update(s,t,dt){
  const p=point(s)
  for(const o of buildings)o.visible=p.distanceToSquared(o.position)<110*110
  for(const o of hazards){
   if(o.type==='bird'){
    o.d=4.42*sin(t*1.47+o.s);place(o.root,o.s,o.d,.09*Math.abs(sin(t*12)),cos(t*1.47+o.s)>0?-PI/2:PI/2)
    o.move('Run',dt,1.8)
   }
   if(o.type==='ice'){place(o.root,o.s,o.d,.92+.11*sin(t*4+o.s),.36*sin(3*t));o.root.visible=o.used!==Math.floor(s/L)}
  }
 }}
}
