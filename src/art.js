import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
let seed = 2005
export const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
export const pick = (a) => a[Math.floor(rnd() * a.length)]
export const V = T.Vector3,
  pi = Math.PI,
  wood = 0x956343,
  dark = 0x523b30,
  light = 0xc49664,
  white = 0xfff3dc,
  red = 0xbd3f32,
  yellow = 0xe5a742,
  blue = 0x366587,
  teal = 0x296960,
  ink = 0x302639
export const atlas = new T.Texture()
atlas.colorSpace = T.SRGBColorSpace
atlas.anisotropy = 4
export const foliage = new T.Texture(),
  hills = new T.Texture()
export async function loadArt() {
  await Promise.all(
    [
      [atlas, 'surfaces'],
      [foliage, 'leaf'],
      [hills, 'hills'],
    ].map(async ([tex, name]) => {
      if (tex.image) return
      const img = new Image()
      img.src = '/' + name + '.webp'
      await img.decode()
      tex.image = img
      tex.colorSpace = T.SRGBColorSpace
      tex.needsUpdate = true
    }),
  )
}
export const tile = (mesh, kind) => {
  mesh.userData.tile = kind
  return mesh
}
const geo = new Map(),
  base = new T.MeshLambertMaterial({ vertexColors: true, side: T.FrontSide })
// Keep the surface ID constant on each triangle and wrap inside its atlas cell.
const textured = new T.MeshLambertMaterial({ vertexColors: true, map: atlas })
textured.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'attribute float tileID; varying float surface;\n' +
    shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n surface=tileID;')
  shader.fragmentShader =
    'varying float surface;\n' +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
    if(surface>.5){
      vec2 uv = vMapUv;
      vec2 cell = vec2(mod(floor(surface+.5)-1.,2.),step(2.5,surface));
      vec2 p = cell*.5+.006+fract(uv)*.488;
      vec3 pigment=textureGrad(map,p,dFdx(uv)*.488,dFdy(uv)*.488).rgb;
      diffuseColor.rgb *= mix(vec3(1.),pigment * (surface<1.5?3.6:surface<2.5?2.3:surface<3.5?1.25:1.95),surface<2.5?.78:.94);
    }
  `,
    )
}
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
// Group the long strips of verges, bunds and fences spatially before merging.
// Three can then reject whole cells outside the camera frustum.
export function bakeCells(p) {
  const bins = new Map()
  for (const child of [...p.children]) {
    if (!child.userData.tint) continue
    const { x, z } = child.position
    const key = Math.floor(x / 10) + ',' + Math.floor(z / 10)
    if (!bins.has(key)) bins.set(key, group(p))
    bins.get(key).add(child)
  }
  for (const cell of bins.values()) bake(cell)
  if (p.children.some((o) => !o.isMesh && !Array.from(bins.values()).includes(o))) bake(p)
}
// Flatten static pieces once per independently moving or fading subtree.
export function bake(p, casts = true) {
  const pos = [],
    norm = [],
    rgb = [],
    uv = [],
    tiles = [],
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
      const val = 0.92 + T.MathUtils.clamp(v.y, -0.5, 0.5) * 0.25
      v.applyMatrix4(mat)
      pos.push(v.x, v.y, v.z)
      const kind = o.userData.tile || (col.getHex() === wood || col.getHex() === dark ? 1 : 0)
      tiles.push(kind)
      const n = a.normal,
        horizontal = Math.abs(n.getY(i)) > 0.6
      const u = Math.abs(n.getX(i)) > 0.65 ? v.z : v.x
      const size = kind === 1 ? 1.8 : kind === 2 ? 2.14 : 3
      uv.push(u / size, (horizontal ? -v.z : v.y) / size)
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(nm)
      norm.push(v.x, v.y, v.z)
      if(a.color)rgb.push(col.r*val*a.color.getX(i),col.g*val*a.color.getY(i),col.b*val*a.color.getZ(i))
      else rgb.push(col.r * val, col.g * val, col.b * val)
    }
    for (let i = 0; i < (index?.count ?? a.position.count); i++) idx.push(start + (index ? index.getX(i) : i))
    remove.push(o)
  })
  remove.forEach((o) => o.removeFromParent())
  const g = new T.BufferGeometry()
  for (const [k, data] of Object.entries({ position: pos, normal: norm, color: rgb }))
    g.setAttribute(k, new T.Float32BufferAttribute(data, 3))
  g.setIndex(idx)
  const useTexture = tiles.some(Boolean)
  if (useTexture) {
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('tileID', new T.Float32BufferAttribute(tiles, 1))
  }
  const m = new T.Mesh(g, useTexture ? textured : base)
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
    a.font = 'bold ' + H * 0.61 + 'px Georgia, serif'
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
