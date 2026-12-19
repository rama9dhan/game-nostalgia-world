import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
let seed = 2005
export const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
export const pick = (a) => a[Math.floor(rnd() * a.length)]
export const V = T.Vector3,
  pi = Math.PI,
  wood = 0x995133,
  dark = 0x653a2c,
  light = 0xf2be70,
  white = 0xfff3dc,
  red = 0xe63b2b,
  yellow = 0xffbc26,
  blue = 0x268bbc,
  teal = 0x208779,
  ink = 0x302639
const geo = new Map(),
  base = new T.MeshLambertMaterial({ vertexColors: true, side: T.FrontSide })
export function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  p?.add(g)
  return g
}
function shape(p, c, x, y, z, w, h, d, key, make) {
  if (!geo.has(key)) geo.set(key, make())
  const o = new T.Mesh(geo.get(key), base)
  o.position.set(x, y, z)
  o.scale.set(w, h, d)
  o.userData.tint = new T.Color(c)
  p.add(o)
  return o
}
export const box = (p, c, x, y, z, w, h, d, r = 0) =>
  shape(p, c, x, y, z, w, h, d, 'b' + r, () =>
    r ? new RoundedBoxGeometry(1, 1, 1, 1, r) : new T.BoxGeometry(),
  )
export const ball = (p, c, x, y, z, w, h = w, d = w, n = 10) =>
  shape(p, c, x, y, z, w, h, d, n, () => new T.SphereGeometry(0.5, n, Math.ceil(n * 0.65)))
export const cyl = (p, c, x, y, z, w, h, t = 1, n = 12) =>
  shape(p, c, x, y, z, w, h, w, 'c' + n + '/' + t, () => new T.CylinderGeometry(t / 2, 0.5, 1, n))
export function pole(p, c, a, b, r, t = 1, n = 7) {
  const u = new V(...a),
    v = new V(...b),
    m = u.clone().lerp(v, 0.5)
  const o = cyl(p, c, m.x, m.y, m.z, r, u.distanceTo(v), t, n)
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.sub(u).normalize())
  return o
}
export function hoop(p, c, x, y, z, r, t = 0.02, vertical = false) {
  const o = shape(p, c, x, y, z, r, r, r, 't' + t / r, () => new T.TorusGeometry(1, t / r, 5, 28))
  if (!vertical) o.rotation.x = pi / 2
  return o
}
// Flatten static pieces once per independently moving or fading subtree.
export function bake(p, casts = true) {
  const pos = [],
    norm = [],
    rgb = [],
    idx = [],
    remove = []
  const mat = new T.Matrix4(),
    nm = new T.Matrix3(),
    v = new V()
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert()
  p.traverse((o) => {
    const col = o.userData.tint
    if (!col) return
    const { attributes: a, index } = o.geometry,
      start = pos.length / 3
    mat.multiplyMatrices(inv, o.matrixWorld)
    nm.getNormalMatrix(mat)
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i)
      const val = 0.95 + v.y * 0.18
      v.applyMatrix4(mat)
      pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(nm)
      norm.push(v.x, v.y, v.z)
      rgb.push(col.r * val, col.g * val, col.b * val)
    }
    for (let i = 0; i < (index?.count ?? a.position.count); i++)
      idx.push(start + (index ? index.getX(i) : i))
    remove.push(o)
  })
  remove.forEach((o) => o.removeFromParent())
  const g = new T.BufferGeometry()
  for (const [k, data] of Object.entries({ position: pos, normal: norm, color: rgb }))
    g.setAttribute(k, new T.Float32BufferAttribute(data, 3))
  g.setIndex(idx)
  const m = new T.Mesh(g, base)
  m.castShadow = casts
  m.receiveShadow = true
  p.add(m)
  return m
}
export function paint(w, h, draw) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
const soft = paint(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#402011aa')
  g.addColorStop(0.6, '#40201164')
  g.addColorStop(1, '#40201100')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
const blob = new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, opacity: 0.65 })
export function shadow(p, x, z, w, d = w, y = 0.018) {
  const o = new T.Mesh(new T.PlaneGeometry(w, d), blob)
  o.rotation.x = -pi / 2
  o.position.set(x, y, z)
  p.add(o)
  return o
}
export function sign(p, text, x, y, z, w, h, bg = teal, fg = white) {
  const tx = paint(512, Math.round((512 * h) / w), (a, W, H) => {
    a.fillStyle = '#' + bg.toString(16).padStart(6, '0')
    a.fillRect(0, 0, W, H)
    a.strokeStyle = a.fillStyle = '#' + fg.toString(16).padStart(6, '0')
    a.lineWidth = 4
    a.strokeRect(8, 8, W - 16, H - 16)
    a.font = '900 ' + H * 0.65 + 'px Nunito'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillText(text, W / 2, H * 0.55, W - 38)
  })
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx }))
  o.position.set(x, y, z)
  p.add(o)
  box(p, dark, x, y, z - 0.065, w + 0.08, h + 0.08, 0.12, 0.035)
  return o
}
