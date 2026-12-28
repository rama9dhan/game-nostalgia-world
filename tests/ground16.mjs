import './stub.mjs'
import assert from 'node:assert/strict'
import {Vector3,Group} from 'three'
import {groundMotion,radius,deck,inside} from '../src/pletokan/floorplan.js'
import {shoreline,railJump} from '../src/tides.js'
import {beach} from '../src/island.js'
import {coastalEdge} from '../src/shore.js'
for(const x of [-8.1,8.1])for(const sign of [-1,1]){
 const a={p:new Vector3(x,radius+.001,sign*7.33),v:new Vector3(),grounded:true,grace:.09}
 for(const dir of [1,-1]){
  for(let i=0;i<195;i++){
   a.v.z=dir*sign*4.6
   groundMotion(a,1/90)
   assert(!inside(a.p))
  }
  console.log('ramp',a.p.toArray())
  if(dir===1)assert(a.p.y>deck+radius-.01&&Math.abs(a.p.z)>16.75)
  else {for(let j=0;j<55;j++){a.v.z=0;groundMotion(a,1/90)}assert(a.p.y<.85)}
 }
 a.jumpBuffer=.14
 let top=0
 for(let i=0;i<135;i++){groundMotion(a,1/90);top=Math.max(top,a.p.y)}
 assert(top>2.38&&a.grounded&&a.p.y<.85)
}
const sea=shoreline(new Group())
assert(railJump(-21.85,1.85,coastalEdge))
for(const id of ['boat','surf']){
 let [x,z,yaw]=id==='boat'?[-30.27,16.84,0]:[-26.38,11.58,0]
 const o=sea.near(x,z)
 assert.equal(o.id,id)
 ;[x,z,yaw]=sea.use(o,x,z,yaw)
 for(const [a,b] of [[-30,4],[-30,-11],[-29,-15],[-25,-17],[40,-17],[45,-16],[47,-11],[48,38],[45,43],[41,44],[-26,44],[-30,41],[-30,28],[-35,22],[-35,16],...(id==='surf'?[[-35,9],[-30,8]]:[[-31,12]])]){
  let count=0
  while(Math.hypot(x-a,z-b)>1.05&&count++<1800){
   const dx=a-x,dz=b-z,dist=Math.hypot(dx,dz)
   ;[x,z,yaw]=sea.drive(x,z,yaw,dx/dist*4.6,dz/dist*4.6,1/60)
   assert(beach(x,z)<0&&beach(x,z)>-10.95)
  }
  console.log(id,a,b,x,z)
  assert(count<1800)
 }
 sea.use(o,x,z,yaw)
}
