import { CatmullRomCurve3, Vector3 as V } from 'three'
export const length = 3850,
  segments = 1100,
  step = length / segments
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const wrap = (s) => ((s % length) + length) % length
// x, elevation, z. The two visits to the origin have different heights.
const melati = [
  [-440, 12, 40],
  [-440, 12, -155],
  [-405, 16, -285],
  [-282, 21, -362],
  [-165, 17, -360],
  [-92, 2, -315],
  [-114, -9, -234],
  [-122, -9, -149],
  [0, 0, 0],
  [146, 8, 158],
  [255, 30, 279],
  [408, 35, 305],
  [500, 34, 202],
  [467, 25, 119],
  [333, 14, 106],
  [279, 8, 51],
  [325, 6, -18],
  [471, 2, -130],
  [503, 9, -225],
  [456, 22, -322],
  [356, 34, -347],
  [261, 30, -288],
  [155, 27, -166],
  [0, 26, 0],
  [-127, 19, 152],
  [-142, 12, 253],
  [-212, 8, 336],
  [-310, 15, 340],
  [-407, 11, 271],
  [-440, 12, 171],
]
// The shell guarantees a single track owner. Rebuild the frame table only when switching courses.
let active
export let nodes
export function selectCourse(course = melati) {
  if (active === course) return
  active = course
  const points = course.map((p) => new V(...p))
  const path = new CatmullRomCurve3(points, true)
  path.arcLengthDivisions = 6000
  const scale = length / path.getLength()
  points.forEach((v) => v.multiplyScalar(scale))
  path.updateArcLengths()
  nodes = Array.from({ length: segments }, (_, i) => {
    const p = path.getPointAt(i / segments),
      f = path.getTangentAt(i / segments)
    return { p, f }
  })
  for (let i = 0; i < segments; i++) {
    const n = nodes[i],
      a = nodes[(i + segments - 3) % segments].f,
      b = nodes[(i + 3) % segments].f
    n.k = (a.x * b.z - a.z * b.x) / (6 * step)
    n.r = new V(-n.f.z, 0, n.f.x).normalize().applyAxisAngle(n.f, clamp(n.k * 11, -0.14, 0.14))
    n.up = n.r.clone().cross(n.f).normalize()
    n.bridge = course === melati && n.p.y > 15 && Math.hypot(n.p.x, n.p.z) < 75
  }
}
selectCourse()
export const node = (s) => nodes[Math.floor(wrap(s) / step) % segments]
export function at(s, d = 0, y = 0, out = new V()) {
  const t = wrap(s) / step,
    i = Math.floor(t)
  const a = nodes[i % segments],
    b = nodes[(i + 1) % segments],
    u = t - i
  return out
    .copy(a.p)
    .lerp(b.p, u)
    .addScaledVector(a.r, d * (1 - u))
    .addScaledVector(b.r, d * u)
    .addScaledVector(a.up, y * (1 - u))
    .addScaledVector(b.up, y * u)
}
export const gap = (a, b) => wrap(a - b + length / 2) - length / 2
