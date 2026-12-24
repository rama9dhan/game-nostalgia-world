import * as T from 'three'
import { batch, V, ink, paper, mesh } from './art.js'
import { getMiniSkin } from './setup.js'

let softShadowTex
function getSoftShadowTex() {
  if (softShadowTex) return softShadowTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 10, 64, 64, 62)
  grad.addColorStop(0, 'rgba(12, 14, 24, 0.72)')
  grad.addColorStop(0.55, 'rgba(12, 14, 24, 0.36)')
  grad.addColorStop(1, 'rgba(12, 14, 24, 0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  softShadowTex = new T.CanvasTexture(c)
  return softShadowTex
}

export function buildCar(setup) {
  const root = new T.Group(),
    body = new T.Group()
  root.add(body)

  const skin = getMiniSkin(setup)
  const arch = skin.archetype || 'saber'
  const shell = setup.shell ?? skin.shell ?? 0

  // Glossy clearcoat automotive finish with iconic anime Tamiya color blocking
  const { box, cyl, face, end } = batch(body, {
    clearcoat: true,
    roughness: 0.18,
    metalness: 0.26,
    envMapIntensity: 1.35,
  })

  const paint = skin.body
  const accent = skin.accent
  const trim = skin.trim
  const canopyCol = skin.canopy || '#182842'
  const rim = setup.rim === 1 ? '#dce6f2' : setup.rim === 2 ? '#23242b' : skin.wheel
  const base = [ink, '#3f4b78', '#332b2d'][setup.frame] || ink
  const chrome = '#dce5f2'
  const rubber = ['#201f28', '#352b38', '#29303b'][setup.tire] || '#201f28'
  const wheels = [],
    rollers = []

  // Cross sections [fore/aft, centre, half beam, keel, crown].
  function mold(c, sections, stripe = false, stripeCol = accent) {
    let last
    for (const [z, x, w, b, y] of sections) {
      const points = [
        [-1, b],
        [-1, b + (y - b) * 0.55],
        [-0.72, y],
        [-0.34, y + 0.022],
        [0.34, y + 0.022],
        [0.72, y],
        [1, b + (y - b) * 0.55],
        [1, b],
      ].map(([u, h]) => new V(x + w * u, h, z))
      if (last) {
        for (let i = 0; i < 8; i++) {
          const j = (i + 1) % 8
          const tinted = stripe && (setup.decal === 0 ? i === 3 || i === 4 : setup.decal === 1 && (i === 2 || i === 4))
          face(tinted ? stripeCol : c, last[i], points[i], points[j], last[i], points[j], last[j])
        }
      } else for (let j = 1; j < 7; j++) face(c, points[0], points[j], points[j + 1])
      last = points
    }
    for (let j = 1; j < 7; j++) face(c, last[0], last[j + 1], last[j])
  }

  // Chassis base, under-plate, side pods, motor housing
  box(base, 0, 0.28, 0, 1.32, 0.24, 3)
  box('#8c9bad', 0, 0.154, 0, 0.98, 0.022, 1.65)
  box(accent, 0, 0.35, 0, 1.98, 0.22, 0.95)
  box(ink, 0, 0.44, 1.37, 1.13, 0.39, 0.28)
  cyl(['#c9cee0', '#f35645', '#59c3e5'][setup.motor], 0, 0.44, 1.49, 0.16, 0.72, 0, Math.PI / 2)
  if (setup.pad) box('#cc4165', 0, 0.12, 1.68, 1.25, 0.08, 0.12)

  // Center monocoque shell — tailored to anime archetype silhouette!
  const noseW = arch === 'needle' ? 0.19 : arch === 'armored' ? 0.54 : arch === 'buggy' ? 0.36 : 0.41
  const crownH = arch === 'buggy' ? 0.92 : arch === 'armored' ? 0.90 : 0.84
  mold(
    paint,
    [
      [-1.76, 0, noseW, 0.26, arch === 'needle' ? 0.36 : 0.40],
      [-1.27, 0, arch === 'armored' ? 0.64 : 0.56, 0.31, 0.61],
      [-0.54, 0, 0.50, 0.36, 0.74],
      [0.2, 0, 0.64, 0.36, crownH],
      [0.97, 0, 0.61, 0.37, 0.80],
      [1.52, 0, 0.44, 0.41, 0.58],
    ],
    true,
    accent,
  )

  // Signature nose & hood color-blocking accent stripe
  box(accent, 0, 0.56, -1.16, arch === 'needle' ? 0.34 : 0.54, 0.09, 0.78, 0.22)
  box(trim, 0, 0.45, -1.52, arch === 'needle' ? 0.28 : 0.48, 0.06, 0.34, 0.14)

  // Cockpit canopy
  mold(canopyCol, [
    [-0.69, 0, 0.27, 0.65, 0.73],
    [-0.11, 0, 0.41, 0.73, arch === 'buggy' ? 1.04 : 0.98],
    [0.35, 0, 0.38, 0.76, arch === 'buggy' ? 1.08 : 1.02],
    [0.73, 0, 0.27, 0.73, 0.86],
  ])

  // Archetype-specific iconic silhouette features!
  if (arch === 'buggy') {
    // Dash! Yonkuro roof air scoop + twin angled rear exhaust pipes
    box(accent, 0, 1.12, 0.14, 0.36, 0.16, 0.54)
    box(ink, 0, 1.13, -0.14, 0.28, 0.11, 0.06)
    for (const side of [-0.36, 0.36]) {
      cyl(chrome, side, 0.68, 1.46, 0.075, 0.62, 0.35, 0)
      cyl(trim, side, 0.78, 1.62, 0.09, 0.12, 0.35, 0)
    }
  } else if (arch === 'armored') {
    // Brocken Gigant / Spin Axe / Cannon Ball roll-cage pipe guards & broad armored shoulders
    for (const side of [-1, 1]) {
      cyl(chrome, side * 0.52, 0.88, -0.35, 0.045, 0.92, 0.42, 0)
      box(trim, side * 0.92, 0.66, -0.1, 0.22, 0.22, 1.55)
    }
    box(chrome, 0, 1.08, -0.18, 1.08, 0.07, 0.08)
  } else if (arch === 'needle') {
    // Tridagger X / Ray Stinger / Beak Spider / Max Breaker sharp central dorsal fin & side blades
    box(accent, 0, 0.96, 0.82, 0.08, 0.34, 0.92, -0.18)
    for (const side of [-1, 1]) {
      box(trim, side * 0.94, 0.58, -0.95, 0.09, 0.14, 0.88, 0, side * 0.18)
    }
  } else if (arch === 'aero') {
    // WGP Cyclone Magnum / Hurricane Sonic / Great Magnum R front bridge cowl wing + dual-plane rear wing!
    box(accent, 0, 0.76, -1.22, 1.72, 0.065, 0.26, 0.12)
    box(trim, 0, 0.81, -1.24, 1.52, 0.025, 0.10, 0.12)
  }

  for (let j = 0; j < 4; j++) box(ink, 0, 0.82 - j * 0.027, 0.89 + j * 0.082, 0.54, 0.05, 0.037, 0.21)

  // Front & rear bumpers, axles, iconic Mini 4WD guide rollers & color-coded wheels
  for (const z of [-1, 1]) {
    box(base, 0, 0.24, z * 1.675, 2.18, 0.105, 0.21)
    cyl(chrome, 0, 0.335, z * 1.026, 0.056, 1.88, 0, Math.PI / 2)
    for (const side of [-1, 1]) {
      const x = side * 0.863
      box(base, x * 0.89, 0.27, z * 1.47, 0.12, 0.099, 0.69, 0, side * z * 0.68)
      const r = batch(root, { roughness: 0.25, metalness: 0.65, envMapIntensity: 1.3 })
      r.cyl(chrome, 0, 0.01, 0, 0.056, 0.33)
      for (let i = 0; i <= setup.roller; i++) {
        r.cyl(ink, 0, i * 0.145, 0, 0.169, 0.092)
        r.cyl(accent, 0, i * 0.145 + 0.046, 0, 0.15, 0.038)
        r.cyl(chrome, 0, i * 0.145 + 0.068, 0, 0.067, 0.03)
        r.box(ink, 0, i * 0.145 + 0.086, 0, 0.085, 0.01, 0.019)
      }
      const disc = r.end()
      disc.position.set(side * 1.065, 0.37, z * 1.675)
      rollers.push(disc)
      const b = batch(root, { roughness: 0.52, metalness: 0.25, envMapIntensity: 1.0 })
      b.cyl(rubber, 0, 0, 0, 0.335, 0.371, 0, Math.PI / 2, 24)
      b.cyl(rim, side * 0.189, 0, 0, 0.245, 0.022, 0, Math.PI / 2)
      b.cyl(ink, side * 0.201, 0, 0, 0.175, 0.015, 0, Math.PI / 2)
      for (let i = 0; i < 3; i++) b.box(rim, side * 0.213, 0, 0, 0.026, 0.425, 0.048, (i * Math.PI) / 3)
      b.cyl(chrome, side * 0.23, 0, 0, 0.065, 0.025, 0, Math.PI / 2)
      b.box(paper, side * 0.187, 0.29, 0, 0.01, 0.035, 0.072)
      const tire = b.end()
      tire.position.set(x, 0.335, z * 1.026)
      wheels.push(tire)
    }
  }

  // Side cowls / fenders with anime color blocking
  for (const side of [-1, 1]) {
    const x = side * 0.83
    box(trim, side * 0.35, 0.154, 0, 0.19, 0.037, 1.29)
    if (arch === 'saber' || arch === 'aero') {
      mold(
        paint,
        [
          [-1.55, x, 0.19, 0.42, 0.59],
          [-1.32, x, 0.24, 0.69, 0.835],
          [-0.99, x, 0.255, 0.728, 0.9],
          [-0.62, x, 0.2, 0.69, 0.82],
          [-0.39, x, 0.18, 0.42, 0.71],
          [0.43, x, 0.175, 0.42, 0.66],
          [0.73, x, 0.26, 0.71, 0.78],
          [1.26, x, 0.25, 0.71, 0.86],
          [1.51, x, 0.19, 0.45, 0.69],
        ],
        true,
        accent,
      )
    } else {
      for (const z of [-1, 1]) {
        const w = arch === 'armored' ? 0.32 : 0.24
        mold(
          paint,
          [
            [z * 1.52, x, w * 0.82, 0.37, 0.51],
            [z * 1.31, x, w, 0.67, arch === 'armored' ? 0.93 : 0.80],
            [z * 0.84, x, w, 0.717, arch === 'armored' ? 0.95 : 0.81],
            [z * 0.61, x * 0.91, w * 0.85, 0.57, 0.72],
            [z * 0.39, x * 0.8, 0.14, 0.39, 0.55],
          ],
          true,
          accent,
        )
        if (arch === 'needle' || arch === 'armored')
          for (let j = 0; j < 3; j++) box(ink, x, 0.96, z * (0.94 + j * 0.093), 0.26, 0.034, 0.048)
      }
    }
    box(paper, x, 0.52, -1.496, 0.29, 0.034, 0.083, -0.74)
    for (let j = 0; j < 3; j++)
      box(ink, side * 0.869, 0.503, j * 0.123 - 0.16, 0.195, 0.05, 0.058, 0, side * 0.25)
    box(accent, side * 0.45, 0.845, 1.286, 0.099, 0.53, 0.154, 0.34)
    box(accent, side * 1.04, 1.126, 1.32, 0.071, 0.29, 0.52, -0.08)
    box(trim, side * 1.08, 1.124, 1.32, 0.016, 0.06, 0.32, -0.08)
    cyl(chrome, side * 0.487, 0.5, -1.49, 0.042, 0.041)
  }

  // Rear wing — taller & wider on Aero/Saber machines
  const wingW = arch === 'aero' ? 2.28 : 2.1
  const wingY = arch === 'aero' ? 1.16 : 1.106
  box(accent, 0, wingY, 1.324, wingW, 0.093, 0.42, -0.1)
  box(trim, 0, wingY + 0.058, 1.37, wingW - 0.1, 0.024, 0.14, -0.1)
  if (arch === 'aero' || shell === 2) box(paint, 0, 0.973, 1.51, 2.02, 0.055, 0.16)
  end()

  // Glowing twin round LED tail lights
  const tailMat = new T.MeshStandardMaterial({
    color: '#ff2b2b',
    emissive: '#ff1e1e',
    emissiveIntensity: 1.4,
    roughness: 0.2,
  })
  for (const side of [-1, 1]) {
    for (const off of [0.32, 0.52]) {
      const lamp = mesh(body, new T.CylinderGeometry(0.068, 0.068, 0.04, 14), tailMat)
      lamp.rotation.x = Math.PI / 2
      lamp.position.set(side * off, 0.52, 1.54)
    }
  }

  // Signature Anime Skin-Matched Boost Afterburner (sleek dual plasma cones + wing aura!)
  const fx = skin.boostFx || { primary: '#2aa4ff', secondary: '#ff3b4a', ring: '#9be2ff' }
  const glowMat = new T.MeshBasicMaterial({ color: fx.primary, transparent: true, opacity: 0.95 })
  const glow = mesh(root, new T.BoxGeometry(0.72, 0.11, 0.14), glowMat)
  glow.position.set(0, 0.44, 1.69)

  const outerConeGeo = new T.ConeGeometry(0.20, 1.18, 14)
  outerConeGeo.rotateX(Math.PI / 2)
  const innerConeGeo = new T.ConeGeometry(0.11, 0.85, 12)
  innerConeGeo.rotateX(Math.PI / 2)
  for (const side of [-0.28, 0.28]) {
    const outer = new T.Mesh(
      outerConeGeo,
      new T.MeshBasicMaterial({ color: fx.primary, transparent: true, opacity: 0.58, blending: T.AdditiveBlending, depthWrite: false }),
    )
    outer.position.set(side, 0, 0.58)
    glow.add(outer)
    const inner = new T.Mesh(
      innerConeGeo,
      new T.MeshBasicMaterial({ color: fx.secondary, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false }),
    )
    inner.position.set(side, 0, 0.42)
    glow.add(inner)
  }

  // Soft radial contact shadow
  const shadow = mesh(
    root,
    new T.PlaneGeometry(2.85, 4.45),
    new T.MeshBasicMaterial({ map: getSoftShadowTex(), transparent: true, opacity: 0.78, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0.06, 0.045, 0.04)
  return { root, body, wheels, rollers, glow, shadow, tailMat, skin }
}
