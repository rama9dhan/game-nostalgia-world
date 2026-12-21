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

// Procedural HD-2D Pixel-Art 2x2 Surface Atlas (crisp NearestFilter texels)
function buildPixelAtlas() {
  const cv = document.createElement('canvas')
  cv.width = 256
  cv.height = 256
  const c = cv.getContext('2d')
  if (c) {
    c.imageSmoothingEnabled = false
    const hash = (x, y, s) => {
      let n = Math.imul(x * 374761393 + y * 668265263 + s * 1442695041, 1274126177)
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296
    }
    const rgb = (r, g, b) =>
      `rgb(${Math.max(0, Math.min(255, Math.round(r)))},${Math.max(0, Math.min(255, Math.round(g)))},${Math.max(0, Math.min(255, Math.round(b)))})`
    const cell = (ox, oy, fn) => {
      // 32x32 crisp pixel art grid scaled 4x into each 128x128 quadrant
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          c.fillStyle = fn(x, y)
          c.fillRect(ox + x * 4, oy + y * 4, 4, 4)
        }
      }
    }
    // Cell 1 (bottom-left: ox=0, oy=128) — Weathered espresso wood planks (multiplier ~3.6)
    cell(0, 128, (x, y) => {
      const plank = Math.floor(y / 8)
      const seam = y % 8 === 0
      const joint = (x + plank * 11) % 16 === 0
      const grain = Math.sin(x * 0.45 + plank * 2.1) * 6 + (hash(x, y, 1) - 0.5) * 10
      const base = seam ? 42 : joint ? 48 : 74 + (plank % 2) * 8 + grain
      return rgb(base * 1.06, base * 0.94, base * 0.82)
    })
    // Cell 2 (bottom-right: ox=128, oy=128) — Terracotta clay roof tiles (multiplier ~2.3)
    cell(128, 128, (x, y) => {
      const row = Math.floor(y / 8)
      const ly = y % 8
      const lx = (x + (row % 2) * 4) % 8
      const edge = ly === 7 || lx === 0
      const ridge = ly === 1 || lx === 4
      const n = (hash(x, y, 2) - 0.5) * 14
      const base = edge ? 78 : ridge ? 136 : 112 + n
      return rgb(base * 1.08, base * 0.94, base * 0.84)
    })
    // Cell 3 (top-left: ox=0, oy=0) — Hand-dithered village plaster & warm stucco (multiplier ~1.25)
    cell(0, 0, (x, y) => {
      const dither = ((x + y) & 1) * 8 - 4
      const n = (hash(x, y, 3) - 0.5) * 20
      const brick = y % 8 === 0 && (x + (y >> 3) * 3) % 4 < 2 ? -14 : 0
      const base = 204 + dither + n + brick
      return rgb(base, base * 0.97, base * 0.92)
    })
    // Cell 4 (top-right: ox=128, oy=0) — Golden-earth pebbled village dirt & woven bamboo (multiplier ~1.95)
    cell(128, 0, (x, y) => {
      const r = hash(x, y, 4)
      const dither = ((x ^ y) & 1) * 7
      const pebble = r > 0.9 ? 28 : r < 0.12 ? -26 : 0
      const base = 132 + dither + pebble + (hash(x >> 1, y >> 1, 5) - 0.5) * 18
      return rgb(base * 1.05, base * 0.98, base * 0.86)
    })
  }
  return cv
}

// Procedural HD-2D Pixel-Art Foliage Cluster Texture
function buildPixelLeaf() {
  const cv = document.createElement('canvas')
  cv.width = 64
  cv.height = 64
  const c = cv.getContext('2d')
  if (c) {
    c.imageSmoothingEnabled = false
    c.clearRect(0, 0, 64, 64)
    const drawLeaf = (cx, cy, r, shade) => {
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          const d = x * x + y * y
          if (d <= r * r) {
            const hi = x + y < -r * 0.35
            const rim = d > (r - 1.1) * (r - 1.1)
            c.fillStyle = rim
              ? '#243a24'
              : hi
                ? '#d8f09c'
                : shade === 0
                  ? '#90c862'
                  : shade === 1
                    ? '#6ea84c'
                    : '#4f863b'
            c.fillRect((cx + x) * 2, (cy + y) * 2, 2, 2)
          }
        }
      }
    }
    const clusters = [
      [16, 16, 8, 2],
      [10, 12, 6, 1],
      [22, 13, 6, 1],
      [13, 22, 6, 2],
      [20, 21, 5, 1],
      [16, 9, 5, 0],
      [15, 15, 5, 0],
    ]
    for (const [x, y, r, s] of clusters) drawLeaf(x, y, r, s)
  }
  return cv
}

