import './stub.mjs'
import { Scene, Vector3 } from 'three'
import { streets, lane } from '../src/motion.js'
import { fields } from '../src/sawah.js'
import { garden } from '../src/land.js'
import { details } from '../src/details.js'
import { places } from '../src/places.js'
import { playthings } from '../src/playthings.js'
import { playerActor as actor } from '../src/player.js'
import { companions } from '../src/companions.js'
import assert from 'node:assert/strict'
const scene = new Scene(),
  s = streets()
garden(scene, s.block, () => {}, [])
places(scene, s.block, () => {})
details(scene, s.block)
fields(scene, s.block, [])
const toys = playthings(scene, s, () => {}),
  hero = actor(scene),
  gear = companions(scene, s)
gear.restore()
toys.restore()
for (const o of [...toys.items, ...gear.items]) {
  const end = s.route(lane.x, lane.z, o).at(-1)
  assert(end, o.id)
  const [x, z] = end
  console.log(
    o.id,
    x,
    z,
    Math.hypot(x - o.x, z - o.z).toFixed(3),
    o === gear.bike ? gear.clearance(x, z, Math.PI) : '',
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
gear.bike.active = true
let wrist = 0,
  ankle = 0
for (let i = 0; i < 300; i++) {
  gear.update(i / 60, hero.root, 0.034, false)
  hero.animate(i / 60, 1 / 60, 2, 0, gear.state())
  hero.root.updateMatrixWorld(true)
  if (i < 120) continue
  for (const j of hero.joints) {
    const u = gear.state().crank + (j.s < 0 ? Math.PI : 0)
    const palm = j.hand.localToWorld(new Vector3(-j.s * 0.038, -0.059, 0))
    const sole = j.ankle.localToWorld(new Vector3(0, -0.077, 0.064))
    wrist = Math.max(wrist, palm.distanceTo(new Vector3(j.s * 0.171, 1.077, 0.334)))
    ankle = Math.max(
      ankle,
      sole.distanceTo(new Vector3(j.s * 0.139, 0.357 + 0.125 * Math.cos(u), 0.035 + 0.125 * Math.sin(u))),
    )
  }
}
console.log('Max anchor distances, metres', { wrist, ankle })
assert(wrist < 0.01 && ankle < 0.01)
