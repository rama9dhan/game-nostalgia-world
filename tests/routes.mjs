import './stub.mjs'
import { streets, spawn } from '../src/motion.js'
import { garden } from '../src/land.js'
import { details } from '../src/details.js'
import { places } from '../src/places.js'
import { games } from '../src/registry.js'
import { Scene } from 'three'
import assert from 'node:assert/strict'
const scene = new Scene(),
  s = streets()
garden(scene, s.block, () => {}, [])
places(scene, s.block, () => {})
details(scene, s.block)
for (const g of games) {
  const path = s.route(spawn.x, spawn.z, g)
  assert(path.length, g.id)
  console.log(g.id, path.length, path.at(-1))
}
assert.equal(s.free(0, -4), false)
assert.equal(s.free(-2, -1), false)
assert.equal(s.free(7, 5), true)
assert.equal(s.free(-21, 0), false)
assert.equal(s.free(1, 34), false)
assert.equal(s.free(3.14, 3), false)
for (const g of games)
  for (const other of games) {
    const [x, z] = s.route(spawn.x, spawn.z, g).at(-1)
    const path = s.route(x, z, other)
    assert(path.length, g.id + ' to ' + other.id)
    assert(path.every(([a, b]) => s.free(a, b)))
  }
console.log('All 576 pairs plus building, table, drain and bounds checks passed')
