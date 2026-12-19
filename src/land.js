import * as T from 'three'
import {
  paint,
  group,
  bake,
  ball,
  cyl,
  pole,
  box,
  shadow,
  pi,
  wood,
  dark,
  light,
  red,
  white,
  yellow,
  rnd,
  pick,
} from './art.js'
export function terrain(scene) {
  const tex = paint(2048, 2048, (c, W) => {
    c.scale(W / 64, W / 64)
    c.translate(32, 19)
    c.fillStyle = '#9fcb56'
    c.fillRect(-32, -19, 64, 64)
    const dot = (x, z, r, h, color) => {
      c.beginPath()
      c.ellipse(x, z, r, h, 0, 0, pi * 2)
      c.fillStyle = color
      c.fill()
    }
    for (let i = 0; i < 3600; i++)
      dot(
        rnd() * 60 - 30,
        rnd() * 59 - 16,
        0.25 + rnd() * 1.8,
        0.23 + rnd(),
        pick(['#5897352b', '#fff76520', '#43963e26']),
      )
    function road(x, z, w, h) {
      for (let n = 4; n >= 0; n--) {
        c.beginPath()
        c.roundRect(x - 0.11 * n, z - 0.11 * n, w + 0.22 * n, h + 0.22 * n, 0.84)
        c.fillStyle = ['#e9be7b', '#e3b56b', '#ceb562', '#b8b554', '#aaba4f'][n]
        c.fill()
      }
      for (let i = 0; i < 55 * (w + h); i++) {
        const a = rnd(),
          b = rnd(),
          s = rnd() < 0.5
        dot(
          x + (s ? a : Math.round(a)) * w,
          z + (s ? Math.round(b) : b) * h,
          0.1 + rnd() * 0.36,
          0.07 + rnd() * 0.29,
          pick(['#e9bf77aa', '#dcc16f7a', '#aaba4670']),
        )
      }
    }
    for (const z of [0, 13, 26]) for (const x of [-14, 0, 14]) road(x - 4.68, z - 2.55, 9.36, 7.6)
    road(-5.8, 8.9, 11.5, 8.35)
    for (const x of [-7, 7]) road(x - 1.42, -7, 2.84, 45)
    for (const z of [4.75, 17.75, 30.75]) road(-28, z - 1.47, 56, 2.94)
    for (let i = 0; i < 22000; i++)
      dot(
        rnd() * 54 - 27,
        rnd() * 49 - 11,
        rnd() ** 3 * 0.67 + 0.028,
        rnd() ** 4 * 0.29 + 0.024,
        pick(['#ffefb02a', '#ffed9b21', '#99312513', '#87381c0d']),
      )
    for (let i = 0; i < 14000; i++)
      dot(rnd() * 50 - 25, rnd() * 43 - 8, rnd() * 0.077 + 0.02, 0.036, pick(['#fff3aa66', '#763b2133']))
  })
  const m = new T.Mesh(new T.PlaneGeometry(64, 64), new T.MeshLambertMaterial({ map: tex }))
  m.rotation.x = -pi / 2
  m.position.z = 13
  scene.add(m)
  m.receiveShadow = true
}
export function plant(p, x, z, pot = false, y = 0) {
  if (pot) {
    cyl(p, 0xbd5735, x, y + 0.21, z, 0.34, 0.42, 1.42)
    cyl(p, 0xea8350, x, y + 0.39, z, 0.53, 0.102)
    y += 0.4
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = 0.13 + rnd() * 0.21
    const l = ball(
      p,
      pick([0x33884b, 0x74b635, 0xa7ce39, 0x41964a]),
      x + Math.sin(a) * r * 0.59,
      y + r * 0.51,
      z + Math.cos(a) * r * 0.59,
      0.155,
      r * 1.65,
      0.111,
      6,
    )
    l.rotation.set(i * 0.17, a, 0, 'YXZ')
  }
  if (rnd() > 0.36)
    for (let i = 0; i < 3; i++) {
      const a = x + rnd() * 0.34 - 0.17,
        b = z + rnd() * 0.31 - 0.155
      ball(p, pick([white, red, yellow, 0xfd6991]), a, y + 0.337, b, 0.139, 0.122, 0.148, 6)
      ball(p, yellow, a, y + 0.393, b, 0.062, 0.041, 0.06, 5)
    }
}
export function palm(p, x, z, s) {
  const g = group(p, x, 0, z)
  g.scale.setScalar(s)
  for (let i = 0; i < 13; i++)
    cyl(g, i % 2 ? wood : 0xb77545, i * 0.033, 0.152 + i * 0.301, 0, 0.312, 0.34, 0.85, 8).rotation.z =
      -0.11
  for (let i = 0; i < 11; i++) {
    const a = group(g, 0.42, 3.94, 0)
    a.rotation.y = i * 2.4
    a.rotation.x = (i % 3) * 0.34 - 0.33
    for (let j = 0; j < 6; j++) {
      const b = box(
        a,
        j % 2 ? 0x449947 : 0x65ac3d,
        0,
        j * 0.39 - j * j * 0.081,
        j * 0.366,
        0.62 * Math.sin(0.31 + j * 0.488),
        0.089,
        0.58,
      )
      b.rotation.x = Math.atan((j * 0.162 - 0.39) / 0.366)
    }
    ball(a, 0xb18c38, 0, -0.23, 0.26, 0.29, 0.43, 0.29, 7)
  }
}
export function tree(scene, x, z, s, block, hide) {
  const g = group(scene, x, 0, z)
  g.scale.setScalar(s)
  shadow(g, 0, 0, 3.9, 3.4)
  cyl(g, wood, 0, 1.2, 0, 0.62, 2.4, 0.51, 9)
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4
    pole(g, wood, [0, 1, 0], [Math.sin(a) * 1.1, 2.74, Math.cos(a) * 1.1], 0.29, 0.41)
    pole(g, dark, [0, 0.56, 0], [Math.sin(a) * 0.6, 0.04, Math.cos(a) * 0.6], 0.22, 0.62)
  }
  const leaves = [0x328448, 0x509e32, 0x86b83a, 0xb3ce44]
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4,
      k = Math.floor(i / 7),
      r = 1.47 - k * 0.57,
      l = 0.99 + rnd() * 0.35
    const X = Math.sin(a) * r,
      Y = 2.5 + 0.67 * k + rnd() * 0.52,
      Z = Math.cos(a) * r
    ball(g, leaves[k + (rnd() > 0.5 ? 1 : 0)], X, Y, Z, l * 1.33, l, l * 1.36, 7)
    for (let j = 0; j < 2; j++)
      ball(g, leaves[k + 1], X + rnd() - 0.5, Y + 0.44, Z + rnd() - 0.5, 0.36, 0.21, 0.31, 5)
  }
  bake(g)
  hide(g, 2 * s, 5 * s)
  block(x, z, 0.7 * s, 0.72 * s)
}
export function fence(p, x, z, len, block) {
  for (const h of [0.29, 0.63]) box(p, 0xbb773f, x, h, z, len, 0.139, 0.105)
  for (let i = 0; i <= Math.round(len / 0.42); i++) {
    const a = x - len / 2 + (len * i) / Math.round(len / 0.42)
    cyl(p, light, a, 0.425, z, 0.159, 0.85 + rnd() * 0.13, 1, 7)
    cyl(p, wood, a, 0.644, z, 0.178, 0.046, 1, 7)
  }
  block(x, z, len + 0.12, 0.17)
}
export function garden(scene, block, hide, detail) {
  for (const z of [-4, 9, 22, 35]) {
    for (const x of [-14, 0, 14]) {
      const g = group(scene, 0, 0, z)
      for (const s of [-1, 1]) {
        const X = x + 5.25 * s
        if (z !== 9 || x !== 0) palm(g, X, -0.5, 0.8 + rnd() * 0.52)
        if (z !== 9 || x !== 0) block(X, z - 0.5, 0.45, 0.45)
        tree(scene, X, z + (z === 22 || x === -14 ? 2.6 : 4.4), 0.65 + rnd() * 0.24, block, hide)
        for (let i = 0; i < 7; i++) plant(g, X + rnd() * 0.81 - 0.43, 1 + rnd() * 6)
        if (z < 35) fence(g, x + s * 3.97, z + 6.59, 2.24, block)
        if (z < 35) for (let i = 0; i < 7; i++) plant(g, x + s * (2.8 + i * 0.36), 6.93)
      }
      if (z < 35) {
        const a = x - 5.52
        cyl(g, 0x66554b, a, 2.68, 6, 0.157, 5.36, 0.69)
        block(a, z + 6, 0.17, 0.17)
        box(g, dark, a, 5, 6, 0.152, 0.103, 1.09)
        for (const d of [-0.43, 0.42]) {
          cyl(g, inkColor, a, 5.16, 6 + d, 0.132, 0.25)
          for (let j = 0; j < 8; j++) {
            const pt = (u) => [a + u * 14, 5.26 - Math.sin(u * pi) * 0.91, 6 + d]
            pole(g, inkColor, pt(j / 8), pt((j + 1) / 8), 0.026)
          }
        }
      }
      bake(g)
    }
  }
  for (let x = -24; x <= 24; x += 3.7) for (const z of [-9, 37]) tree(scene, x, z, 1.3, block, hide)
  for (let z = -6; z <= 34; z += 4) for (const x of [-23, 23]) tree(scene, x, z, 1.2, block, hide)
  const extra = group(scene)
  for (let i = 0; i < 1900; i++) {
    const x = rnd() * 43 - 21,
      z = rnd() * 38 - 5
    if (Math.abs(Math.abs(x) - 7) < 1.6 || (Math.abs(x) < 5 && z > 9 && z < 16)) continue
    if (Math.abs(((z + 13) % 13) - 4.75) < 1.52) continue
    if (Math.abs(((x + 35) % 14) - 7) < 4.68) continue
    for (let j = -1; j <= 1; j++)
      cyl(
        extra,
        pick([0x80b330, 0x81b843, 0xc4d842]),
        x + j * 0.081,
        0.069,
        z,
        0.089,
        0.15 + rnd() * 0.17,
        0,
        4,
      ).rotation.z = j * 0.56
  }
  bake(extra, false)
  detail.push(extra)
}
const inkColor = 0x3a3541
