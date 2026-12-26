import './stub.mjs'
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
import { mini, games, bajajGame as stop, tokoSpots } from '../src/registry.js'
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
assemble(scene, s, () => {}, models)
playthings(scene, s, () => {})
for (const item of [stop, mini, ...tokoSpots]) assert(!s.free(item.x, item.z))
const {visits}=await import('../src/coast.js')
s.block(0,8.13,1.85,.58)
for(const [x,z] of [[-24.25,1],[-22.15,8.7],[-24,13.5],[-23.4,23],[-24,28],[-22.7,11],[-23.57,26.2]])s.block(x,z,.46,.46)
const destinations = [...visits,mini, ...games, ...landmarks, stop, ...tokoSpots]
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
