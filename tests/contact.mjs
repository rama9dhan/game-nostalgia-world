import './stub.mjs'
import { Scene, Vector3 } from 'three'
import { streets, lane } from '../src/motion.js'
import { fields } from '../src/sawah.js'
import { garden } from '../src/land.js'
import { details } from '../src/details.js'
import { places } from '../src/places.js'
import { playthings } from '../src/playthings.js'
import { playerActor as actor } from '../src/player.js'
import {bicycle} from '../src/bicycle.js'
import {vespa} from '../src/vespa.js'

import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
globalThis.window=globalThis

GLTFLoader.prototype.loadAsync=async function(path){
 const b=await readFile(new URL('../public'+path,import.meta.url)),l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l));j.materials=j.materials.map(()=>({}));b.write(JSON.stringify(j).padEnd(l),20)
 const gltf=await this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 gltf.scene.traverse(o=>{if(o.isMesh)o.material.map=new T.Texture()})
 return gltf
}
const {playerActor,preloadPlayer}=await import('../src/player.js')
await preloadPlayer()

const scene = new Scene(),
  s = streets()
garden(scene, s.block, () => {}, [])
places(scene, s.block, () => {})
details(scene, s.block)
fields(scene, s.block, [])
const toys = playthings(scene, s, () => {}),
  hero=actor(scene,{})
toys.restore()
for (const o of toys.items) {
  const end = s.route(lane.x, lane.z, o).at(-1)
  assert(end, o.id)
  const [x, z] = end
  console.log(
    o.id,
    x,
    z,
    Math.hypot(x - o.x, z - o.z).toFixed(3),

  )
  assert(Math.hypot(x - o.x, z - o.z) < 2.14, o.id)
  if (o.kind !== 'prop') continue
  hero.root.position.set(x, 0, z)
  assert(toys.use(o, x, z, Math.PI))
  for (let i = 0; i < 90; i++) {
    hero.root.position.set(x, 0, z)
    hero.animate(i / 60, 1 / 60, 0, Math.PI, toys.pose(hero.root, i / 60, 1 / 60))
    toys.draw(i / 60, 1 / 60, hero.root)
  }
  const saved = toys.save()
  toys.restore(saved)
  assert.deepEqual(toys.save(), saved)
  if (o.active) assert(toys.use(o, x, z, Math.PI))
}
hero.root.position.set(0, 0, 0)
hero.root.rotation.y = 0
// Sweep both vehicle rigs through all steering and pedal phases, using
// the actual animated skeleton. Compare the targets in world space.
for(const vehicle of [bicycle,vespa]){
 const bike=vehicle(scene,()=>0,()=>true)
 bike.set(true);bike.speed=3;bike.powering=true
 let wrist=0,ankle=0,seat=0
 for(let i=0;i<361;i++){
  bike.steer=.35*Math.sin(i*.18)
  bike.bank=.17*Math.sin(i*.081)
  bike.crankAngle=i*Math.PI/45
  bike.place(0,0,i/95)
  hero.root.position.set(0,0,0)
  hero.animate(i/60,1/60,0,i/95,{cycle:bike})
  wrist=Math.max(wrist,...bike.errors.slice(2));ankle=Math.max(ankle,...bike.errors.slice(0,2))
  seat=Math.max(seat,bike.seatError)
 }
 console.log(bike.id,{wrist,ankle,seat})
 assert.ok(wrist<.01&&ankle<.01&&seat<.001)
}
