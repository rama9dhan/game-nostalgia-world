import './stub.mjs'
import assert from 'node:assert/strict'
import { length, nodes, at, step, node } from '../src/pencil/track.js'
import { dt, gate, race, pilot, recover, tick, order } from '../src/pencil/race.js'
import { load, save, stock, parts, stats, MINI_SKINS } from '../src/pencil/setup.js'
import { buildCar } from '../src/pencil/car.js'
import { release } from '../src/pencil/art.js'
import { Box3, Vector3 } from 'three'
const init = (level) => race({ ...stock, mode:'campaign', campaignLevel:1+level*5 })
for (let i = 0; i < 3; i++) {
  const r = init(i),laps=[2,3,3][i]
  assert.equal(r.level,i)
  assert.equal(r.targetLaps,laps)
  assert.equal(r.cars.length,8)
  for (let j = 0; j < 60 * 340 && !r.cars.every((c) => c.finish); j++) tick(r)
  for (const c of r.cars) {
    assert.equal(c.gate, 35*laps)
    assert.equal(c.laps.length, laps)
    assert(c.laps.every((t) => t > 60 && t < 100))
    assert(Math.abs(c.laps.reduce((a, b) => a + b) - c.finish) < 0.01)
  }
  console.log(
    'AI-only level',
    i,
    order(r).map((c) => [c.i, ...c.laps.map((t) => t.toFixed(2))]),
  )
}
let r = init(0),
  c = r.cars[0]
r.cars.length=1 // Test steering without a side impact on the eight-car grid.
for (let j = 0; j < 170; j++) tick(r, { throttle: 1, boost: true })
assert.equal(c.s, -20)
for (let j = 0; j < 150; j++) tick(r, { throttle: 1, steer: 0.45 })
assert(c.v > 23 && c.d > 1)
tick(r, { throttle: 1, boost: true })
assert(c.boost > 1 && c.charge === 0)
for (let j = 0; j < 310; j++) tick(r, { brake: 1 })
assert(c.v < 0 && c.boost === 0)
console.log('Countdown lockout, acceleration, lateral travel, boost, braking and reverse passed')
function sample(d, v) {
  const r = init(0)
  r.time = 1
  const c = r.cars[0]
  Object.assign(c, { s: 100, d, v })
  tick(r, { throttle: 1 })
  return c.v
}
assert(sample(0, 30) > sample(10, 30))
assert(sample(10, 30) > sample(12, 30))
r = init(1)
c = r.cars[0]
r.time = 0
c.s = 115
c.v = 34
c.side = 10
c.d = 12.98
tick(r, { throttle: 1, steer: 1 })
assert(c.v < 28 && c.side < 0 && c.hit)
Object.assign(c, { s: 100, d: -3.5, hit: 0 })
Object.assign(r.cars[1], {s:101,d:-3.4,v:12})
tick(r, { throttle: 1 })
assert(c.hit && Math.abs(c.d - r.cars[1].d) >= 2.27)
console.log('Grass, gravel, barrier and car collision passed')
r = init(0)
c = r.cars[0]
r.cars.length=1
r.time = 20
c.s = length - 0.1
c.v = 26
tick(r, { throttle: 1 })
assert.equal(c.gate, 0)
c.gate = 34
c.s = length - 0.01
recover(c)
assert.equal(c.s, 34 * gate)
assert.equal(c.v, 0)
c.s = length + 0.05
c.v = -10
tick(r, { brake: 1 })
assert.equal(c.gate, 34)
c.v = 25
tick(r, { throttle: 1 })
assert.equal(c.gate, 35)
c.s = length - 0.1
tick(r, { throttle: 1 })
assert.equal(c.laps.length, 1)
recover(c)
assert.equal(c.gate, 35)
// The current Melati course is a continuous non-crossing loop.
assert(nodes.every(n=>!n.bridge))
for(let i=0;i<nodes.length;i++)for(let j=i+12;j<nodes.length&&j-i<nodes.length-11;j++){
  const a=nodes[i].p,b=nodes[j].p
  assert(Math.hypot(a.x-b.x,a.z-b.z)>26,'Separated track sections overlap')
}
assert(at(0).distanceTo(at(length)) < 0.0001)
let len = 0
nodes.forEach((n, i) => {
  len += n.p.distanceTo(nodes[(i + 1) % nodes.length].p)
  assert(n.up.y > 0.9)
  assert(at(i * step, 8).distanceTo(at((i + 1) * step, 8)) < 5)
})
assert(Math.abs(len - length) < 1)
console.log('Gate order, skip, reverse, reset, start line, seam and track separation passed', len)
for (const shell of [0, 1, 2]) {
  const setup={ ...stock,shell,equippedSkin:MINI_SKINS[shell].id }
  const car = buildCar(setup)
  assert.equal(car.wheels.length, 4)
  assert.equal(car.rollers.length, 4)
  car.shadow.visible = false
  car.shadow.removeFromParent()
  car.glow.removeFromParent() // A hidden boost trail is not part of the body.
  const bounds = new Box3().setFromObject(car.root)
  const size = bounds.getSize(new Vector3())
  assert(Math.abs(bounds.min.y) < 0.001 && size.z / size.x > 1.48 && size.z / size.x < 1.7)
  for(const wheel of car.wheels)assert(Math.abs(new Box3().setFromObject(wheel).min.y)<.001)
  car.root.add(car.glow,car.shadow)
  release(car.root)
  const rr = race({ ...setup, campaignLevel: 1 })
  for (let j = 0; j < 18000 && !rr.cars[0].finish; j++) tick(rr, pilot(rr, rr.cars[0], 2))
  assert(order(rr)[0].i === 0 && rr.cars[0].finish)
  console.log('Starter', shell, size.toArray(), rr.cars[0].finish.toFixed(2), 'wins Easy')
}
const values = new Map()
globalThis.localStorage = { getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v) }
let p = load()
for (const k in parts) {
  const next = { ...stock, [k]: 1 }
  if (['paint', 'decal', 'rim'].includes(k)) assert.deepEqual(stats(stock), stats(next))
  else assert.notDeepEqual(stats(stock), stats(next))
  p[k] = 1
}
p.level = 2
p.bests[2] = [218.85]
save(p)
assert.deepEqual(load(), p)
save({ ...p, level: -1, motor: 14, tire: '1', bests: [['x']] })
assert.equal(load().level, 0)
assert.equal(load().motor, 0)
assert.equal(load().tire, 0)
assert.deepEqual(load().bests[0], [])
values.set('gnw:mini4wd:2', '{')
assert.equal(load().shell, 0)
globalThis.localStorage = {
  getItem() {
    throw Error()
  },
  setItem() {
    throw Error()
  },
}
save(load())
console.log('All tuning categories, persistence, corrupt and blocked storage passed')
