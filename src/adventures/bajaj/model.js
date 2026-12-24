import { complexions } from '../../wardrobe.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { sign, stool, box, group, bake } from '../../art.js'

export const stop = { id: 'bajaj', title: ['Balap Bajaj Jakarta', 'Jakarta Bajaj Racing'], x: -10.2, z: 26.1 }
export const paints = {
  'classic-orange': ['Oranye Klasik', 'Classic Orange', '#f66515', '#292628', '#ffdc8c'],
  'merah-merdeka': ['Merah Merdeka', 'Freedom Red', '#d52e30', '#fff0cb', '#ffe697'],
  'hijau-betawi': ['Hijau Betawi', 'Betawi Green', '#139478', '#fff2cf', '#ffbc55'],
  'biru-langit': ['Biru Langit', 'Sky Blue', '#399cdb', '#ffedc7', '#ffffed'],
  'kuning-retro': ['Kuning Retro', 'Retro Yellow', '#e9a525', '#65372a', '#fff4ba'],
  'batik-nusantara': ['Batik Nusantara', 'Island Batik', '#983620', '#322239', '#ffce6a'],
  'pasar-malam': ['Pasar Malam', 'Night Market', '#6a3c99', '#272037', '#ffb946'],
}
export const key = 'gnw:adventure:bajaj:1'
export function validate(raw) {
  const id = Object.hasOwn(paints, raw?.id) && typeof raw.id === 'string' ? raw.id : 'classic-orange'
  const colors = paints[id]
    .slice(2)
    .map((c, i) =>
      typeof raw?.colors?.[i] === 'string' && /^#[0-9a-f]{6}$/i.test(raw.colors[i]) ? raw.colors[i] : c,
    )
  return { id, colors }
}
export function saved() {
  try {
    return validate(JSON.parse(localStorage.getItem(key)))
  } catch {
    return validate()
  }
}

let bajajShadowTex
function getBajajShadowTex() {
  if (bajajShadowTex) return bajajShadowTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 12, 64, 64, 62)
  grad.addColorStop(0, 'rgba(18, 12, 10, 0.72)')
  grad.addColorStop(0.58, 'rgba(18, 12, 10, 0.34)')
  grad.addColorStop(1, 'rgba(18, 12, 10, 0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  bajajShadowTex = new T.CanvasTexture(c)
  return bajajShadowTex
}

