import './stub.mjs'
import { coastPaths } from '../src/evacuation.js'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { assemble } from '../src/diorama.js'
import { playthings } from '../src/playthings.js'
import { canPlayAt } from '../src/spots.js'
import { streets, lane as spawn } from '../src/motion.js'
import { fields, landmarks } from '../src/sawah.js'
import { garden } from '../src/land.js'
import { details } from '../src/details.js'
import { places } from '../src/places.js'
import { mini, games, bajajGame as stop, metroGame,clash,tokoSpots } from '../src/registry.js'
import { Scene } from 'three'
import assert from 'node:assert/strict'
const scene = new Scene(),
  s = streets()
const footprints=[]
const original=s.block
s.block=(x,z,w,d)=>{
 const source=new Error().stack.split('\n')[2].split('/').pop().split(':').slice(0,2).join(':')
 footprints.push({source,x,z,w,d})
 original(x,z,w,d)
}
garden(scene, s.block, () => {}, [])
places(scene, s.block, () => {})
details(scene, s.block)
fields(scene, s.block, [])
// Reconstruct the collision boxes from the same decoded meshes used in WebGL.
// Only strip texture references from the test copy because Node lacks ImageBitmap.
const dir = new URL('../public/models/', import.meta.url)
const models = new Map()
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
for (const { file } of JSON.parse(await readFile(new URL('manifest.json', dir)))) {
  const bytes = await readFile(new URL(file, dir))
  const len = bytes.readUInt32LE(12)
  const json = JSON.parse(bytes.subarray(20, 20 + len))
  json.materials = json.materials.map(() => ({}))
  bytes.write(JSON.stringify(json).padEnd(len), 20)
  const parsed = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
  models.set(parseInt(file, 10), parsed.scene)
}
assert.equal(models.size, 12)
const ground=assemble(scene, s, () => {}, models)
const props=playthings(scene, s, () => {})
assert(!props.items.some(o=>o.id==='shutter'||o.type==='gate'))
for (const item of [stop, mini, metroGame, clash, ...tokoSpots]) assert(!s.free(item.x, item.z))
const {visits,activityBounds}=await import('../src/coast.js')
activityBounds(s)
const {coastline}=await import('../src/shore.js')
coastline(scene,scene,s)

for(const [x,z] of [[-24.25,1],[-24.7,9.5],[-24,13.5],[-23.4,23],[-24,28]])s.block(x,z,.46,.46)
const destinations = [...visits,mini, ...games, ...landmarks, stop, metroGame, clash, ...tokoSpots]
const conflicts=[]
for(const [i,a] of footprints.entries()){
 if(a.x< -26||a.x>37||a.z< -6||a.z>33)continue
 for(const b of footprints.slice(i+1)){
  const dx=(a.w+b.w)*.5-Math.abs(a.x-b.x)
  const dz=(a.d+b.d)*.5-Math.abs(a.z-b.z)
  if(dx>.008&&dz>.008)conflicts.push([a.source,a.x,a.z,b.source,b.x,b.z])
 }
}
console.log('Objects checked:',footprints.length,'overlap:',conflicts.length)
for(const a of conflicts)console.log(a.join(' '))
assert.equal(conflicts.length,0)

for(const [x,z] of [[0,-.85],[0,-1.16],[0,-2.38],[25,7.3],[35,7.28],[-29,17.75]]){
 const y=ground.floorY(x,z)
 console.log('Surface',x,z,y)
 assert(y>.035&&y<.8)
}
for(let z=-16;z<43;z+=.13){assert(!s.free(-33.71,z));assert(!s.free(45.4,z))}
for(let x=-34;x<46;x+=.13){assert(!s.free(x,42));assert(!s.free(x,-15))}
for(const [x,z] of [[-26,4.75],[42.3,17.75],[-7,-12],[6.6,38]]){
 assert(s.free(x,z))
 assert(s.route(0,1.6,{parking:true,x,z}).length>0)
}
console.log('Coast and entrances OK')

const exits=coastPaths(s),timings=[]
while(!exits.ready){
 const t=performance.now()
 exits.step()
 timings.push(performance.now()-t)
}
timings.sort((a,b)=>a-b)
const spawns=[[1.45,1.9],[-6.5,4.6],[10.5,4.4],[-17.5,4.6],[-5,17.6],[-17.2,17.6],[-4.5,30.4],[10.1,2],[-7.24,5.33],[-1.95,2.67]]
for(const [x,z] of spawns){
 const steps=exits.path(x,z)
 assert(steps.length>0,'Missing evacuation route from '+[x,z])
 assert.equal(steps.at(-1)[0],-22.5)
 for(const step of steps)assert(s.free(...step))
}
assert.deepEqual(exits.path(0,NaN),[])
console.log('Evacuation routes:',spawns.length,'slices:',timings.length,'p95 ms:',timings[Math.floor(.95*timings.length)].toFixed(2))
