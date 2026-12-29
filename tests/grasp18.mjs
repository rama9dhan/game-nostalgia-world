import {handGeometry,gripRadius,barY,pad} from '../src/grasp.js'
import assert from 'node:assert/strict'
import {Vector3} from 'three'

// Check both sides using the actual vertices and triangles, in wrist space.
// All five digits must touch the cylinder. Sample each face as well as
// vertices to catch chords that would pass through a slender handle.
for(const [name,r] of Object.entries({...gripRadius,sea:gripRadius.boat*.8,phone:.006})){
 for(const side of [1,-1]){
  const flat=name==='phone',g=handGeometry(side,r,flat)
  const idx=g.index.array,pts=g.attributes.position
  const closest=new Array(5).fill(Infinity)
  const v=new Vector3(),p=new Vector3()
  const signed=p=>{
   const dy=Math.abs(p.y-barY),dz=p.z-pad-r
   if(flat)return Math.max(dy-r,-dz)
   return Math.hypot(dy,dz)-r
  }
  let min=Infinity
  for(let j=0;j<idx.length;j+=3){
   p.setScalar(0)
   for(let k=0;k<3;k++){
    const i=idx[j+k]
    v.fromBufferAttribute(pts,i)
    const d=signed(v)
    min=Math.min(min,d)
    const f=Math.floor((i-120)/300)
    if(f>=0)closest[f]=Math.min(d,closest[f])
    p.add(v)
   }
   min=Math.min(min,signed(p.multiplyScalar(1/3)))
  }
  assert(min>-.00005,name+' penetrated by '+(-min*1000)+' mm')
  assert(closest.every(gap=>gap>=0&&gap<.00035),name+' has detached fingers '+closest)
  if(side===1)console.log(name,'min clearance in mm', (min*1000).toFixed(3),'farthest pad in mm',(Math.max(...closest)*1000).toFixed(3))
  g.dispose()
 }
}
