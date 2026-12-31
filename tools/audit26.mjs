import assert from 'node:assert/strict'
import * as T from 'three'
const fake=new Proxy({}, {get(t,k){if(k==='body')return fake;if(k==='createElement')return ()=>({children:[{},{},{}],lastChild:{},getContext:()=>fake,append(){},addEventListener(){},remove(){},setAttribute(){}});return ()=>fake}})
globalThis.document=fake;globalThis.addEventListener=()=>{}
const {carnival}=await import('../src/carnival.js')
const {doorPair}=await import('../src/bajaj-doors.js')
const {wetRoads}=await import('../src/reflections.js')
const {grove}=await import('../src/grove25.js')
const {reefClearance,rock}=await import('../src/shoal.js')
const {readFileSync}=await import('node:fs')
const read=(name)=>readFileSync('src/'+name+'.js','utf8')
const frame=new T.Group(),pose=doorPair(frame)
assert.equal(frame.children.length,4)
for(const side of [-1,1])for(const two of [false,true]){
 pose(.48,side,two)
 for(const panel of frame.children){
   const shouldMove=Math.sign(panel.position.x)===side&&(two||panel.position.z>0)
   assert.equal(Math.abs(panel.rotation.y)>1,shouldMove)
 }
 pose(1,side,two)
 assert.ok(frame.children.every(p=>!p.rotation.y))
}
const puddles=new T.Group(),wet=wetRoads(puddles,{extensions:{has:()=>true}})
const puddle=wet.surface
let disposed=0
for(const item of [puddle.geometry,puddle.material,puddle.getRenderTarget()])item.addEventListener('dispose',()=>disposed++)
wet.dispose()
assert.equal(disposed,3);assert.equal(puddles.children.length,0)
const clearance=(grove=>grove.map(([x,z,s])=>{let min=100,at=[];for(let b of [0,13,26]){let f=u=>b===26?32.15:b===13?(u>21?16.24:u< -19?16.9:15.12):u< -19?-3.51:2.12;for(let a of [-19.6,-5.6,8.4,22.4]){if(b===26&&a>22)continue;for(let i=0;i<=140;i++){let u=a+.1*i,v=f(a)+(f(a+14)-f(a))*i/140,D=Math.hypot(u-x,Math.max(0,Math.abs(v-z)-.605));if(D<min){min=D;at=[u,v]}}}}return [x,z,s,+(min-3.23*s).toFixed(2)]}))(grove)
console.log('tree/wire margin in plan, m',Math.min(...clearance.map(p=>p[3])))
assert.ok(clearance.every(p=>p[3]>.15))
const ride=carnival(new T.Group(),()=>{},()=>{},()=>{})
assert.equal(ride.train.length,5)
ride.board('coaster')
let min=Infinity,max=0,roll=0,gap=Infinity
// Project all body vertices on the line joining adjacent cars.
const body=[],axis=new T.Vector3(),pt=new T.Vector3()
ride.train[0].updateMatrixWorld(true)
ride.train[0].traverse(o=>{
 if(o.isMesh){
  const p=o.geometry.getAttribute('position')
  for(let i=0;i<p.count;i++)body.push(ride.train[0].worldToLocal(pt.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)).clone())
 }
})
assert.ok(body.length>200)
function overhang(a,b){
 axis.subVectors(b.position,a.position).normalize().applyQuaternion(a.quaternion.clone().invert())
 let m=0
 for(let j=0;j<body.length;j++)m=Math.max(m,body[j].dot(axis))
 return m
}
const last=ride.train.map(()=>new T.Quaternion())
for(let step=0;step<2100;step++){
 ride.update(1/60,1)
 for(const [i,car] of ride.train.entries()){
   if(step)roll=Math.max(roll,last[i].angleTo(car.quaternion))
   last[i].copy(car.quaternion)
   if(!i)continue
   const d=car.position.distanceTo(ride.train[i-1].position)
   min=Math.min(min,d);max=Math.max(max,d)
   const prev=ride.train[i-1]
   if(step%3===0)gap=Math.min(gap,d-overhang(car,prev)-overhang(prev,car))
 }
}
console.log('train spacing m',min,max,'turn per frame rad',roll)
console.log("projected carriage clearance",gap)
assert.ok(min>1.68&&max<1.82&&roll<.15&&gap>.03)
for(let x=-40;x< -32;x+=.17)for(let z=-2;z<11;z+=.19){
 const y=-7.91
 if(rock(x,z,y))assert.equal(reefClearance(x,z,y),0)
}
const w=read('world')
for(const check of ['cycles.vespa.exit=0','cycles.vespa.brake=false','if(extras.calling)return','shoreLife.dispose()','mirror.dispose()','canDive()'])assert.ok(w.includes(check),check)
assert.ok(w.split('extras.cancelCall()').length>=5)
assert.ok(w.includes('sea.active&&!sea.riding&&sea.depth>=.32&&!preview&&!wheel.active&&!theater.active&&!vertical.busy'))
assert.ok(read('playerWardrobe').includes("style.gender?'hero26-f':'hero26-m'"))
assert.ok(read('land').includes("'sway-'+amp.toFixed(3)+'-'+freq.toFixed(2)"))
assert.ok(read('footfall').includes('0x8fa8c2'))
assert.match(read('fauna'),/\.catch\(\(\)=>\{\}\)/)
console.log('V26 OK')
