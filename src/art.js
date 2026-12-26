import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { loadSprites } from './hd2d-sprite.js'
import { SOLO } from './labels.js'
import { loadPixelProps } from './pixel-world.js'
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
atlas.anisotropy = 8
export const foliage = new T.Texture(),
  hills = new T.Texture(),
  hillsDay = new T.Texture()

export async function loadArt() {
  const loadTex = async ([tex, name]) => {
    if (tex.image) return
    const img = new Image()
    img.src = '/' + name + '.webp'
    await img.decode()
    tex.image = img
    tex.colorSpace = T.SRGBColorSpace
    tex.magFilter = T.LinearFilter
    tex.minFilter = name === 'surfaces' ? T.LinearMipmapLinearFilter : T.LinearFilter
    tex.generateMipmaps = name === 'surfaces'
    if (name === 'hills' || name === 'hills-day') {
      tex.wrapS = T.RepeatWrapping
      tex.wrapT = T.ClampToEdgeWrapping
    }
    tex.needsUpdate = true
  }
  const bg = Promise.all([[foliage, 'leaf'], [hills, 'hills'], [hillsDay, 'hills-day']].map(loadTex))
  const cats = SOLO ? null : loadPixelProps()
  await Promise.all([
    loadTex([atlas, 'surfaces']),
    loadSprites(),
    bg, cats,
  ])
}
export const tile = (mesh, kind) => {
  mesh.userData.tile = kind
  return mesh
}
const geo = new Map(),
  base = new T.MeshStandardMaterial({ vertexColors: true, side: T.FrontSide, roughness: 0.84, metalness: 0.04 })
// Keep the surface ID constant on each triangle and wrap smoothly inside its atlas cell.
const textured = new T.MeshStandardMaterial({ vertexColors: true, map: atlas, roughness: 0.88, metalness: 0.03 })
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
      diffuseColor.rgb *= mix(vec3(1.),pigment * (surface<1.5?1.85:surface<2.5?1.95:surface<3.5?1.55:1.48),0.88);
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
  const tx = paint(512, Math.max(64, Math.round((512 * h) / w)), (a, W, H) => {
    a.fillStyle = '#' + bg.toString(16).padStart(6, '0')
    a.fillRect(0, 0, W, H)
    const grad = a.createLinearGradient?.(0, 0, 0, H)
    if (grad?.addColorStop) {
      grad.addColorStop(0, 'rgba(255,248,225,0.14)')
      grad.addColorStop(0.65, 'rgba(0,0,0,0)')
      grad.addColorStop(1, 'rgba(30,15,8,0.18)')
      a.fillStyle = grad
      a.fillRect(0, 0, W, H)
    }
    a.strokeStyle = a.fillStyle = '#' + fg.toString(16).padStart(6, '0')
    a.lineWidth = 5
    a.beginPath?.()
    if (a.roundRect) {
      a.roundRect(8, 8, W - 16, H - 16, Math.min(20, H * 0.22))
      a.stroke()
    } else {
      a.strokeRect(8, 8, W - 16, H - 16)
    }
    a.globalAlpha = 0.32
    a.lineWidth = 2
    a.beginPath?.()
    if (a.roundRect) {
      a.roundRect(15, 15, W - 30, H - 30, Math.min(14, H * 0.16))
      a.stroke()
    } else {
      a.strokeRect(14, 14, W - 28, H - 28)
    }
    a.globalAlpha = 1
    a.font = '800 ' + Math.round(H * 0.50) + 'px Nunito, "Segoe UI", system-ui, -apple-system, sans-serif'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillStyle = 'rgba(24,14,10,0.34)'
    a.fillText(text, W / 2 + 2, H * 0.56 + 2, W - 40)
    a.fillStyle = '#' + fg.toString(16).padStart(6, '0')
    a.fillText(text, W / 2, H * 0.54, W - 40)
  })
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

// Batch only static, baked art. Separate spatial cells retain useful frustum
// culling. Character shadows and moving items live outside these groups.
export function batchScenery(parent) {
  parent.updateWorldMatrix(true,true)
  const blobs=[], bins=new Map()
  const inverse=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
    if(!o.isMesh || o.isInstancedMesh) return
    if(o.material===blob) blobs.push(o)
    if(o.material!==base || !o.castShadow || !o.geometry.index) return
    o.geometry.computeBoundingSphere()
    const center=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)
    const key=Math.floor((center.x+7)/14)+','+Math.floor((center.z+7)/14)
    if(!bins.has(key)) bins.set(key,[])
    bins.get(key).push(o)
  })
  for(const list of bins.values()){
    if(list.length<2) continue
    const geometries=list.map(o=>o.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
    const combined=mergeGeometries(geometries)
    const batch=new T.Mesh(combined,base)
    batch.castShadow=batch.receiveShadow=true
    parent.add(batch)
    for(const o of list) { o.removeFromParent(); o.geometry.dispose() }
  }
  if(blobs.length){
    const batch=new T.InstancedMesh(new T.PlaneGeometry(),blob,blobs.length)
    blobs.forEach((o,i)=>{
      const {width,height}=o.geometry.parameters
      batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld).scale(new V(width,height,1)))
      o.removeFromParent()
      o.geometry.dispose()
    })
    parent.add(batch)
  }
}