// Forward is local -Z. All movable parts have their pivot at the mechanical joint.
export function vehicle(avatar) {
  const root = new T.Group(),
    chassis = group(root),
    body = group(chassis),
    fork = group(chassis, 0, 0.26, -0.91),
    bar = group(chassis, 0, 1.081, -0.665),
    door = group(chassis, -0.63, 0.64, 0.48),
    seat = group(chassis, 0, 0.39, -0.27)

  const material = (color, name, opts = {}) =>
    Object.assign(
      new T.MeshStandardMaterial({
        color,
        roughness: opts.roughness ?? 0.62,
        metalness: opts.metalness ?? 0.08,
        envMapIntensity: opts.envMapIntensity ?? 0.9,
      }),
      { name },
    )
  // Glossy clearcoat automotive paint on the Bajaj body
  const paint = Object.assign(
    new T.MeshPhysicalMaterial({
      color: 0xff6611,
      roughness: 0.22,
      metalness: 0.2,
      clearcoat: 0.88,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.35,
    }),
    { name: 'body' },
  )
  const cloth = material(0x232224, 'canvas', { roughness: 0.88, metalness: 0.02 }),
    trim = material(0xffda91, 'trim', { roughness: 0.32, metalness: 0.35, envMapIntensity: 1.15 }),
    rubber = material(0x221f24, 'rubber', { roughness: 0.82, metalness: 0.04 }),
    metal = material(0xc6d0cb, 'steel', { roughness: 0.22, metalness: 0.82, envMapIntensity: 1.4 }),
    lamp = material(0xffebac, 'lamp', { roughness: 0.18, metalness: 0.1 }),
    tail = material(0xd62e23, 'brake', { roughness: 0.2, metalness: 0.1 }),
    leather = material(0x613829, 'leather', { roughness: 0.65, metalness: 0.05 })
  const mesh = (p, g, m, x, y, z) => {
    const a = new T.Mesh(g, m)
    a.position.set(x, y, z)
    p.add(a)
    return a
  }
  const block = (p, m, x, y, z, w, h, d, r = 0) =>
    mesh(p, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
  const disk = (p, m, x, y, z, r, d) => {
    const o = mesh(p, new T.CylinderGeometry(r, r, d, 16), m, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  const wheels = []
  function wheel(parent, x, y, z) {
    const hub = group(parent, x, y, z)
    wheels.push(hub)
    for (const [m, r, d] of [
      [rubber, 0.26, 0.146],
      [metal, 0.155, 0.153],
      [paint, 0.089, 0.16],
    ])
      disk(hub, m, 0, 0, 0, r, d).rotation.set(0, 0, Math.PI / 2)
    block(hub, metal, 0, 0, 0, 0.163, 0.03, 0.18)
  }
  wheel(fork, 0, 0, 0)
  block(body, rubber, 0, 0.345, 0.05, 1.24, 0.11, 2.02, 0.05)
  block(body, paint, 0, 0.65, 0.79, 1.33, 0.63, 0.61, 0.13)
  block(body, paint, 0, 0.695, -0.844, 1.17, 0.68, 0.54, 0.2)
  block(body, trim, 0, 0.895, -0.855, 1.183, 0.055, 0.54, 0.026)
  block(body, leather, 0, 0.595, -0.22, 0.58, 0.15, 0.44, 0.065)
  block(body, leather, 0, 0.715, 0.46, 1.16, 0.17, 0.46, 0.065)
  block(body, cloth, 0, 1.74, 0.06, 1.395, 0.235, 2.13, 0.113)
  block(body, cloth, 0, 1.31, 0.989, 1.32, 0.84, 0.17, 0.08)
  block(body, rubber, 0, 1.354, 1.08, 0.94, 0.39, 0.03, 0.015)
  block(body, material(0x3a4d54, 'rear glass', { roughness: 0.12, metalness: 0.3, envMapIntensity: 1.5 }), 0, 1.354, 1.1, 0.84, 0.3, 0.02)
  block(body, metal, 0, 1.475, 1.114, 0.804, 0.018, 0.01)
  for (let i = -1; i <= 1; i++) block(body, rubber, i * 0.29, 1.592, 1.089, 0.037, 0.102, 0.024)
  block(body, trim, 0, 0.414, 1.111, 1.13, 0.021, 0.026)
  block(body, metal, 0, 0.37, 1.11, 1.32, 0.084, 0.13, 0.04)
  block(body, trim, 0, 0.93, 1.101, 1.26, 0.055, 0.02)
  for (let i = -2; i <= 2; i++) block(body, rubber, 0, 0.646 + i * 0.045, 1.102, 0.52, 0.024, 0.017)
  block(body, rubber, 0, 0.46, 1.103, 0.31, 0.093, 0.02)
  // Crisp Indonesian rear license plate (B 2005 GNW)
  const plateCv = document.createElement('canvas')
  plateCv.width = 256
  plateCv.height = 96
  const pg = plateCv.getContext('2d')
  pg.fillStyle = '#181a1f'
  pg.fillRect(0, 0, 256, 96)
  pg.strokeStyle = '#e8ecf2'
  pg.lineWidth = 6
  pg.strokeRect(6, 6, 244, 84)
  pg.fillStyle = '#f5f7fa'
  pg.textAlign = 'center'
  pg.textBaseline = 'middle'
  pg.font = '900 38px sans-serif'
  pg.fillText('B 2005 GNW', 128, 42)
  pg.font = '700 16px sans-serif'
  pg.fillStyle = '#cbd2dc'
  pg.fillText('08 · 26', 128, 74)
  const plateTex = new T.CanvasTexture(plateCv)
  plateTex.colorSpace = T.SRGBColorSpace
  const plateMesh = mesh(body, new T.PlaneGeometry(0.36, 0.135), new T.MeshStandardMaterial({ map: plateTex, roughness: 0.35, metalness: 0.2 }), 0, 0.46, 1.118)
  plateMesh.name = 'license-plate'
  for (const s of [-1, 1]) block(body, rubber, s * 0.566, 0.282, 0.965, 0.177, 0.308, 0.04)
  block(door, paint, 0, 0, -0.255, 0.068, 0.48, 0.55, 0.03)
  block(door, trim, 0, 0.226, -0.255, 0.075, 0.037, 0.54)
  block(body, paint, 0.63, 0.64, 0.22, 0.068, 0.48, 0.55, 0.03)
  block(bar, rubber, 0, 0, 0, 0.82, 0.055, 0.06)
  if (avatar) {
    const hand = material(complexions[avatar.skin], 'hands', { roughness: 0.72 }),
      shirt = material(avatar.tint[0], 'sleeve', { roughness: 0.8 })
    for (const s of [-1, 1]) {
      block(bar, hand, s * 0.313, 0.017, 0.012, 0.134, 0.123, 0.144, 0.059)
      block(bar, hand, s * 0.262, 0.014, 0.068, 0.059, 0.08, 0.075, 0.029)
      block(bar, shirt, s * 0.313, -0.067, 0.142, 0.129, 0.148, 0.234, 0.05).rotation.x = 0.49
    }
  }
  for (const s of [-1, 1]) {
    block(bar, leather, s * 0.337, 0, 0, 0.17, 0.078, 0.08, 0.034)
    block(bar, metal, s * 0.31, 0.04, -0.048, 0.16, 0.022, 0.022)
  }
  block(bar, metal, 0, -0.13, 0, 0.065, 0.25, 0.065)
  block(body, rubber, 0, 0.964, -0.666, 0.55, 0.116, 0.18, 0.04)
  disk(body, trim, 0, 0.965, -0.569, 0.046, 0.024)
  block(fork, paint, 0, 0.29, 0, 0.32, 0.155, 0.73, 0.077)
  disk(body, metal, 0, 0.737, -1.113, 0.168, 0.092)
  disk(body, lamp, 0, 0.737, -1.17, 0.132, 0.04)
  const glass = new T.MeshPhysicalMaterial({
    color: 0xbdeeff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    depthWrite: false,
  })
  block(body, glass, 0, 1.31, -0.928, 1.065, 0.66, 0.015).rotation.x = 0.17
  const motifs = group(body),
    bulbs = group(body)
  for (let s of [-1, 1]) {
    wheel(chassis, 0.574 * s, 0.26, 0.71)
    block(body, paint, s * 0.6, 0.542, 0.71, 0.27, 0.14, 0.78, 0.069)
    block(body, cloth, s * 0.605, 1.317, 0.835, 0.083, 0.775, 0.37)
    block(body, cloth, s * 0.64, 1.325, 0.248, 0.048, 0.72, 0.065)
    block(body, rubber, s * 0.554, 1.315, -0.925, 0.056, 0.74, 0.066).rotation.x = 0.17
    block(body, metal, s * 0.65, 1.2, -0.9, 0.23, 0.025, 0.028)
    block(body, rubber, s * 0.774, 1.26, -0.9, 0.126, 0.164, 0.055, 0.026)
    block(body, metal, s * 0.774, 1.26, -0.87, 0.1, 0.126, 0.016)
    disk(body, tail, s * 0.476, 0.658, 1.105, 0.082, 0.037)
    disk(body, lamp, s * 0.423, 0.82, -1.093, 0.056, 0.055)
    block(fork, metal, s * 0.11, 0.195, 0, 0.041, 0.406, 0.044)
    for (let j = 0; j < 5; j++)
      block(motifs, trim, s * 0.669, 0.755, 0.45 + j * 0.117, 0.024, 0.076, 0.076).rotation.x = Math.PI / 4
  }
  for (let j = -4; j <= 4; j++) {
    block(motifs, trim, j * 0.124, 0.825, 1.109, 0.074, 0.074, 0.016).rotation.z = Math.PI / 4
    disk(bulbs, lamp, j * 0.137, 1.735, 1.133, 0.045, 0.04)
  }
  const shade = mesh(
    root,
    new T.PlaneGeometry(1.95, 2.85),
    new T.MeshBasicMaterial({ map: getBajajShadowTex(), transparent: true, opacity: 0.72, depthWrite: false }),
    0,
    0.018,
    0.02,
  )
  shade.rotation.x = -Math.PI / 2
  function apply(skin) {
    ;[paint, cloth, trim].forEach((m, i) => m.color.set(skin.colors[i]))
    motifs.visible = skin.id === 'batik-nusantara'
    bulbs.visible = skin.id === 'pasar-malam'
    lamp.emissive.set(bulbs.visible ? 0xffaa2b : 0x996014)
    lamp.emissiveIntensity = bulbs.visible ? 1.8 : 1.0
  }
  apply(saved())
  return {
    root,
    seat,
    shade,
    door,
    apply,
    update(ds, turn, brake, time, speed, reduced) {
      for (const w of wheels) w.rotation.x -= ds / 0.26
      fork.rotation.y = bar.rotation.y = -turn * 0.45
      tail.emissive.set(brake ? 0xff1e00 : 0x700800)
      tail.emissiveIntensity = brake ? 2.4 : 0.9
      chassis.rotation.z = reduced ? 0 : turn * speed * 0.003
      chassis.rotation.x = reduced ? 0 : brake ? 0.023 : 0
      chassis.position.y = reduced
        ? 0
        : 0.002 * Math.sin(time * 35) + Math.abs(speed) * 0.0007 * Math.sin(time * 9)
    },
  }
}
export function station(scene, street, obstacle) {
  const { x, z } = stop
  const shed = group(scene, x, 0, z)
  for (const s of [-1, 1]) box(shed, 0x925133, s * 1.76, 1.25, -0.99, 0.105, 2.5, 0.105)
  box(shed, 0x357774, 0, 2.55, -0.36, 3.99, 0.16, 1.93).rotation.x = 0.12
  box(shed, 0xe88836, 0, 2.39, 0.605, 4, 0.15, 0.1)
  stool(shed, 1.71, 0, -0.33)
  bake(shed)
  sign(shed, 'PANGKALAN BAJAJ', 0, 2.26, 0.67, 2.92, 0.48, 0x12625e, 0xffe7ad)
  const parked = vehicle()
  scene.add(parked.root)
  parked.root.position.set(x, 0, z)
  parked.root.rotation.y = -Math.PI / 2
  street.block(x, z, 2.55, 1.42)
  obstacle(x, z, 2.55, 1.85, 1.42)
  street.block(x, z - 1, 3.66, 0.15)
  street.block(x + 1.7, z - 0.33, 0.5, 0.5)
  return parked
}
