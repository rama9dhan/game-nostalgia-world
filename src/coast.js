import * as T from 'three'
import {sea,swell} from './adventures/speedboat/ocean.js'
import {model,boats,mesh,tex,prepare} from './village.js'
import {group,bake,box,pole,cyl,sign,ball} from './art.js'
import {palm} from './land.js'
export const visits=[
 {id:'bedroom',x:0,z:-1.27,title:['Masuk kamar','Enter bedroom']},
 {id:'portal',x:0,z:8.13,title:['Pintu Ajaib','Magic Door']},
 {id:'speedboat',x:-32,z:16.78,title:['Dermaga • Speedboat','Pier • Speedboat']}
].map(o=>({...o,kind:'visit'}))
export function coast(scene,actors,street){
 const animate=sea(actors,true),shore=group(scene),sand=new T.MeshStandardMaterial({map:tex((c,w,h)=>{
  c.fillStyle='#f3ce92';c.fillRect(0,0,w,h)
  for(let i=0;i<7800;i++){c.fillStyle=i%2?'#9258282b':'#fff8dc75';c.fillRect(Math.random()*w,Math.random()*h,2,1)}
 })})
 sand.map.wrapS=sand.map.wrapT=T.RepeatWrapping;sand.map.repeat.set(2,13)
 const sandbank=mesh(scene,new T.PlaneGeometry(6.6,88),sand,-23.4,.009,13)
 sandbank.rotation.x=-Math.PI/2
 const waveEdge=mesh(scene,new T.PlaneGeometry(2.3,88),sand,-27.7,-.22,13)
 waveEdge.rotation.set(-Math.PI/2,.215,0,'XYZ')
 for(let i=0;i<30;i++){
  const x=-25.55-i*.285
  box(shore,[0xb87842,0xcd8b4e,0xc08249][i%3],x,.088,17.75,.273,.15,2.95,.03)
  if(i%5===3)for(const s of [-1,1]){
   cyl(shore,0x74412b,x,-.04,17.75+s*1.39,.19,1.64)
   cyl(shore,0xf7d489,x,.72,17.75+s*1.39,.208,.11)
  }
 }
 for(const [x,z,s] of [[-24.25,1,.82],[-22.15,8.7,.76],[-24,13.5,.82],[-23.4,23,.9],[-24,28,1]]){
  const tree=group(scene);palm(tree,x,z,s)

  street.block(x,z,.46,.46)
 }
 for(let i=0;i<68;i++){
  const z=-4+(i*.618%1)*36
  if(Math.abs(z-17.75)>2)ball(shore,i%2?0xfaf3d1:0xc88c65,-25.98+Math.sin(i)*.51,.04,z,.154,.095,.1)
 }
 for(const [x,z] of [[-22.7,11],[-23.57,26.2]]){
  cyl(shore,0x9c592b,x,1.07,z,.068,2.2)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   const panel=ball(shore,i%2?0xffefb9:0xdd5336,x+.47*Math.cos(a),2.01,z+.47*Math.sin(a),1.08,.16,.56)
   panel.rotation.set(0,-a,-.3,'YXZ')
  }
  box(shore,0x1d9992,x+.7,.038,z+.12,.64,.04,1.6)
  street.block(x,z,.15,.15)
 }
 const lamp=new T.MeshBasicMaterial({color:0xffecd3})
 for(const x of [-26.4,-32.12]){
  cyl(shore,0x613827,x,1.22,16.42,.103,2.45)
  mesh(scene,new T.SphereGeometry(.143),lamp,x,2.48,16.42)
 }
 const board=group(shore,-32.1,2,16.42)
 board.rotation.y=.66
 sign(board,'TELUK MELATI',0,0,0,2.17,.38,0x0a6469)
 const moored=group(actors,-32.2,0,15.3)
 prepare([boats[0]]).then(()=>model(moored,boats[0],0,0,0,1.25,.88,3.35,Math.PI/2).traverse(o=>o.layers.mask=actors.layers.mask))
 const door=group(shore,0,0,8.13)
 for(const s of [-1,1]){
  box(door,0xcc536a,s*.85,1.39,0,.19,2.78,.32,.09)
  for(const y of [.18,2.46,2.69])box(door,0xf9bb4b,s*.85,y,0,.265,.132,.4,.08)
 }
 box(door,0xf391a0,0,2.7,0,1.9,.2,.35,.08)
 ball(door,0xffc44e,0,2.86,0,.55,.46,.29)
 for(let i=0;i<2;i++)box(door,0xa67c70,0,.06+i*.089,.14,2.17-i*.18,.123,.92-i*.29,.06)
 street.block(0,8.13,1.85,.58)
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
 return (t,period,x,z,cloud)=>{
  animate(t,period,.17,cloud)
  moored.position.y=-.21+swell(-31,15.3,t,.17)
  moored.rotation.z=.05*Math.cos(t*1.7)
  const f=1-T.MathUtils.smoothstep(Math.hypot(x,z-8.13),1.3,5)
  gate.material.uniforms.t.value=t;gate.material.uniforms.nearby.value=f
  stars.forEach((o,i)=>{
   o.position.set(Math.cos(i*4+t)*(.53+.67*f),.2+(i*.71+t*.55)%2.9,8.2+Math.sin(i*4+t)*.52)
   o.scale.setScalar((.68+.52*f)*(.75+.4*Math.sin(i+t*4)))
  })
 }
}
