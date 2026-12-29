import {mesh} from '../../village.js'
import {playerActor} from '../../player.js'
import { complexions } from '../../wardrobe.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { sign, stool, box, group, bake } from '../../art.js'
import { batch } from '../../pencil/art.js'
import { raceRig } from '../../pencil/race-model.js'

export const stop = { id: 'bajaj', title: ['Bajaj Express', 'Bajaj Express'], x: -10.2, z: 26.1 }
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

let plateTex
function licensePlate() {
  if (plateTex) return plateTex
  const cv = document.createElement('canvas')
  cv.width = 256
  cv.height = 96
  const pg = cv.getContext('2d')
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
  plateTex = new T.CanvasTexture(cv)
  plateTex.colorSpace = T.SRGBColorSpace
  return plateTex
}

// Smooth arched canvas roof extrusion (authentic iconic Bajaj RE curved soft-top!)
function createArchedRoofGeo() {
  const shape = new T.Shape()
  shape.moveTo(-0.69, 0.0)
  shape.quadraticCurveTo(-0.70, 0.16, -0.52, 0.24)
  shape.quadraticCurveTo(0.0, 0.32, 0.52, 0.24)
  shape.quadraticCurveTo(0.70, 0.16, 0.69, 0.0)
  shape.lineTo(0.62, -0.02)
  shape.quadraticCurveTo(0.0, 0.04, -0.62, -0.02)
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 2.04,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.05,
    bevelSegments: 4,
    curveSegments: 14,
  })
  geo.center()
  return geo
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
      roughness: 0.18,
      metalness: 0.22,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.45,
    }),
    { name: 'body' },
  )
  const cloth = material(0x232224, 'canvas', { roughness: 0.88, metalness: 0.02 }),
    trim = material(0xffda91, 'trim', { roughness: 0.28, metalness: 0.42, envMapIntensity: 1.25 }),
    rubber = material(0x1f1d22, 'rubber', { roughness: 0.82, metalness: 0.04 }),
    metal = material(0xd2dcd8, 'steel', { roughness: 0.18, metalness: 0.86, envMapIntensity: 1.5 }),
    lamp = material(0xffebac, 'lamp', { roughness: 0.14, metalness: 0.1 }),
    tail = material(0xd62e23, 'brake', { roughness: 0.18, metalness: 0.1 }),
    leather = material(0x613829, 'leather', { roughness: 0.65, metalness: 0.05 })

  const mesh = (p, g, m, x, y, z) => {
    const a = new T.Mesh(g, m)
    a.position.set(x, y, z)
    p.add(a)
    return a
  }
  // High-smoothness rounded boxes (segments = 4 for curved automotive panels!)
  const block = (p, m, x, y, z, w, h, d, r = 0, seg = 3) =>
    mesh(p, r ? new RoundedBoxGeometry(w, h, d, seg, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
  const disk = (p, m, x, y, z, r, d, seg = 20) => {
    const o = mesh(p, new T.CylinderGeometry(r, r, d, seg), m, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }

  // Realistic rounded torus rubber tires + recessed steel dish + dome hubcap!
  const tireTorusGeo = new T.TorusGeometry(0.182, 0.078, 12, 24)
  tireTorusGeo.rotateY(Math.PI / 2)
  const wheels = []
  function wheel(parent, x, y, z) {
    const hub = group(parent, x, y, z)
    wheels.push(hub)
    mesh(hub, tireTorusGeo, rubber, 0, 0, 0)
    disk(hub, metal, 0, 0, 0, 0.145, 0.11, 18).rotation.set(0, 0, Math.PI / 2)
    const dome = mesh(hub, new T.SphereGeometry(0.088, 14, 10), paint, 0, 0, 0)
    dome.scale.set(0.95, 1, 1)
    for (let k = 0; k < 4; k++) {
      const bolt = mesh(hub, new T.CylinderGeometry(0.012, 0.012, 0.135, 8), metal, 0, 0, 0)
      bolt.rotation.z = Math.PI / 2
      const ang = (k * Math.PI) / 2
      bolt.position.set(0, Math.cos(ang) * 0.105, Math.sin(ang) * 0.105)
    }
  }
  wheel(fork, 0, 0, 0)

  // Sculpted chassis pan & curved rear body shell (heavily beveled automotive contours!)
  block(body, rubber, 0, 0.34, 0.05, 1.24, 0.11, 2.02, 0.05, 3)
  block(body, paint, 0, 0.655, 0.785, 1.35, 0.65, 0.64, 0.18, 4)
  // Rounded rear engine hood bulge + curved chrome shoulder trim
  block(body, paint, 0, 0.68, 1.04, 1.12, 0.48, 0.18, 0.08, 4)
  block(body, trim, 0, 0.935, 1.06, 1.24, 0.05, 0.12, 0.025, 3)

  // Sculpted curved front Bajaj RE nose cowling (tapered rounded shield!)
  block(body, paint, 0, 0.695, -0.84, 1.16, 0.68, 0.56, 0.24, 4)
  const noseDome = mesh(body, new T.SphereGeometry(0.55, 18, 14), paint, 0, 0.68, -0.94)
  noseDome.scale.set(0.98, 0.62, 0.42)
  block(body, trim, 0, 0.895, -0.86, 1.18, 0.05, 0.54, 0.025, 3)

  // Cushioned curved seats (driver + passenger bench)
  block(body, leather, 0, 0.595, -0.22, 0.58, 0.15, 0.44, 0.065, 3)
  block(body, leather, 0, 0.715, 0.46, 1.16, 0.17, 0.46, 0.07, 3)

  // Smoothly Arched Canvas Soft-Top Canopy (replaces boxy roof slab!)
  const roof = mesh(body, createArchedRoofGeo(), cloth, 0, 1.72, 0.05)
  roof.name = 'arched-roof'
  // Subtle transverse canvas support ribs across roof
  for (const rz of [-0.62, 0.04, 0.68]) {
    const rib = mesh(body, new T.CylinderGeometry(0.022, 0.022, 1.26, 10), cloth, 0, 1.84, rz)
    rib.rotation.z = Math.PI / 2
  }

  // Curved rear canvas back panel + rounded rear window with glossy glass
  block(body, cloth, 0, 1.31, 0.985, 1.32, 0.82, 0.19, 0.09, 4)
  block(body, rubber, 0, 1.354, 1.078, 0.95, 0.40, 0.036, 0.018, 3)
  block(
    body,
    material(0x3a4d54, 'rear glass', { roughness: 0.1, metalness: 0.35, envMapIntensity: 1.6 }),
    0,
    1.354,
    1.098,
    0.85,
    0.31,
    0.022,
    0.01,
    2,
  )
  block(body, metal, 0, 1.475, 1.114, 0.804, 0.018, 0.012, 0.006, 2)
  for (let i = -1; i <= 1; i++) block(body, rubber, i * 0.29, 1.592, 1.088, 0.038, 0.105, 0.026, 0.01, 2)

  // Tubular Chrome Rear Bumper (curved cylinder bar + rounded corner guards!)
  const rearBumper = mesh(body, new T.CylinderGeometry(0.046, 0.046, 1.26, 16), metal, 0, 0.37, 1.14)
  rearBumper.rotation.z = Math.PI / 2
  for (const s of [-1, 1]) {
    mesh(body, new T.SphereGeometry(0.048, 12, 10), metal, s * 0.63, 0.37, 1.14)
    const bracket = mesh(body, new T.CylinderGeometry(0.024, 0.024, 0.18, 10), metal, s * 0.46, 0.37, 1.05)
    bracket.rotation.x = Math.PI / 2
  }
  // Authentic angled chrome rear exhaust muffler pipe underneath
  const muffler = mesh(body, new T.CylinderGeometry(0.048, 0.042, 0.42, 14), metal, -0.34, 0.24, 1.06)
  muffler.rotation.x = Math.PI / 2 + 0.08
  muffler.rotation.z = 0.15

  // Rear engine vent louvers + crisp Indonesian license plate (B 2005 GNW)
  block(body, trim, 0, 0.422, 1.116, 1.12, 0.024, 0.026, 0.01, 2)
  for (let i = -2; i <= 2; i++) block(body, rubber, 0, 0.65 + i * 0.045, 1.128, 0.52, 0.022, 0.018, 0.008, 2)
  block(body, rubber, 0, 0.465, 1.124, 0.32, 0.095, 0.022, 0.008, 2)

  const plateMesh = mesh(
    body,
    new T.PlaneGeometry(0.36, 0.135),
    new T.MeshStandardMaterial({ map: licensePlate(), roughness: 0.35, metalness: 0.2 }),
    0,
    0.465,
    1.139,
  )
  plateMesh.name = 'license-plate'

  // Mudflaps, sculpted side doors, handlebars & dashboard
  for (const s of [-1, 1]) block(body, rubber, s * 0.566, 0.282, 0.965, 0.177, 0.308, 0.04, 0.015, 2)
  block(door, paint, 0, 0, -0.255, 0.075, 0.48, 0.56, 0.035, 3)
  block(door, trim, 0, 0.226, -0.255, 0.08, 0.036, 0.54, 0.015, 2)
  block(body, paint, 0.63, 0.64, 0.22, 0.075, 0.48, 0.56, 0.035, 3)

  const hbar = mesh(bar, new T.CylinderGeometry(0.028, 0.028, 0.82, 12), rubber, 0, 0, 0)
  hbar.rotation.z = Math.PI / 2
  if (avatar) {
    const hand = material(complexions[avatar.skin], 'hands', { roughness: 0.72 }),
      shirt = material(avatar.tint[0], 'sleeve', { roughness: 0.8 })
    for (const s of [-1, 1]) {
      block(bar, hand, s * 0.313, 0.017, 0.012, 0.134, 0.123, 0.144, 0.059, 3)
      block(bar, hand, s * 0.262, 0.014, 0.068, 0.059, 0.08, 0.075, 0.029, 2)
      block(bar, shirt, s * 0.313, -0.067, 0.142, 0.129, 0.148, 0.234, 0.05, 3).rotation.x = 0.49
    }
  }
  for (const s of [-1, 1]) {
    const grip = mesh(bar, new T.CylinderGeometry(0.038, 0.038, 0.17, 12), leather, s * 0.337, 0, 0)
    grip.rotation.z = Math.PI / 2
    block(bar, metal, s * 0.31, 0.04, -0.048, 0.16, 0.022, 0.022, 0.008, 2)
  }
  mesh(bar, new T.CylinderGeometry(0.032, 0.032, 0.25, 12), metal, 0, -0.13, 0)
  block(body, rubber, 0, 0.964, -0.666, 0.55, 0.116, 0.18, 0.045, 3)
  disk(body, trim, 0, 0.965, -0.569, 0.046, 0.024)

  // Curved front wheel mudguard dome & recessed chrome headlamp bezel
  const frontFender = mesh(fork, new T.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), paint, 0, 0.12, 0)
  frontFender.scale.set(0.56, 0.72, 1.18)
  disk(body, metal, 0, 0.737, -1.12, 0.175, 0.095, 22)
  const headLens = mesh(body, new T.SphereGeometry(0.135, 16, 12), lamp, 0, 0.737, -1.16)
  headLens.scale.set(1, 1, 0.45)

  // Curved glossy windshield glass
  const glass = new T.MeshPhysicalMaterial({
    color: 0xbdeeff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1.0,
    depthWrite: false,
  })
  block(body, glass, 0, 1.31, -0.928, 1.065, 0.66, 0.015, 0.006, 2).rotation.x = 0.17

  const motifs = group(body),
    bulbs = group(body)
  for (let s of [-1, 1]) {
    wheel(chassis, 0.574 * s, 0.26, 0.71)
    // Curved rear wheel arch fender flare
    const rFender = mesh(body, new T.SphereGeometry(0.38, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), paint, s * 0.60, 0.36, 0.71)
    rFender.scale.set(0.38, 0.66, 1.05)

    // Rounded canvas side pillars & windshield A-pillars
    block(body, cloth, s * 0.605, 1.317, 0.835, 0.09, 0.775, 0.37, 0.04, 3)
    const midPillar = mesh(body, new T.CylinderGeometry(0.026, 0.026, 0.74, 10), cloth, s * 0.64, 1.325, 0.248)
    midPillar.name = 'pillar'
    const aPillar = mesh(body, new T.CylinderGeometry(0.030, 0.030, 0.76, 10), rubber, s * 0.554, 1.315, -0.925)
    aPillar.rotation.x = 0.17

    // Side mirrors
    const mArm = mesh(body, new T.CylinderGeometry(0.014, 0.014, 0.24, 8), metal, s * 0.65, 1.2, -0.9)
    mArm.rotation.z = Math.PI / 2
    block(body, rubber, s * 0.774, 1.26, -0.9, 0.126, 0.164, 0.055, 0.026, 3)
    block(body, metal, s * 0.774, 1.26, -0.87, 0.1, 0.126, 0.016, 0.008, 2)

    // Recessed chrome bezel + glowing round rear tail/brake lamps + front blinkers
    disk(body, metal, s * 0.476, 0.658, 1.115, 0.095, 0.032, 18)
    const tLamp = mesh(body, new T.SphereGeometry(0.078, 14, 10), tail, s * 0.476, 0.658, 1.132)
    tLamp.scale.set(1, 1, 0.42)
    disk(body, lamp, s * 0.423, 0.82, -1.098, 0.056, 0.055, 16)

    // Front telescopic fork tubes
    mesh(fork, new T.CylinderGeometry(0.024, 0.024, 0.42, 10), metal, s * 0.11, 0.195, 0)

    for (let j = 0; j < 5; j++)
      block(motifs, trim, s * 0.669, 0.755, 0.45 + j * 0.117, 0.024, 0.076, 0.076).rotation.x = Math.PI / 4
  }
  for (let j = -4; j <= 4; j++) {
    block(motifs, trim, j * 0.124, 0.825, 1.13, 0.074, 0.074, 0.016).rotation.z = Math.PI / 4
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
      chassis.rotation.z = reduced ? 0 : turn * Math.min(.126,Math.abs(speed)*.006)
      chassis.rotation.x = reduced ? 0 : brake ? 0.023 : 0
      chassis.position.y = reduced
        ? 0
        : Math.sin(time * (19 + speed * 1.1)) * 0.0052 + Math.sin(time * 43) * 0.0017
    },
  }
}

