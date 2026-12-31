import assert from 'node:assert/strict'
import * as T from 'three'
const fake=new Proxy({}, {get(t,k){if(k==='body')return fake;if(k==='createElement')return ()=>({children:[{},{},{}],lastChild:{},getContext:()=>fake,append(){},addEventListener(){},remove(){},setAttribute(){}});return ()=>fake}})
globalThis.document=fake;globalThis.addEventListener=()=>{}
const {bake}=await import('../src/art.js')
const {carnival,stations}=await import('../src/carnival.js')
const {arcadeBooth}=await import('../src/arcade-row.js')
const {cinema}=await import('../src/cinema.js')
for(const area of ['booth','rides','theater']){
 const parent=new T.Group()
 if(area==='booth'){for(let i=0;i<3;i++)arcadeBooth(parent,[],[],i,12,[2.25,2.52,2.826][i]);bake(parent)}
 if(area==='rides'){
  const footprints=[]
  const ride=carnival(parent,(...p)=>footprints.push(p),()=>{},()=>{})
  const [x,z,w,d]=footprints[1]
  assert.equal(x,22.34);assert.equal(z,22.71)
  assert.ok(x+w/2<footprints[0][0]-footprints[0][2]/2)
  assert.ok(stations[1].z>z+d/2+.32)
  const chair=ride.board('balloons'),pos=new T.Vector3()
  for(let j=0;j<300;j++){
    ride.update(.05,.9);chair.getWorldPosition(pos)
    assert.ok(Math.abs(Math.hypot(pos.x-x,pos.z-z)-2.08)<.00001)
  }
  const cup=ride.board('cups')
  assert.equal(cup.parent.position.y,0)
 }
 if(area==='theater'){
  const c=cinema(parent,{block(){},fuel(){}},document.createElement(),()=>{},()=>{})
  const cam=new T.PerspectiveCamera(51,.47,.01,100)
  const fill=parent.getObjectByProperty('type','PointLight')
  c.tick(cam,.1,.1,0,true,false)
  assert.ok(!fill.visible&&fill.intensity===0)
  c.tick(cam,.1,.2,1,true,false)
  assert.ok(fill.visible&&Math.abs(fill.intensity-14.6)<.0001)
  assert.equal(cam.fov,51)
  c.hide();assert.ok(!c.active)
 }
 parent.traverse(o=>{const a=o.geometry?.attributes?.position
 if(a&&a.array.some(n=>!Number.isFinite(n)))throw Error('Invalid geometry in '+area)
 })
 console.log(area)
}