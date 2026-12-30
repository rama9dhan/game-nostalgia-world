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
import { mini, games, bajajGame as stop, metroGame,clash,tokoSpots } from '../src/registry.js'
import { Scene } from 'three'
import assert from 'node:assert/strict'
const scene = new Scene(),
  s = streets()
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
for (const item of [stop, mini, metroGame, clash, ...tokoSpots]) assert(!s.free(item.x, item.z))
const {visits,activityBounds}=await import('../src/coast.js')
activityBounds(s)
const {coastline}=await import('../src/shore.js')
coastline(scene,scene,s)

for(const [x,z] of [[-24.25,1],[-24.7,9.5],[-24,13.5],[-23.4,23],[-24,28]])s.block(x,z,.46,.46)
const {rideBounds,stations}=await import('../src/carnival.js')
rideBounds(s.block)
const destinations = [...stations,...visits,mini, ...games, ...landmarks, stop, metroGame, clash, ...tokoSpots]
const paths = new Map()
assert(s.free(spawn.x, spawn.z))
for (const g of destinations) {
  const path = s.route(spawn.x, spawn.z, g)
  assert(path.length, g.id)
  paths.set(g, path.at(-1))
  if (!landmarks.includes(g)&&!g.kind) assert(canPlayAt(g, ...path.at(-1), s.free), g.id)
  console.log(g.routeId || g.id, path.length, path.at(-1))
}
assert.equal(s.free(0, -4), false)
assert.equal(s.free(-2, -1), true)
assert.equal(s.free(7, 5), true)
assert.equal(s.free(-21, 0), false) // beach extension
assert.equal(s.free(-27, 0), false)
assert.equal(s.free(-32,17.75),true)
assert.equal(s.free(-34,17.75),false)
assert.equal(s.free(1, 34), true) // south beach
assert.equal(s.free(1, 43), false)
assert.equal(s.free(3.14, 3), false)
for(const g of games.filter(g=>['air','gimbot'].includes(g.id)))assert(!s.free(g.x,g.z))
for (const g of destinations)
  for (const other of destinations) {
    const [x, z] = paths.get(g)
    const path = s.route(x, z, other)
    assert(path.length, g.id + ' to ' + other.id)
    assert(path.every(([a, b]) => s.free(a, b)))
  }
console.log('All ' + destinations.length ** 2 + ' pairs plus building, table, drain and bounds checks passed')
