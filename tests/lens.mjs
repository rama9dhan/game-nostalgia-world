import { PerspectiveCamera, Box3, Vector3, Group } from 'three'
import assert from 'node:assert/strict'
import { cameraRig } from '../src/camera.js'
import { labels } from '../src/labels.js'

global.document = {
  createElement: () => ({ firstChild: {}, lastElementChild: {}, style: { setProperty() {} } }),
}
global.innerWidth = 900
const hud = {
  append() {},
  querySelector() {
    return {}
  },
  classList: { add() {}, remove() {} },
  setPointerCapture() {},
}
const cam = new PerspectiveCamera(47, 1.6, 0.05, 160)
const boxes = [],
  hero = new Group(),
  opt = { camera: 'third', sensitivity: 0.5, lang: 'id' }
let saved = 0
const rig = cameraRig(cam, hud, opt, boxes, () => saved++)
const frame = (n = 1) => {
  for (let i = 0; i < n; i++) rig.update(0, 0, 1 / 60, hero)
}
rig.enable(true)
rig.align(Math.PI)
frame()
const third = cam.position.clone()
const range = {}
for (const k of ['close', 'wide', 'cinema', 'third']) {
  rig.command(k, Math.PI)
  frame(200)
  range[k] = cam.position.z
}
assert.equal(labels.follow[0], 'Close Follow')
assert.equal(saved, 4)
assert(range.close < range.third && range.third < range.cinema && range.cinema < range.wide)
const point = (id, x, y) => ({ target: hud, pointerId: id, clientX: x, clientY: y })
hud.onpointerdown(point(1, 20, 10))
hud.onpointermove(point(1, 130, 900))
frame(100)
assert(Math.abs(rig.az) > 0.1 && cam.position.y > 3)
hud.onpointerup(point(1))
rig.command('reset', Math.PI)
frame()
assert(third.distanceTo(cam.position) < 0.01)
hud.onpointerdown(point(1, 40, 30))
hud.onpointerdown(point(2, 80, 30))
hud.onpointermove(point(2, 115, 30))
frame(100)
assert(cam.position.z < third.z)
hud.onpointerup(point(2))
hud.onpointerup(point(1))
hud.onwheel({ target: hud, deltaY: 300, preventDefault() {} })
frame(100)
assert(cam.position.z > third.z * 0.8)
boxes.push(new Box3(new Vector3(-1, 0, 1.5), new Vector3(1, 3, 3)))
frame()
assert(cam.position.z < 1.5)
boxes.pop()
frame(80)
assert(cam.position.z > 3)
rig.command('cinema', Math.PI)
frame(200)
const original = cam.position.clone()
rig.command('clean')
assert(rig.clean && rig.stop() && !rig.clean)
rig.command('story')
frame(2)
assert(rig.filming && !hero.visible)
assert(rig.stop())
frame()
assert(hero.visible && original.distanceTo(cam.position) < 0.002)
rig.command('story')
frame(560)
assert(rig.night)
frame(230)
assert(!rig.filming && hero.visible && original.distanceTo(cam.position) < 0.002)
console.log(
  { range, saved },
  'Orbit, pitch, pinch, wheel, collision, reset, film, skip, night, restoration OK',
)
