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
 {id:'portal',x:-19.83,z:.24,title:['Pintu Ajaib','Magic Door']},
 {id:'speedboat',x:-32,z:16.78,title:['Dermaga • Speedboat','Pier • Speedboat']}
].map(o=>({...o,kind:'visit'}))
export function coast(scene,actors,street){
 activities(scene)
 activityBounds(street)
 const animate=sea(actors,true),shore=group(scene)
 const birds=coastline(scene,actors,street),flags=[[-13.60,9.665]].map(([x,z])=>flag(actors,x,z,4.38))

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

  street.block(x,z,.46,.46);street.fuel?.("pohon",x,z,.83,.83,4.25*s)
 }
 for(const [x,z,s] of [[-20,-10,.92],[-9,-9.7,.79],[1,-10,1.13],[11,-9,.83],[18,-10,1],[28,-9,.73],[35,-10,.91],[39,.5,.94],[40,10,1.04],[39,22,.92],[40,26,.8],[38,35,.85],[29,36,.76],[20,35,.87],[10,36,1.04],[2,35,.8],[-10,36,.84],[-18,35,.93]]){
  const tree=group(scene);palm(tree,x,z,s);street.block(x,z,.42,.42);street.fuel?.("pohon",x,z,.83,.83,4.25*s)
 }
 const lamp=new T.MeshBasicMaterial({color:0xffecd3})
 for(const x of [-26.4,-32.12]){
  const side=x> -30?19.08:16.42
  cyl(shore,0x613827,x,1.22,side,.103,2.45)
  mesh(scene,new T.SphereGeometry(.143),lamp,x,2.48,side)
 }
 const board=group(shore,-32.1,2,16.42)
 board.rotation.y=.24
 board.translateZ(.203)
 sign(board,'TELUK NOSTALGIA',0,0,0,2.17,.38,0x0a6469)
 const door=group(shore,-19.83,0,.24)
 const teal=0x138984
 // Fixed back and recessed threshold seal the opening from every rear angle.
 box(door,teal,0,1.327,-.123,1.798,2.65,.163,.038)
 for(const s of [-1,1])box(door,0x31afa9,s*.843,1.337,.034,.143,2.674,.243,.024)
 box(door,0x57cac0,0,2.63,.031,1.835,.132,.264,.018)
 box(door,0x1a6460,0,.049,.04,1.824,.099,.31,.015)
 const hinge=group(actors,-20.59,.094,.31)
 box(hinge,0x38b7b1,.762,1.226,0,1.528,2.45,.117,.032)
 const handle=mesh(hinge,new T.SphereGeometry(.092,24,16),new T.MeshStandardMaterial({color:0xffbf49,metalness:.51,roughness:.16,emissive:0x582b02}),1.359,1.143,.129)
 handle.castShadow=true
 bake(hinge)
 const gate=mesh(actors,new T.PlaneGeometry(1.559,2.46),new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float clock;
    void main(){
     float horizon=smoothstep(.25,.75,v.y);
     float ray=pow(.5+.5*cos(v.x*16.+v.y*6.+.75*sin(clock+v.x*6.)),4.);
     gl_FragColor=vec4(mix(vec3(.035,.41,.43),vec3(.42,1.4,1.29),horizon)+.17*ray,1.);
     #include <colorspace_fragment>
    }`
 }),-19.83,1.332,.235)
 bake(shore)
 return (t,period,x,z,cloud,weather)=>{
  birds(t,x,z);flags.forEach(fn=>fn(t,weather))
  animate(t,period,.068,cloud,scene.userData)
  const f=1-T.MathUtils.smoothstep(Math.hypot(x+19.83,z-.24),1.22,3.21)
  hinge.rotation.y=-1.47*f
  gate.material.uniforms.clock.value=t
 }
}

export function activityBounds(street){
 street.block(-19.83,.24,1.83,.37)
 street.block(-20.59,1.225,.13,1.56)
 street.block(-26.4,19.08,.15,.15)
 street.block(-32.12,16.42,.15,.15)

 street.block(6.79,13.28,.74,.43)
 street.block(8.55,25.24,.69,.69)
}