export const atlas = new T.CanvasTexture(buildPixelAtlas())
atlas.colorSpace = T.SRGBColorSpace
atlas.magFilter = T.NearestFilter
atlas.minFilter = T.NearestFilter
atlas.generateMipmaps = false
atlas.needsUpdate = true

export const foliage = new T.CanvasTexture(buildPixelLeaf())
foliage.colorSpace = T.SRGBColorSpace
foliage.magFilter = T.NearestFilter
foliage.minFilter = T.NearestFilter
foliage.generateMipmaps = false
foliage.needsUpdate = true

export const hills = new T.Texture()
export async function loadArt() {
  if (hills.image) return
  const img = new Image()
  img.src = '/hills.webp'
  await img.decode()
  hills.image = img
  hills.colorSpace = T.SRGBColorSpace
  hills.needsUpdate = true
}
export const tile = (mesh, kind) => {
  mesh.userData.tile = kind
  return mesh
}
const geo = new Map(),
  base = new T.MeshLambertMaterial({ vertexColors: true, side: T.FrontSide })
// Keep the surface ID constant on each triangle and wrap inside its pixel-art atlas cell.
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
      vec3 pigment=texture2D(map,p).rgb;
      diffuseColor.rgb *= mix(vec3(1.),pigment * (surface<1.5?3.6:surface<2.5?2.3:surface<3.5?1.25:1.95),surface<2.5?.84:.96);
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
// Reusable stylized Kampung construction helpers (all batch cleanly into bake()).
export function crate(p, x, y, z, col = blue, w = 0.44, h = 0.32, d = 0.36) {
  const g = group(p, x, y, z)
  box(g, col, 0, 0.03, 0, w, 0.05, d, 0.03)
  for (const s of [-1, 1]) {
    box(g, col, 0, h * 0.5, s * (d * 0.47), w, 0.05, 0.035)
    box(g, col, 0, h * 0.88, s * (d * 0.47), w, 0.055, 0.04)
    box(g, col, s * (w * 0.47), h * 0.5, 0, 0.035, 0.05, d)
    box(g, col, s * (w * 0.47), h * 0.88, 0, 0.04, 0.055, d)
    for (const k of [-1, 1]) box(g, dark, s * (w * 0.46), h * 0.5, k * (d * 0.46), 0.048, h, 0.048)
  }
  return g
}
export function bucket(p, x, y, z, col = teal, s = 1) {
  const g = group(p, x, y, z)
  cyl(g, col, 0, 0.17 * s, 0, 0.25 * s, 0.34 * s, 1.24, 10)
  hoop(g, white, 0, 0.34 * s, 0, 0.155 * s, 0.016 * s)
  cyl(g, dark, 0, 0.32 * s, 0, 0.27 * s, 0.014 * s, 1, 10)
  return g
}
export function stool(p, x, y, z, col = red) {
  const g = group(p, x, y, z)
  box(g, col, 0, 0.42, 0, 0.34, 0.055, 0.34, 0.14)
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      pole(g, col, [i * 0.12, 0.4, j * 0.12], [i * 0.155, 0, j * 0.155], 0.038, 0.82, 6)
  for (const s of [-1, 1]) {
    pole(g, col, [-0.14, 0.14, s * 0.14], [0.14, 0.14, s * 0.14], 0.022, 1, 5)
    pole(g, col, [s * 0.14, 0.14, -0.14], [s * 0.14, 0.14, 0.14], 0.022, 1, 5)
  }
  return g
}
export function jar(p, x, y, z, col = yellow, lid = red, h = 0.28, w = 0.16) {
  cyl(p, col, x, y + h * 0.5, z, w, h, 0.94, 9)
  cyl(p, white, x, y + h * 0.52, z, w * 1.02, h * 0.34, 0.96, 9)
  cyl(p, lid, x, y + h + 0.024, z, w * 0.86, 0.048, 1, 9)
}
export function bottle(p, x, y, z, col = teal, h = 0.27) {
  cyl(p, col, x, y + h * 0.36, z, 0.072, h * 0.72, 0.95, 8)
  cyl(p, col, x, y + h * 0.82, z, 0.042, h * 0.24, 0.62, 8)
  cyl(p, white, x, y + h * 0.96, z, 0.03, 0.028, 1, 8)
}
// Group the long strips of verges, bunds and fences spatially before merging.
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
      // Gentle ground-contact ambient occlusion on static architecture/props
      const ao = casts && v.y >= -0.05 && v.y < 0.34 ? 0.87 + 0.13 * (Math.max(0, v.y) / 0.34) : 1
      const shade = val * ao
      const kind = o.userData.tile || (col.getHex() === wood || col.getHex() === dark ? 1 : 0)
      tiles.push(kind)
      const n = a.normal,
        horizontal = Math.abs(n.getY(i)) > 0.6
      const u = Math.abs(n.getX(i)) > 0.65 ? v.z : v.x
      const size = kind === 1 ? 1.8 : kind === 2 ? 2.14 : 3
      uv.push(u / size, (horizontal ? -v.z : v.y) / size)
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(nm)
      norm.push(v.x, v.y, v.z)
      if (a.color)
        rgb.push(col.r * shade * a.color.getX(i), col.g * shade * a.color.getY(i), col.b * shade * a.color.getZ(i))
      else rgb.push(col.r * shade, col.g * shade, col.b * shade)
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
  g.addColorStop(0, '#361a0ecc')
  g.addColorStop(0.58, '#361a0e68')
  g.addColorStop(1, '#361a0e00')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
