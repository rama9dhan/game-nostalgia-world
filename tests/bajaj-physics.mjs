import assert from 'node:assert/strict'
import { course } from '../src/adventures/bajaj/course.js'
import { race, tick } from '../src/pencil/race.js'
import { nodes, selectCourse, at, length } from '../src/pencil/track.js'
import { stock } from '../src/pencil/setup.js'
const nostalgia = at(0)
selectCourse(course)
assert(nostalgia.distanceTo(at(0)) > 10)
let distance = 0
for (const [i, n] of nodes.entries()) {
  assert(Math.abs(n.k) < 0.04)
  assert(n.up.y > 0.94)
  distance += n.p.distanceTo(nodes[(i + 1) % nodes.length].p)
}
assert(Math.abs(distance - length) < 1)
console.log('Piala Jakarta', distance, 'm')
for (let level = 0; level < 3; level++) {
  const laps = [2,3,3][level]
  const r = race({ ...stock, mode:'campaign', campaignLevel:1+5*level })
  assert.equal(r.level,level)
  assert.equal(r.targetLaps,laps)
  for (let i = 0; i < 60 * 400 && !r.cars.every((c) => c.finish); i++) tick(r)
  for (const car of r.cars) {
    assert.equal(car.gate, 35*laps)
    assert.equal(car.laps.length, laps)
    assert.ok(car.finish>0)
  }
  console.log(
    'AI level',
    level,
    r.cars.map((c) => c.laps.map((t) => t.toFixed(2))),
  )
}
const collision=race(stock)
collision.time=1
collision.cars.length=2
const [a,b]=collision.cars
Object.assign(a,{s:100,d:.05,v:52})
Object.assign(b,{s:103.4,d:0,v:22})
tick(collision,{throttle:true})
assert(a.v<40 && b.v>25 && a.hit>0 && b.hit>0)
assert(Math.abs(a.d-b.d)>=2.27 && a.side*b.side<0)
Object.assign(a,{s:400,d:12.995,v:48,hit:0,side:11})
tick(collision,{steer:1})
assert(a.side<0 && a.v<46 && collision.events.some(e=>e.type==='wall'))
console.log('Vehicle and rail impacts OK')
selectCourse()
assert(at(0).distanceTo(nostalgia) < 0.00001)
console.log('Nostalgia track restored')
