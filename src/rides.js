import * as T from 'three'
import {slab,mesh,tex} from './village.js'
import {playerActor} from './player.js'
import {group,pole,box,cyl,hoop,bake,shadow,ball} from './art.js'
export function cycle(parent,i,opt,display=false){
 const g=group(parent),c=[0x17afc1,0xd24e36,0xffb234,0x2863d0][i],frame=group(g)
 const fork=group(g,0,.338,.423),wheels=[]
 for(const side of [-1,1]){
  const pivot=group(side<0?g:fork,0,side<0?.314:0,side<0?-.441:0)
  wheels.push(pivot)
  for(const [radius,thick,paint] of [[.27,.044,0x201f26],[.229,.014,0xeae0cd],[.041,.018,0x323943]]){
   const rim=hoop(pivot,paint,0,0,0,radius,thick,true)
   rim.rotation.y=1.571
  }
  for(let j=0;j<16;j++)pole(pivot,0x989eac,[j%2?.028:-.028,0,0],[0,.23*Math.sin(j*.393),.23*Math.cos(j*.393)],.005)
  bake(pivot)
  pole(frame,0x252b31,[side*.05,.314,-.44],[side*.05,.314,-.064],.026)
  pole(frame,c,[side*.05,.314,-.44],[0,.606,-.147],.021)
  pole(fork,0x2b3341,[side*.052,0,0],[0,.378,-.122],.036)
  pole(fork,0xc3cfdd,[0,.442,-.12],[side*.231,.594,-.128],.026)
  pole(fork,0x261e23,[side*.174,.592,-.127],[side*.296,.592,-.127],.048)
 }
 for(const [a,b] of [[[0,.31,-.045],[0,.63,-.16]],[[0,.31,-.045],[0,.674,.331]],[[0,.605,-.15],[0,.692,.33]],[[0,.636,.341],[0,.813,.294]]])pole(frame,c,a,b,.048)
 pole(frame,0xacb8bb,[0,.598,-.156],[0,.722,-.175],.028)
 ball(frame,0x29262d,0,.718,-.144,.186,.086,.259)
 const pedals=group(g,0,.337,-.045)
 for(const s of [-1,1]){
  pole(pedals,0x32333a,[s*.082,0,0],[s*.082,s*.112,0],.021)
  box(pedals,0xfaaf31,s*.13,s*.112,0,.095,.024,.066,.05)
 }
 bake(fork);bake(frame);bake(pedals)
 if(display)return g
 const rider=playerActor(g,i?{suit:i,hat:i,hairColor:i,tint:[c,0xf8e9b6,0x2d465b]}:opt.avatar)
 rider.contact.visible=false
 const drop=shadow(g,0,0,.98,1.92,.036)
 return {root:g,rider,update(t,dt,v,turn,y){
  const spin=v*dt/.313
  for(const w of wheels)w.rotation.x+=spin
  pedals.rotation.x+=spin*.39
  fork.rotation.y=turn*.21
  rider.root.position.set(0,.115+.096*y,-.13)
  rider.animate(t,dt,0,0,{bike:true,lift:.096*y,crank:pedals.rotation.x,drive:{turn},air:0})
  rider.root.rotation.set(.117-y*.043,0,.077*turn)
  drop.visible=y<.04
 }}
}
const companies=[['METRO MINI','S 76','BLOK M','KAMPUNG MELAYU',0xf26420,0x1d519a],['KOPAJA','P 20','SENEN','LEBAK BULUS',0xfcf6d5,0x02875b],['MAYASARI','AC 14','BEKASI','GROGOL',0x1865af,0xd92337],['P P D','B 04','KOTA','RAWAMANGUN',0xecd033,0x87304d]]
export function minibus(parent,i){
 const g=group(parent),body=group(g)
 const [brand,no,start,end,c,trim]=companies[i]
 const glass=0x102c3c
 const chassis=slab(g,new T.MeshPhysicalMaterial({color:c,roughness:.31,clearcoat:.78}),0,1.53,0,2.24,2.356,5.61,.22)
 slab(g,trim,0,.773,0,2.27,.81,5.615,.13)
 slab(g,0xfbf6da,0,2.712,0,2.133,.152,5.33,.064)
 const wheels=[]
 for(const s of [-1,1]){
  for(const q of [-1,1]){
   const w=group(g,s*1.055,.436,q*1.834);wheels.push(w)
   for(const [r,d,color] of [[.429,.239,0x161923],[.259,.25,0x9ea2a2],[.136,.27,0x283043]])
    cyl(w,color,0,0,0,2*r,d,1,22).rotation.z=Math.PI/2
   for(let j=0;j<7;j++)cyl(w,0x1f2531,s*.131,.187*Math.sin(j*.897),.187*Math.cos(j*.897),.068,.021,1,7).rotation.z=Math.PI/2
   bake(w)
  }
  for(let j=0;j<6;j++){
   box(body,0x101d29,s*1.119,1.908,-2.18+j*.87,.045,1.073,.839,.057)
   box(body,0x284559,s*1.14,1.91,-2.18+j*.87,.019,.976,.748,.042)
   box(body,0x9dacad,s*1.157,2.12,-2.18+j*.87,.023,.034,.729)
   box(body,0xfff09f,s*1.141,1.157,-2.2+j*.88,.027,.052,.43)
  }
  slab(g,0x101c29,0,1.963,s*2.804,1.973,1.03,.096,.047)
  slab(g,glass,0,1.966,s*2.842,1.862,.913,.062,.03)
  box(body,0x343c4b,0,.44,s*2.818,2.29,.184,.128,.05)
  box(body,0xb5c3c9,0,.512,s*2.876,2.19,.031,.058)
  for(let j=0;j<6;j++)box(body,0x2b3342,0,.682+j*.059,s*2.839,.97,.033,.028)
  for(const k of [-1,1]){
   pole(body,0x242b37,[k*1.02,2.32,2.556],[k*1.319,2.32,2.52],.031)
   slab(body,0x151d29,k*1.3,2.21,2.531,.143,.277,.121,.038)
   slab(g,0x121e2c,k*.854,.84,s*2.819,.308,.516,.086)
   for(const y of [.744,.934])slab(g,new T.MeshBasicMaterial({color:s>0?0xffefae:y>.8?0xff291e:0xff9c26}),k*.85,y,s*2.877,.254,.16,.048,.022)
  }
  const decal=tex((a,w,h)=>{
   a.fillStyle='#0d1923';a.fillRect(0,0,w,h)
   a.fillStyle='#ffcc4e';a.font='900 41px Arial';a.textAlign='center';a.fillText(start+'   –   '+end,w/2,54,469)
   a.font='italic 900 48px Arial';a.fillStyle='white';a.fillText(brand+'   '+no,w/2,110,436)
  },512,128)
  const sign=mesh(g,new T.PlaneGeometry(1.74,.424),new T.MeshBasicMaterial({map:decal}),0,2.034,s*2.88)
  sign.rotation.y=s>0?0:Math.PI
 }
 const tag=tex((a,w,h)=>{a.fillStyle='#ffba35';a.fillRect(0,0,w,h);a.fillStyle='#241817';a.font='900 48px Arial';a.textAlign='center';a.fillText('B  17'+(34+i*19)+'  KM',128,52,232)},256,68)
 mesh(g,new T.PlaneGeometry(.63,.172),new T.MeshBasicMaterial({map:tag}),0,.69,-2.897).rotation.y=Math.PI
 bake(body)
 const glow=tex((a,w,h)=>{
  const grad=a.createRadialGradient(128,128,0,128,128,127)
  grad.addColorStop(0,'#ff6033af');grad.addColorStop(1,'#ff201000')
  a.fillStyle=grad;a.fillRect(0,0,w,h)
 },256,256)
 for(const s of [-1,1])mesh(g,new T.PlaneGeometry(.789,4.96),new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),s*.86,.045,-3.86).rotation.x=-1.571
 return {root:g,update(t,dt,v,turn){wheels.forEach(o=>o.rotation.x+=dt*v/.44);body.rotation.z=.012*Math.sin(t*4)*turn;chassis.rotation.z=.023*turn}}
}
