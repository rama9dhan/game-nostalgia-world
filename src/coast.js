import {activities} from './craft.js'
import {coastline,seats,flag} from './shore.js'

import * as T from 'three'
import {sea} from './adventures/speedboat/ocean.js'
import {mesh,tex} from './village.js'
import {group,bake,box,pole,cyl,sign,ball} from './art.js'
import {palm} from './land.js'
export const visits=[
 ...seats.map(([x,z],i)=>({id:'lounge'+i,x,z,title:[['Duduk di pantai utara','Duduk dekat dermaga','Duduk di pantai selatan'][i],['North beach seat','Seat near the pier','South beach seat'][i]],seat:true})),
 {id:'ketapel',x:6.44,z:13.49,title:['Ketapel Buah','Fruit slingshot']},
 {id:'bedroom',x:0,z:-1.86,title:['Masuk kamar','Enter bedroom']},
 {id:'portal',x:0,z:8.13,title:['Pintu Ajaib','Magic Door']},
 {id:'speedboat',x:-32,z:16.78,title:['Dermaga • Speedboat','Pier • Speedboat']}
].map(o=>({...o,kind:'visit'}))
export function coast(scene,actors,street){
 activities(scene)
 activityBounds(street)
 const animate=sea(actors,true),shore=group(scene)
 const birds=coastline(scene,actors,street),flags=[[-4.46,10.3]].map(([x,z])=>flag(actors,x,z,3.71))

  for(let i=0;i<30;i++){
  const x=-25.55-i*.285
  box(shore,[0xb87842,0xcd8b4e,0xc08249][i%3],x,.088,17.75,.273,.15,2.95,.03)
  if(i%5===3)for(const s of [-1,1]){
   cyl(shore,0x74412b,x,-.04,17.75+s*1.39,.19,1.64)
   cyl(shore,0xf7d489,x,.72,17.75+s*1.39,.208,.11)
  }
 }
 for(const [x,z,s] of [[-24.25,1,.82],[-24.7,9.5,.73],[-24,13.5,.82],[-23.4,23,.9],[-24,28,1]]){
  const tree=group(scene);palm(tree,x,z,s)

  street.block(x,z,.46,.46)
 }
 for(const [x,z,s] of [[-20,-10,.92],[-9,-9.7,.79],[1,-10,1.13],[11,-9,.83],[18,-10,1],[28,-9,.73],[35,-10,.91],[39,.5,.94],[40,10,1.04],[39,22,.92],[40,26,.8],[38,35,.85],[29,36,.76],[20,35,.87],[10,36,1.04],[2,35,.8],[-10,36,.84],[-18,35,.93]]){
  const tree=group(scene);palm(tree,x,z,s);street.block(x,z,.42,.42)
 }
 const lamp=new T.MeshBasicMaterial({color:0xffecd3})
 for(const x of [-26.4,-32.12]){
  const side=x> -30?19.08:16.42
  cyl(shore,0x613827,x,1.22,side,.103,2.45)
  mesh(scene,new T.SphereGeometry(.143),lamp,x,2.48,side)
 }
 const board=group(shore,-32.1,2,16.42)
 board.rotation.y=1.19
 board.translateZ(.203)
 sign(board,'TELUK MELATI',0,0,0,2.17,.38,0x0a6469)
  const door=group(shore,0,0,8.13)
 for(const s of [-1,1]){
  box(door,0xcc536a,s*.85,1.39,0,.19,2.78,.32,.09)
  for(const y of [.18,2.46,2.69])box(door,0xf9bb4b,s*.85,y,0,.265,.132,.4,.08)
 }
 box(door,0xf391a0,0,2.7,0,1.9,.2,.35,.08)
 ball(door,0xffc44e,0,2.86,0,.55,.46,.29)
 for(let i=0;i<2;i++)box(door,0xa67c70,0,.06+i*.089,.14,2.17-i*.18,.123,.92-i*.29,.06)
 street.block(0,8.13,1.85,.58)
 const hinge=group(actors,-.744,.17,8.221)
 box(hinge,0xe7648e,.749,1.207,0,1.486,2.416,.139,.057)
 for(const side of [-1,1]){
  for(const [y,h] of [[.55,.674],[1.68,1.103]]){
   box(hinge,0xb93d6f,.749,y,side*.067,1.192,h,.055,.035)
   box(hinge,0xfa95b7,.749,y,side*.094,1.115,h-.083,.046,.035)
   for(const q of [-1,1])box(hinge,0xffb6cc,.749+q*.607,y,side*.09,.042,h+.018,.044)
  }
  for(let i=0;i<19;i++){
   const x=.231+.057*i
   box(hinge,i%2?0xf581a3:0xf289ae,x,1.63+.14*Math.sin(i*3),side*.118,.006,.33+.26*Math.sin(i*1.8),.004)
  }
  box(hinge,0x993052,1.315,1.08,side*.089,.169,.315,.082,.044)
  ball(hinge,0xe79a2b,1.315,1.086,side*.139,.213,.224,.12)
  const knob=mesh(hinge,new T.SphereGeometry(.104,24,14),new T.MeshStandardMaterial({color:0xffc344,metalness:.59,roughness:.21,emissive:0x462209}),1.315,1.087,side*.22)
  knob.castShadow=true
 }
 for(const y of [.28,1.21,2.12])cyl(hinge,0xf6c266,0,y,0,.046,.206,1,12)
 bake(hinge)
 const gate=mesh(actors,new T.PlaneGeometry(1.55,2.44),new T.ShaderMaterial({
  uniforms:{t:{value:0},nearby:{value:0}},side:2,
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float t,nearby;void main(){
   float r=length(v),a=atan(v.y,v.x)+6.*r+t*(.55+nearby);
   float x=pow(.5+.5*sin(4.*a+3.*sin(r*25.-t)),3.)*.34;
   vec3 c=mix(vec3(.16,.055,.42),vec3(.99,.36,.51),smoothstep(.06,.55,r));
   c+=x+vec3(.63,.92,1.)*(.02+nearby*.013)/(r+.034);
   c+=smoothstep(.415,.49,max(abs(v.x),abs(v.y)))*vec3(.95,.6,.28);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }),0,1.392,8.13)
 const stars=Array.from({length:21},()=>mesh(actors,new T.OctahedronGeometry(.031),lamp,0,0,0))
 bake(shore)
 return (t,period,x,z,cloud,weather)=>{
  birds(t);flags.forEach(fn=>fn(t,weather))
  animate(t,period,.068,cloud,scene.userData)
  const f=1-T.MathUtils.smoothstep(Math.hypot(x,z-8.13),1.3,5)
  hinge.rotation.y=-1.48*T.MathUtils.smoothstep(f,.42,1)
  gate.material.uniforms.t.value=t;gate.material.uniforms.nearby.value=f
  stars.forEach((o,i)=>{
   o.position.set(Math.cos(i*4+t)*(.53+.67*f),.2+(i*.71+t*.55)%2.9,8.2+Math.sin(i*4+t)*.52)
   o.scale.setScalar((.68+.52*f)*(.75+.4*Math.sin(i+t*4)))
  })
 }
}

export function activityBounds(street){

 street.block(6.79,13.28,.74,.43)
 street.block(8.55,25.24,.69,.69)
}
