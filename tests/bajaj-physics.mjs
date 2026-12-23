import assert from 'node:assert/strict'
import { course } from '../src/adventures/bajaj/course.js'
import { race, tick } from '../src/pencil/race.js'
import { nodes, selectCourse, at, length } from '../src/pencil/track.js'
import { stock } from '../src/pencil/setup.js'
const melati = at(0)
selectCourse(course)
assert(melati.distanceTo(at(0)) > 10)
let distance = 0
for (const [i, n] of nodes.entries()) {
  assert(Math.abs(n.k) < 0.04)
  assert(n.up.y > 0.94)
  distance += n.p.distanceTo(nodes[(i + 1) % nodes.length].p)
}
assert(Math.abs(distance - length) < 1)
console.log('Piala Jakarta', distance, 'm')
for (let level = 0; level < 3; level++) {
  const r = race({ ...stock, level })
  for (let i = 0; i < 60 * 400 && !r.cars.every((c) => c.finish); i++) tick(r)
  for (const car of r.cars) {
    assert.equal(car.gate, 105)
    assert.equal(car.laps.length, 3)
  }
  console.log(
    'AI level',
    level,
    r.cars.map((c) => c.laps.map((t) => t.toFixed(2))),
  )
}
selectCourse()
assert(at(0).distanceTo(melati) < 0.00001)
console.log('Melati track restored')