const blob = new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, opacity: 0.68 })
export function shadow(p, x, z, w, d = w, y = 0.018) {
  const o = new T.Mesh(new T.PlaneGeometry(w, d), blob)
  o.rotation.x = -pi / 2
  o.position.set(x, y, z)
  p.add(o)
  return o
}
export function sign(p, text, x, y, z, w, h, bg = teal, fg = white) {
  const tx = paint(256, Math.max(32, Math.round((256 * h) / w)), (a, W, H) => {
    a.imageSmoothingEnabled = false
    a.fillStyle = '#' + bg.toString(16).padStart(6, '0')
    a.fillRect(0, 0, W, H)
    // Subtle aged pixel-art border & warm sun-fade top highlight
    a.fillStyle = 'rgba(255,244,214,0.16)'
    a.fillRect(0, 0, W, Math.max(4, Math.round(H * 0.14)))
    a.fillStyle = 'rgba(26,14,10,0.22)'
    a.fillRect(0, H - Math.max(4, Math.round(H * 0.14)), W, Math.max(4, Math.round(H * 0.14)))
    a.strokeStyle = a.fillStyle = '#' + fg.toString(16).padStart(6, '0')
    a.lineWidth = 3
    a.strokeRect(5, 5, W - 10, H - 10)
    a.font = 'bold ' + Math.round(H * 0.56) + 'px Georgia, serif'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillStyle = 'rgba(24,14,10,0.45)'
    a.fillText(text, W / 2 + 2, H * 0.56 + 2, W - 20)
    a.fillStyle = '#' + fg.toString(16).padStart(6, '0')
    a.fillText(text, W / 2, H * 0.54, W - 20)
  })
  tx.magFilter = T.NearestFilter
  tx.minFilter = T.NearestFilter
  tx.generateMipmaps = false
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx }))
  o.position.set(x, y, z)
  p.add(o)
  box(p, dark, x, y, z - 0.065, w + 0.09, h + 0.09, 0.12, 0.035)
  if (w > 0.9) {
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        ball(p, ink, x + sx * (w * 0.47), y + sy * (h * 0.42), z + 0.005, 0.026)
  }
  return o
}