export function station(scene, street, obstacle) {
  const host = group(scene, stop.x, 0, stop.z)
  host.rotation.y = -0.37
  const bay = group(host, 0, 0, 0)
  // Painted parking bay, warm canopy and timber pole
  box(bay, 0x3b3539, 0, 0.01, 0, 2.5, 0.02, 3.6)
  for (const s of [-1, 1]) {
    box(bay, 0xf2c85b, s * 1.15, 0.025, 0, 0.14, 0.01, 3.4)
  }
  box(bay, 0x61442c, -1.6, 1.35, -1.2, 0.12, 2.7, 0.12)
  sign(bay, 'BAJAJ EXPRESS', -1.6, 2.3, -1.12, 1.45, 0.56, 0x19696b, 0xfff4d8)
  stool(bay, 1.55, 0.4, 0.5)
  bake(bay)
  const rig = vehicle()
  host.add(rig.root)
  street?.block?.(stop.x, stop.z, 2.1, 2.9)
  obstacle?.(host, 1.6, 2.1)
  return rig
}
export const place = station

// The nose, canvas seams, chrome, upholstery and lamp lenses share one atlas.
// Tint the painted regions in linear colour and leave leather and rubber intact.
const bajajLivery = `
  vec3 p = localPoint;
  float x = abs(p.x);
  vec3 c = diffuseColor.rgb;
  bool rearLamp = p.z > 1.212 && abs(x-0.477) < 0.061 && abs(p.y-0.697) < 0.066;
  bool headlamp = p.z < -0.985 && length(vec2(x,p.y-0.865)) < 0.091;
  bool canopy = (p.y > 1.50 || (p.y > 0.88 && p.z > 0.58)) && c.r < 0.24;
  if (rearLamp) {
    totalEmissiveRadiance += p.y < 0.698 ? vec3(1.0,0.012,0.002)*brakeGlow : vec3(0.32,0.075,0.003);
  } else if (headlamp) {
    totalEmissiveRadiance += vec3(1.0,0.78,0.36) * smoothstep(0.12,0.6,c.r);
  } else if (canopy) {
    c = mix(c,canvasPaint*clamp(c.r*30.0,0.22,1.25),0.83);
    if (p.z > 1.05 && decalStyle < 1.5 && (abs(x-0.474)<0.015 ||
        (decalStyle > 0.5 && abs(p.y-1.446)<0.016 && x < 0.475))) c = trimPaint;
    if (nightFair && p.z > 1.04 && length(vec2(fract(p.x*8.0+0.5)-0.5, (p.y-1.50)*8.0)) < 0.26)
      totalEmissiveRadiance += vec3(1.8,0.68,0.08);
  } else if (p.z > 1.09 && p.y > 1.00 && p.y < 1.40 && x < 0.38 && c.r > 0.24) {
    c = mix(c, vec3(0.042,0.10,0.14),0.91);
  } else if (c.r > 0.10 && c.r > 1.9*c.g && c.g > c.b*1.12) {
    c = bodyPaint*clamp(c.r*1.28,0.06,1.2);
    bool band = p.y > 0.793 && p.y < 0.851 && (p.z > 1.18 || (x > 0.54 && p.z > 0.48));
    if (batik && band && abs(fract((p.x+p.z)*8.0)-0.5) + abs(p.y-0.822)*14.0 < 0.43) c = trimPaint;
  } else if (p.y > 0.96 && p.y < 1.02 && p.z < -0.54 && c.r > 0.1) {
    c = trimPaint*c.r*2.0;
  }
  diffuseColor.rgb = c;
`

