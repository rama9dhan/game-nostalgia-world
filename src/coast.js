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
 {id:'cinema',x:12,z:31.74,title:['Tonton Layar Tancep','Watch outdoor cinema']},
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
 for(const [x,z,s] of [[-20,-10,.92],[-9,-9.7,.79],[1,-10,1.13],[11,-9,.83],[18,-10,1],[28,-9,.73],[35,-10,.91],[39,.5,.94],[40,10,1.04],[39,22,.92],[40,26,.8],[38,35,.85],[26,36,.76],[20,35,.87],[7.35,36,1.04],[2,35,.8],[-10,36,.84],[-18,35,.93]]){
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
 bake(shore)
 return (t,period,x,z,cloud,weather)=>{
  birds(t,x,z);flags.forEach(fn=>fn(t,weather))
  animate(t,period,.068,cloud,scene.userData)
  
 }
}

export function activityBounds(street){

 street.block(-26.4,19.08,.15,.15)
 street.block(-32.12,16.42,.15,.15)

 street.block(6.79,13.28,.74,.43)
 street.block(8.55,25.24,.69,.69)
}
