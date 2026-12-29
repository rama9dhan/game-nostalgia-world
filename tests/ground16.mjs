import './stub.mjs'
import assert from 'node:assert/strict'
import {Vector3,Group} from 'three'
import {shoreline,railJump} from '../src/tides.js'
import {beach} from '../src/island.js'
import {coastalEdge} from '../src/shore.js'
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
   assert(beach(x,z)<0&&beach(x,z)>-20.2)
  }
  console.log(id,a,b,x,z)
  assert(count<1800)
 }
 sea.use(o,x,z,yaw)
}