export function raceBajaj(model, avatar, setup, index) {
  const root = new T.Group()
  root.scale.setScalar(1.46)
  const chassis = group(root)
  const body = group(chassis)
  const uniforms = {
    bodyPaint: { value: new T.Color() },
    canvasPaint: { value: new T.Color() },
    trimPaint: { value: new T.Color() },
    decalStyle: { value: setup.decal || 0 },
    nightFair: { value: false },
    batik: { value: false },
    brakeGlow: { value: 0.22 },
  }
  const { wheels, fork, bar } = raceRig(model, chassis, body, uniforms, bajajLivery)
  function apply(skin) {
    root.userData.livery=skin.colors.join('|')
    uniforms.bodyPaint.value.set(skin.colors[0])
    uniforms.canvasPaint.value.set(skin.colors[1])
    uniforms.trimPaint.value.set(skin.colors[2])
    uniforms.nightFair.value = skin.id === 'pasar-malam'
    uniforms.batik.value = skin.id === 'batik-nusantara'
  }
  const shade = new T.Mesh(
    new T.PlaneGeometry(2.44, 4.23),
    new T.MeshBasicMaterial({ map: getBajajShadowTex(), transparent: true, opacity: 0.98, depthWrite: false }),
  )
  shade.rotation.x = -Math.PI / 2
  shade.position.y = 0.019
  root.add(shade)
  const plate = new T.Mesh(
    new T.PlaneGeometry(0.38, 0.13),
    new T.MeshStandardMaterial({ map: licensePlate(), roughness: 0.36 }),
  )
  plate.position.set(0, 0.582, 1.211)
  body.add(plate)
  if (setup.roller) {
    const guards = batch(body, { roughness: 0.48 })
    for (const s of [-1, 1]) {
      guards.box(0x202433, 0.39 * s, 0.391, 1.3, 0.088, 0.19, 0.072)
      guards.box(0xffb031, 0.39 * s, 0.391, 1.34, 0.07, 0.065, 0.014)
    }
    guards.end()
  }

  const rider=index===0?playerActor(body,avatar):null
  if(rider){
    const rail=new T.Group()
    if(bar){
     // The painted levers share one mesh. Route a straight inner crossbar
     // between them, turning with the fork, clear of the outer brake levers.
     bar.add(rail)
     rail.position.set(0,.008,.09);rail.rotation.y=Math.PI
     const steel=new T.MeshStandardMaterial({color:0xb0bac5,metalness:.76,roughness:.29})
     const wrap=new T.MeshStandardMaterial({color:0x382724,roughness:.8})
     mesh(rail,new T.CylinderGeometry(.012,.012,.604,16),steel,0,0,0).rotation.z=Math.PI/2
     for(const s of [-1,1]){
       mesh(rail,new T.CylinderGeometry(.025,.025,.135,20),wrap,.226*s,0,0).rotation.z=Math.PI/2
       mesh(rail,new T.CylinderGeometry(.012,.012,.101,12),steel,.298*s,0,.0505).rotation.x=Math.PI/2
     }
     rider.root.userData.handle=rail
    }
    rider.root.name='Pengemudi'
    rider.contact.visible=false
    rider.root.scale.setScalar(.96)
    rider.root.rotation.y=Math.PI
    rider.root.position.set(0,.182,-.287)
    rider.animate(0,.65,0,Math.PI,{sit:true,bajaj:true,handle:rider.root.userData.handle,drive:{turn:0}})
  }
  if(index>0){
    const rack=batch(body)
    const tint=['#fff4d8','#08567e','#ffd44e','#f8b763','#99221f','#f2c260','#44f1cd','#f4e2a6'][index]
    if(index%2===0){
     for(const x of [-.43,.43])rack.box(tint,x,1.843,.27,.038,.066,1.27)
     for(const z of [-.24,.21,.74])rack.box(tint,0,1.87,z,.905,.046,.04)
    }
    if(index%3===0)for(let j=-3;j<=3;j++)rack.box(tint,.15*j,1.61,1.063,.1,.054,.14)
    rack.end()
  }
  const pane = body.getObjectByName('windscreen')
  return {
    root, shade, apply,
    onboard(active) {
      if(rider)rider.root.visible = !active
      if (pane) pane.visible = !active
    },
    update(ds, turn, brake, time, speed, reduced) {
      wheels[0].rotation.x -= ds / 0.239
      wheels[1].rotation.x -= ds / 0.215
      fork.rotation.y = -turn * 0.43
      if (bar) bar.rotation.y = -turn*.255
      if(rider){
        rider.root.rotation.z=turn*.065
        rider.animate(time,.033,0,Math.PI,{sit:true,bajaj:true,handle:rider.root.userData.handle,drive:{turn},lookAt:-turn*.72})
      }
      uniforms.brakeGlow.value = brake ? 2.4 : 0.22
      chassis.rotation.z = reduced ? 0 : turn * Math.min(.126,Math.abs(speed)*.006)
      chassis.rotation.x = !reduced && brake ? 0.023 : 0
      chassis.position.y = reduced ? 0 : Math.sin(time * (19 + speed * 1.1)) * 0.0052 + Math.sin(time * 43) * 0.0017
    },
  }
}
