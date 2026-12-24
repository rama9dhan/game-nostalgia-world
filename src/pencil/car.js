import * as T from 'three'
import { batch, V, ink, paper, mesh } from './art.js'
import { color } from './setup.js'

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
  // Glossy clearcoat automotive finish inspired by Fuji Drift Skyline GT-R
  const { box, cyl, face, end } = batch(body, {
      clearcoat: true,
      roughness: 0.19,
      metalness: 0.28,
      envMapIntensity: 1.45,
    }),
    shell = setup.shell,
    paint = color(setup)
  const trim = ['#ffdc31', paper, ink][shell],
    rim = [trim, '#c9e2ed', ink][setup.rim]
  const base = [ink, '#475382', '#433738'][setup.frame],
    chrome = '#dce5f2',
    rubber = ['#24222c', '#3b303e', '#2f353f'][setup.tire]
  const wheels = [],
    rollers = []
  // Cross sections [fore/aft, centre, half beam, keel, crown].
  function mold(c, sections, stripe = false) {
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
          const tinted = stripe && (setup.decal === 0 ? i === 3 : setup.decal === 1 && (i === 2 || i === 4))
          face(tinted ? trim : c, last[i], points[i], points[j], last[i], points[j], last[j])
        }
      } else for (let j = 1; j < 7; j++) face(c, points[0], points[j], points[j + 1])
      last = points
    }
    for (let j = 1; j < 7; j++) face(c, last[0], last[j + 1], last[j])
  }
  box(base, 0, 0.28, 0, 1.32, 0.24, 3)
  box('#8c9bad', 0, 0.154, 0, 0.98, 0.022, 1.65)
  box(paint, 0, 0.35, 0, 1.98, 0.22, 0.95)
  box(ink, 0, 0.44, 1.37, 1.13, 0.39, 0.28)
  cyl(['#c9cee0', '#f35645', '#59c3e5'][setup.motor], 0, 0.44, 1.49, 0.16, 0.72, 0, Math.PI / 2)
  if (setup.pad) box('#cc4165', 0, 0.12, 1.68, 1.25, 0.08, 0.12)
  mold(
    paint,
    [
      [-1.72, 0, shell === 2 ? 0.23 : 0.41, 0.27, 0.39],
      [-1.27, 0, 0.56, 0.31, 0.61],
      [-0.54, 0, 0.48, 0.36, 0.73],
      [0.2, 0, 0.63, 0.36, 0.85],
      [0.97, 0, 0.6, 0.37, 0.79],
      [1.5, 0, 0.42, 0.41, 0.57],
    ],
    true,
  )
  mold('#192c45', [
    [-0.69, 0, 0.27, 0.65, 0.72],
    [-0.11, 0, 0.405, 0.73, 0.975],
    [0.35, 0, 0.37, 0.76, 1.02],
    [0.73, 0, 0.27, 0.73, 0.86],
  ])
  for (let j = 0; j < 4; j++) box(ink, 0, 0.82 - j * 0.027, 0.89 + j * 0.082, 0.54, 0.05, 0.037, 0.21)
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
        r.cyl(paint, 0, i * 0.145 + 0.046, 0, 0.15, 0.038)
        r.cyl(chrome, 0, i * 0.145 + 0.068, 0, 0.067, 0.03)
        r.box(ink, 0, i * 0.145 + 0.086, 0, 0.085, 0.01, 0.019)
      }
      const disc = r.end()
      disc.position.set(side * 1.065, 0.37, z * 1.675)
      rollers.push(disc)
      const b = batch(root, { roughness: 0.52, metalness: 0.25, envMapIntensity: 1.0 })
      b.cyl(rubber, 0, 0, 0, 0.335, 0.371, 0, Math.PI / 2, 24)
      b.cyl(rim, side * 0.189, 0, 0, 0.239, 0.02, 0, Math.PI / 2)
      b.cyl(ink, side * 0.201, 0, 0, 0.182, 0.015, 0, Math.PI / 2)
      for (let i = 0; i < 3; i++) b.box(rim, side * 0.213, 0, 0, 0.025, 0.418, 0.046, (i * Math.PI) / 3)
      b.cyl(chrome, side * 0.23, 0, 0, 0.065, 0.025, 0, Math.PI / 2)
      b.box(paper, side * 0.187, 0.29, 0, 0.01, 0.035, 0.072)
      const tire = b.end()
      tire.position.set(x, 0.335, z * 1.026)
      wheels.push(tire)
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 0.83
    box(trim, side * 0.35, 0.154, 0, 0.19, 0.037, 1.29)
    if (shell === 1) {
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
      )
    } else
      for (const z of [-1, 1]) {
        const w = shell === 2 ? 0.31 : 0.235
        mold(
          paint,
          [
            [z * 1.52, x, w * 0.82, 0.37, 0.51],
            [z * 1.31, x, w, 0.67, shell === 2 ? 0.925 : 0.79],
            [z * 0.84, x, w, 0.717, shell === 2 ? 0.951 : 0.8],
            [z * 0.61, x * 0.91, w * 0.85, 0.57, 0.72],
            [z * 0.39, x * 0.8, 0.14, 0.39, 0.55],
          ],
          true,
        )
        if (shell === 2)
          for (let j = 0; j < 3; j++) box(ink, x, 0.96, z * (0.94 + j * 0.093), 0.26, 0.034, 0.048)
      }
    box(paper, x, 0.52, -1.496, 0.29, 0.034, 0.083, -0.74)
    for (let j = 0; j < 3; j++)
      box(ink, side * 0.869, 0.503, j * 0.123 - 0.16, 0.195, 0.05, 0.058, 0, side * 0.25)
    box(paint, side * 0.45, 0.845, 1.286, 0.099, 0.53, 0.154, 0.34)
    box(paint, side * 1.04, 1.126, 1.32, 0.071, 0.27, 0.49, -0.08)
    box(trim, side * 1.08, 1.124, 1.32, 0.014, 0.05, 0.28, -0.08)
    cyl(chrome, side * 0.487, 0.5, -1.49, 0.042, 0.041)
  }
  box(shell === 1 ? trim : paint, 0, 1.106, 1.324, 2.1, 0.093, 0.404, -0.1)
  if (setup.decal !== 2) box(shell === 1 ? paint : trim, 0, 1.164, 1.37, 2, 0.02, 0.133, -0.1)
  if (shell === 2) box(ink, 0, 0.973, 1.51, 2, 0.055, 0.16)
  end()

  // Twin Skyline GT-R style glowing round LED tail lights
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

  // Fiery Boost afterburner glow bar & dual exhaust cones
  const glowMat = new T.MeshBasicMaterial({ color: '#ff6a1a' })
  const glow = mesh(root, new T.BoxGeometry(0.68, 0.11, 0.12), glowMat)
  glow.position.set(0, 0.44, 1.69)
  const coneGeo = new T.ConeGeometry(0.14, 0.65, 10)
  coneGeo.rotateX(Math.PI / 2)
  for (const side of [-0.26, 0.26]) {
    const flame = new T.Mesh(coneGeo, new T.MeshBasicMaterial({ color: '#ffdd66', transparent: true, opacity: 0.88 }))
    flame.position.set(side, 0, 0.34)
    glow.add(flame)
  }

  // Soft radial contact shadow
  const shadow = mesh(
    root,
    new T.PlaneGeometry(2.85, 4.45),
    new T.MeshBasicMaterial({ map: getSoftShadowTex(), transparent: true, opacity: 0.78, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0.06, 0.045, 0.04)
  return { root, body, wheels, rollers, glow, shadow, tailMat }
}
