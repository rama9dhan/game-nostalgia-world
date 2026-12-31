import * as T from 'three'
import {group,ball,box,cyl,hoop,pole,bake,sign} from './art.js'
const {sin,cos,PI}=Math,TAU=2*PI
const red=0xd83d29,cream=0xffe5a4,gold=0xffb533,teal=0x138b88,ink=0x522634
import {balloonSite} from './island.js'
const {x:bx,z:bz,w:bw,d:bd}=balloonSite
export const stations=[
 {id:'coaster',kind:'ride',title:['Naik Kereta Langit','Ride Sky Express'],x:31.5,z:29.03},
 {id:'balloons',kind:'ride',title:['Naik Balon Pelangi','Ride Rainbow Balloons'],x:bx,z:bz+3.91},
 {id:'cups',kind:'ride',title:['Naik Cangkir Putar','Ride Teacups'],x:-10.2,z:28.22}
]
// Frames are in metres. Every car shares the same floor, cushion and grip sockets.
function seat(parent,color,tea=false){
 const car=group(parent),h=group(car)
 if(tea){
   const profile=[[.32,.014],[.399,.018],[.405,.087],[.51,.169],[.603,.342],[.647,.584],[.65,.662],[.615,.67],[.595,.61],[.551,.342],[.468,.211],[.28,.135]]
   const bowl=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),36))
   bowl.userData.tint=new T.Color(color);h.add(bowl)
   cyl(h,ink,0,.138,0,.708,.078,1,30)
   hoop(h,cream,0,.665,0,.635,.028);hoop(h,gold,0,.577,0,.642,.014)
   hoop(h,gold,0,.104,0,.429,.019)
   for(let i=0;i<18;i++){
    const a=i*TAU/18
    ball(h,cream,.632*sin(a),.466,.632*cos(a),.084,.094,.084,7)
    const u=a+PI/18
    ball(h,gold,.594*sin(u),.311,.594*cos(u),.043,.051,.043,7)
   }
   box(h,0x702f27,0,.375,-.249,.717,.121,.362,.05)
   box(h,0xab3427,0,.583,-.43,.607,.495,.149,.068)
   for(const s of [-1,1])pole(h,gold,[s*.496,.645,.365],[s*.472,.833,.118],.036)
   pole(h,0x452239,[-.516,.833,.118],[.516,.833,.118],.045,1,20)
   bake(h,false)
   return car
 }
 box(h,ink,0,.065,0,1.14,.135,1.2,.13)
 box(h,color,0,.21,0,1.133,.26,1.18,.11)
 box(h,cream,0,.317,0,1.141,.056,1.187,.1)
 box(h,0x692023,0,.385,-.26,.94,.107,.395,.14)
 box(h,0xab3427,0,.645,-.475,.94,.659,.15,.17)
  for(const s of [-1,1]){
   ball(h,0x923730,.37*s,.71,-.41,.163,.53,.162,10)
   for(const z of [-.41,.41])cyl(h,gold,.489*s,-.013,z,.088,.019,1,16).rotation.z=PI/2
   for(const z of [-.33,0,.33])ball(h,cream,.578*s,.437,z,.036,.091,.091,9)
   ball(h,cream,.376*s,.424,.621,.142,.136,.039,10)
   box(h,0x862c1b,.453*s,.429,-.142,.069,.129,.62,.18)
  }
 for(const s of [-1,1]){
  box(h,color,.526*s,.42,0,.11,.424,1.14,.11)
  box(h,gold,.526*s,.633,0,.118,.055,1.14,.1)
  pole(h,ink,[s*.486,.57,.386],[s*.486,.833,.118],.054)
  for(const z of [-.41,.41])cyl(h,0x292334,.416*s,-.013,z,.196,.13,1,20).rotation.z=PI/2
 }
 box(h,color,0,.41,.54,1.03,.325,.14,.14)
 ball(h,gold,0,.383,.607,.24,.23,.061)
 pole(h,0x452239,[-.516,.833,.118],[.516,.833,.118],.045,1,20)
 bake(h,false)
 return car
}
export function rideBounds(block,obstacle=()=>{}){
 const bound=(x,z,w,d,h)=>{block(x,z,w,d);obstacle(x,z,w,h,d)}
 bound(32.84,24.25,14.68,8.41,10.24)
 bound(bx,bz,bw,bd,6.16)
 bound(-10.2,25.85,3.38,3.39,3.72)
}
export function carnival(parent,block,obstacle,sound){
 const root=group(parent),base=group(root),lamps=group(root)
 rideBounds(block,obstacle)
 root.userData.environment=true
 function light(x,y,z,s=.115,c=cream){ball(lamps,c,x,y,z,s,s,s,5)}
 function entrance(x,z,label,color,w=3){
   for(const s of [-1,1]){
    cyl(base,color,x+s*w*.45,1.28,z,.107,2.56)
    for(let i=0;i<7;i++)cyl(base,cream,x+s*w*.45,.31*i+.27,z,.113,.109)
    ball(base,gold,x+s*w*.45,2.72,z,.25)
   }
   box(base,gold,x,2.31,z,w,.693,.184,.09)
   sign(root,label,x,2.31,z+.11,w-.103,.552,color)
   for(let i=0;i<13;i++)light(x+w*(i/13-.46),2.664,z+.08,.107)
 }
 entrance(31.5,28.33,'KERETA LANGIT',red,3.75)
 entrance(-10.2,27.68,'CANGKIR PUTAR',teal,2.88)
 entrance(bx,bz+3.28,'BALON PELANGI',teal,2.94)
 for(const s of [-1,1]){
   block(bx+s*1.323,bz+3.28,.128,.128)
   for(let j=0;j<6;j++){
    const u=bx+s*(1.63+.22*j)
    cyl(base,teal,u,.116,bz+2.83,.128,.235,1,12)
    light(u,.289,bz+2.83,.14,j%2?gold:cream)
   }
 }
 // Closed centripetal spline, sampled uniformly by travelled distance.
 let knots=[[31.5,.98,27.44],[36,1.18,27.37],[38.68,2.55,26.22],[39.22,4.21,24.48],[38.92,7.19,22.25],[36.69,8.02,21.31],[34.79,5.79,21.8],[33.07,3.11,22.06],[31.05,2.44,22.22],[29.27,3.04,22.02],[28.12,3.82,22.12],[26.72,3.39,22.76],[26.55,2.05,24.35],[27.09,1.55,26.05],[28.65,1.06,27.23]].map(p=>new T.Vector3(...p))
 // Round both valleys before sampling. Subdivide the closed polygon cyclically
 // to keep the station tangent and avoid kinks on the two innermost rails.
 for(let pass=0;pass<3;pass++){
   const next=[],n=knots.length
   for(let j=0;j<n;j++){
     const a=knots[(j+n-1)%n],b=knots[j],c=knots[(j+1)%n]
     next.push(b.clone().multiplyScalar(.75).addScaledVector(a,.125).addScaledVector(c,.125),b.clone().lerp(c,.5))
   }
   knots=next
 }
 const curve=new T.CatmullRomCurve3(knots,true,'centripetal')
curve.arcLengthDivisions=2048
 const length=curve.getLength(),m=new T.Matrix4(),up=new T.Vector3(0,1,0)
 const point=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3(),top=new T.Vector3(),ahead=new T.Vector3()
const behind=new T.Vector3()
 function frame(u){
   u=T.MathUtils.euclideanModulo(u,1)
   curve.getPointAt(u,point);curve.getTangentAt(u,forward)
curve.getTangentAt((u+.025)%1,ahead)
curve.getTangentAt((u+.975)%1,behind)
   right.crossVectors(up,forward).normalize()
const bank=.38*Math.tanh(ahead.sub(behind).dot(right)*1.08)
   right.applyAxisAngle(forward,-bank)
   top.crossVectors(forward,right)
   m.makeBasis(right,top,forward).setPosition(point)
 }
 const offset=(x,y,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m).toArray()
// Build continuous sweeps from the very same banked sockets that place the bogies.
for(const lateral of [-.425,.425,0]){
 const samples=[]
 for(let i=0;i<256;i++){
   frame(i/256)
   samples.push(new T.Vector3(lateral,lateral?-.116:-.377,0).applyMatrix4(m))
 }
 const path=new T.CatmullRomCurve3(samples,true,'centripetal')
 path.arcLengthDivisions=2048
 const rail=new T.Mesh(new T.TubeGeometry(path,448,lateral?.053:.089,lateral?10:12,true))
 rail.userData.tint=new T.Color(lateral?gold:red);base.add(rail)
}
for(let i=1;i<=180;i++){
 frame(i/180)
    if(i%2===0){
     pole(base,red,offset(-.61,-.19),offset(.61,-.19),.091)
     for(const d of [-1,1])light(...offset(.62*d,-.17),.115,i%6?cream:0xff7523)
    }
    if(i%9===0){
const [x,y,z]=offset(0,-.377)
     cyl(base,teal,x,y*.5,z,.144,y,1.12)
     cyl(base,gold,x,.143,z,.42,.286)
     for(const d of [-1,1])pole(base,0xb13a2a,[x,y*.71,z],offset(.42*d,-.183),.077)
    }
 }
 box(base,0x774433,31.65,.29,27.52,5.2,.59,1.63)
const train=[red,teal,0x284b99,0xe48224,0x95335e].map(c=>seat(root,c))
 const turn=group(root,bx,0,bz),hub=group(turn)
 const teas=group(root,-10.2,0,25.85),canopy=group(root,-10.2,0,25.85)
 for(const [p,r] of [[hub,2.85],[canopy,1.696]]){
  cyl(p,red,0,.124,0,r*2,.248,1,48)
  cyl(p,gold,0,.265,0,r*2.01,.075,1,48)
  cyl(p,teal,0,.323,0,r*1.95,.07,1,48)
  cyl(p,teal,0,(p===canopy?1.39:r)*.87+(p===canopy?.4:0),0,.337,(p===canopy?1.39:r)*1.7+(p===canopy?.8:0),1.08,16)
  for(let i=0;i<10;i++)cyl(p,gold,0,r*(.21+.144*i),0,.387,.081)
 }
 cyl(canopy,red,0,3.118,0,3.41,.67,.06,32)
 for(let i=0;i<12;i++){
  const a=i*TAU/12
  ball(canopy,i%2?cream:teal,1.494*sin(a),2.75,1.494*cos(a),.6,.4,.45)
 }
 ball(canopy,gold,0,3.56,0,.26)
 bake(canopy,false)
 const cup=seat(teas,0xe16936,true)
 cup.position.set(0,.373,.98)
 const cup2=seat(teas,teal,true)
 cup2.position.set(0,.373,-.98);cup2.rotation.y=PI
 const balloons=[]
 for(let i=0;i<6;i++){
  const a=TAU*i/6,color=[red,teal,0xe39c23,0xa04d83,0x3176a0,0xf2582a][i]
  const pivot=group(turn);pivot.rotation.y=a
  const car=seat(pivot,color)
  car.position.z=2.08
  const shell=group(car)
  // Sewn gores with a tapered neck, scalloped seams and two contrasting bands.
  const rows=[[1.64,.19],[1.84,.316],[2.09,.526],[2.34,.694],[2.56,.79],[2.71,.813],[2.88,.809],[3.06,.771],[3.26,.689],[3.46,.546],[3.59,.374],[3.665,.164],[3.68,.013]]
  const palette=[0xf2513e,0xffab27,0xffda60,0x32baa1,0x268ec7,0x935aba]
  for(let j=0;j<12;j++){
   const pos=[],ids=[]
   for(let k=0;k<rows.length;k++){
    const [h,r]=rows[k]
    for(let n=0;n<=4;n++){
      const a=(j+n/4)*TAU/12,w=r*(1+.041*sin(n*PI/4))
      pos.push(w*sin(a),h,w*cos(a))
    }
    if(!k)continue
    for(let n=0;n<4;n++){
      const v=5*(k-1)+n
      ids.push(v,v+1,v+5,v+5,v+1,v+6)
    }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setIndex(ids);geo.computeVertexNormals()
   const silk=new T.Mesh(geo)
   silk.userData.tint=new T.Color(i===0?palette[Math.floor(j/2)]:j%2?cream:color)
   shell.add(silk)
  }
  for(const [h,r] of [[2.56,.816],[2.88,.838],[3.59,.387]])hoop(shell,gold,0,h,0,r,.012)
  for(let s=-1;s<=1;s+=2){
    pole(shell,0xc0843b,[-.524,.389,s*.574],[.524,.389,s*.574],.045)
    pole(shell,0xc0843b,[s*.554,.392,-.554],[s*.554,.392,.554],.045)
  }
  for(const s of [-1,1])for(const q of [-1,1])pole(shell,gold,[.51*s,.59,.48*q],[.36*s,1.918,.36*q],.023)
  cyl(shell,gold,0,1.672,0,.93,.134,1,24)
  ball(shell,gold,0,3.711,0,.22)
  bake(shell,false);balloons.push(car)
  pole(hub,gold,[0,4.86,0],[2.08*sin(a),4.96,2.08*cos(a)],.071)
 }
 cyl(hub,gold,0,5.24,0,1.57,.64,.08,24)
 ball(hub,red,0,5.69,0,.342)
 bake(hub,false)
 for(const [x0,x1,z] of [[26.11,39.3,29.38],[bx-2.9,bx+2.9,bz-3.54],[-16.65,-7.78,28.81]]){
  const n=Math.ceil((x1-x0)*3)
  let prev
  for(let j=0;j<=n;j++){
   const x=x0+(x1-x0)*j/n,y=4.37-.59*sin(PI*j/n)
   const p=[x,y,z]
   if(prev)pole(base,ink,prev,p,.023)
   if(j===0||j===n)cyl(base,teal,x,2.185,z,.07,4.37)
   light(x,y-.075,z,.126,[0xff6481,cream,0xffb026,0x47f6ef][j%4])
   if(j%3===1)cyl(base,[red,gold,teal][j%5%3],x,y-.31,z,.032,.364,9,3)
   prev=p
  }
 }
 bake(base)
 const bulbs=bake(lamps,false)
 bulbs.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:true})
 let travel=0,speed=0,dock=0,theta=0,tea=0,ride='',click=0
 return {
train,trackLength:length,
  board(id){ride=id;dock=1
   if(id==='coaster')travel=speed=click=0
   if(id==='balloons')theta=0
   if(id==='cups'){tea=cup.rotation.y=0;cup2.rotation.y=PI}
   return id==='coaster'?train[0]:id==='balloons'?balloons[0]:cup},
  leave(){ride=''},
  update(dt,night,locked=()=>false){
   dock=Math.max(0,dock-dt)
   bulbs.material.color.setScalar(1.3+night*5.6)
const roll=dock&&ride==='coaster'?0:Math.sqrt(14+11.5*Math.max(0,7.83-train[0].position.y))
   speed=locked("coaster")?0:T.MathUtils.damp(speed,roll,1.65,dt)
travel=(travel+speed*dt)%length
   if(ride==='coaster'&&Math.floor(travel/1.28)!==click){click=Math.floor(travel/1.28);sound('rail',speed*.095)}
   for(let i=0;i<train.length;i++){
frame((travel-i*1.81)/length)
     train[i].position.copy(point);train[i].quaternion.setFromRotationMatrix(m)
   }
   if(!locked("balloons"))theta+=dt*(ride==='balloons'?(dock?0:.59):.29)
   if(!locked("cups"))tea+=dt*(ride==='cups'?(dock?0:1.25):.48)
   turn.rotation.y=theta;teas.rotation.y=tea
   cup.rotation.y=-1.67*tea;cup2.rotation.y=PI+.78*tea
   for(let i=0;i<6;i++)balloons[i].position.y=1.24-.68*cos(2*theta+i*2.094)
  }
 }
}
