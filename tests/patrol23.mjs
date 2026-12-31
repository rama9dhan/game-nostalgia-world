import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const fake=new Proxy({}, {get(){return ()=>fake}})
globalThis.document={createElement:()=>fake}
globalThis.self=globalThis
globalThis.ProgressEvent??=class{}
GLTFLoader.prototype.loadAsync=async function(path){
 const b=readFileSync('public'+path),end=b.readUInt32LE(12)+20
 const doc=JSON.parse(b.subarray(20,end))
 doc.images=[];doc.textures=[];doc.materials=doc.materials.map(()=>({}))
 doc.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(end+8).toString('base64')
 return this.parseAsync(JSON.stringify(doc),'')
}
const {loadCats}=await import('../src/cat-models.js')
const {companions}=await import('../src/companions.js')
const {streets}=await import('../src/motion.js')
const {rideBounds}=await import('../src/carnival.js')
const {fields}=await import('../src/island.js')
const street=streets()
for(const p of fields)street.block(...p)
rideBounds(street.block)
await loadCats()
const c=companions(new T.Group(),street,()=>{},()=>0)
c.restore(Object.fromEntries(c.all.map(o=>[o.id,{x:14.5,z:16.45,yaw:0}])))
const hero=new T.Group(),anchor=new T.Vector3()
let nearest=100,far=0
const frames=(n)=>{
 for(let i=0;i<n;i++){
  c.state(1/60);anchor.copy(hero.position);anchor.y+=.9
  c.update(i/60,hero,1/60,false,anchor)
  for(const [j,o] of c.all.entries()){
   if(o.active)continue
   assert.ok(street.free(o.x,o.z))
   for(let k=0;k<j;k++){
    const p=c.all[k];if(p.active)continue
    const d=Math.hypot(o.x-p.x,o.z-p.z)
    assert.ok(d>=2.5,o.id+' '+p.id+' '+d)
    nearest=Math.min(nearest,d)
   }
  }
 }
}
for(const o of c.all){
 hero.position.set(o.x,0,o.z-.41)
 c.petStray(o,hero.position.x,hero.position.z)
 frames(65)
 assert.ok(c.toggle(o,hero.position.x,hero.position.z,0))
 frames(65);assert.equal(o.rig.mode,'Carry')
 assert.ok(c.toggle(o,hero.position.x,hero.position.z,0))
 frames(85)
}
hero.position.set(.57,0,4.3)
frames(2400)
far=Math.hypot(hero.position.x-c.cat.x,hero.position.z-c.cat.z)
console.log({nearest,far,locations:c.strays.map(o=>[o.landmark,o.x.toFixed(1),o.z.toFixed(1)])})
assert.ok(far<2.6)
assert.equal(new Set(c.strays.map(o=>o.landmark)).size,6)
