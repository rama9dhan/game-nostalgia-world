import {
  group,
  tile,
  bake,
  box,
  ball,
  cyl,
  pole,
  hoop,
  sign,
  shadow,
  crate,
  bucket,
  stool,
  jar,
  bottle,
  wood,
  dark,
  light,
  white,
  red,
  yellow,
  blue,
  teal,
  ink,
  pi,
  pick,
  rnd,
} from './art.js'
import { plant } from './land.js'
import { games, zones } from './registry.js'
const colors = [red, teal, yellow, blue, 0xf98746]
function roof(p, w, d, h, tint = 0) {
  const tiles = [
    [0xac3b28, 0xd75530, 0xd8693d],
    [0x1b6877, 0x307c81, 0x459294],
    [0x873a2c, 0xab4938, 0xc15733],
  ][tint]
  for (const side of [-1, 1]) {
    const angle = 0.46
    const g = group(p, 0, h, 0)
    g.rotation.x = side * angle
    const length = d * 0.56
    tile(box(g, 0xc5a28a, 0, 0, side * length * 0.5, w, 0.17, length), 2)
    for (let i = 0; i < w / 0.235; i++) {
      const x = i * 0.235 - w / 2 + 0.11
      pole(g, pick([0x97503b, 0x874131, 0x914932]), [x, 0.07, 0], [x, 0.07, side * length], 0.064, 1, 5)
      box(g, wood, x, -0.12, side * (length - 0.23), 0.068, 0.12, 0.55)
    }
    box(g, dark, 0, -0.12, side * length, w + 0.1, 0.196, 0.17)
    box(g, light, 0, -0.092, side * (length + 0.088), w + 0.15, 0.066, 0.065)
    // Eaves rain-gutter lip along front/back roof edge
    cyl(g, 0x7a7672, 0, -0.16, side * (length + 0.12), 0.065, w + 0.14, 1, 6).rotation.z = pi / 2
  }
  pole(p, tiles[0], [-w * 0.52, h + 0.2, 0], [w * 0.52, h + 0.2, 0], 0.366)
  // Ridge cap joints
  for (let i = -3; i <= 3; i++) cyl(p, tiles[1], i * (w * 0.14), h + 0.2, 0, 0.39, 0.055, 1, 8).rotation.z = pi / 2
}
function windowAt(g, x, y, z) {
  box(g, dark, x, y, z, 1.61, 1.35, 0.13)
  for (let i = -1; i < 2; i++)
    for (const k of [-1, 1])
      box(g, k > 0 ? 0x4e615f : 0x373a36, x + 0.495 * i, y + k * 0.3, z + 0.079, 0.43, 0.51, 0.06)
  // Window sill with under-sill corbel brackets + upper drip cap
  box(g, wood, x, y - 0.689, z + 0.04, 1.79, 0.104, 0.26, 0.03)
  box(g, dark, x, y + 0.71, z + 0.05, 1.84, 0.08, 0.2, 0.02)
  for (const s of [-1, 1]) {
    box(g, dark, x + s * 0.72, y - 0.8, z + 0.04, 0.1, 0.14, 0.18)
    box(g, teal, x + s * 0.994, y, z, 0.34, 1.41, 0.135)
    for (let i = 0; i < 6; i++)
      box(g, 0x588072, x + s * 0.994, y - 0.493 + i * 0.19, z + 0.079, 0.29, 0.09, 0.056)
    // Shutter hinges
    for (const hy of [-0.42, 0.42]) box(g, ink, x + s * 0.83, y + hy, z + 0.075, 0.08, 0.04, 0.03)
  }
}
function stand(g, x, y, z, w, d) {
  box(g, wood, x, y, z, w, 0.114, d, 0.05)
  for (const i of [-1, 1]) {
    for (const j of [-1, 1])
      box(g, dark, x + i * (w * 0.5 - 0.128), y * 0.5, z + j * (d * 0.5 - 0.128), 0.109, y, 0.109)
    // Lower stretcher bar for authentic joinery
    pole(
      g,
      dark,
      [x + i * (w * 0.5 - 0.13), y * 0.26, z - (d * 0.5 - 0.13)],
      [x + i * (w * 0.5 - 0.13), y * 0.26, z + (d * 0.5 - 0.13)],
      0.048,
    )
  }
  pole(g, dark, [x - (w * 0.5 - 0.13), y * 0.26, z], [x + (w * 0.5 - 0.13), y * 0.26, z], 0.046)
}
function stock(g, z, toys) {
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 3; j++) {
      const x = i * 0.54,
        y = 0.89 + j * 0.53
      box(g, wood, x, y, z, 0.54, 0.085, 0.59)
      const col = pick(colors)
      if ((i + j) % 3 === 0) {
        cyl(g, col, x, y + 0.21, z, 0.267, 0.319, 0.94)
        cyl(g, white, x, y + 0.21, z, 0.27, 0.118, 0.96)
        cyl(g, red, x, y + 0.387, z, 0.239, 0.048)
      } else if ((i - j) % 3 === 0) {
        for (const s of [-1, 1]) {
          cyl(g, col, x + 0.109 * s, y + 0.163, z, 0.149, 0.241)
          cyl(g, col, x + 0.109 * s, y + 0.309, z, 0.15, 0.067, 0.49)
          cyl(g, col, x + 0.109 * s, y + 0.374, z, 0.074, 0.091)
          cyl(g, yellow, x + 0.109 * s, y + 0.426, z, 0.083, 0.031)
          cyl(g, white, x + 0.109 * s, y + 0.173, z, 0.155, 0.081)
        }
      } else {
        box(g, col, x, y + 0.215, z, 0.41, 0.36, 0.29, 0.092)
        ball(g, toys ? 0xdbc57f : white, x, y + 0.25, z + 0.145, 0.183, 0.122, 0.047)
      }
      if (toys) ball(g, pick(colors), x, y + 0.215, z + 0.15, 0.176)
    }
}
function building(scene, v, block, hide) {
  const { x, z, id } = v
  const g = group(scene, x, 0, z - 4.17),
    w = id === 'school' ? 9.92 : id === 'home' ? 7.85 : 9.18
  const col =
    { home: 0xece1c6, school: white, post: 0xffd78e, club: 0x86c9ba, toys: 0xffbf64, shop: 0xdcbf93 }[id] ||
    white
  tile(box(g, col, 0, 1.55, 0, w, 3.1, 3.76), 4)
  for (const s of [-1, 1]) {
    const side = group(g, (s * w) / 2, 0, 0)
    side.rotation.y = (s * pi) / 2
    windowAt(side, 0, 1.66, 0)
    for (let i = 0; i < 12; i++) box(side, wood, 0, 3.09 + i * 0.09, 0.025, 3.85 - i * 0.31, 0.09, 0.08)
    const lattice = group(g, s * w * 0.26, 1.65, -1.91)
    lattice.rotation.y = pi
    windowAt(lattice, 0, 0, 0)
  }
  // Rain downspout pipe along right front wall corner
  cyl(g, 0x6f7372, w / 2 + 0.05, 1.55, 1.88, 0.075, 3.08, 1, 7)
  for (const hy of [0.65, 1.65, 2.65]) box(g, ink, w / 2 + 0.03, hy, 1.88, 0.11, 0.04, 0.1)
  for (let j = 0; j < 4; j++) box(g, dark, 0, 2.85 - j * 0.063, 1.912, w - 0.25, 0.032, 0.055)
  for (let j = 0; j < 4; j++)
    box(g, wood, -w * 0.48 + j * w * 0.32, 2.77, 2.87, 0.087, 0.094, 1.87).rotation.x = 0.18
  if (id === 'shop' || id === 'home' || id === 'school') {
    const antenna = group(g, w * 0.27, 3.71, -1.11)
    cyl(antenna, ink, 0, 0.98, 0, 0.029, 2.48)
    pole(antenna, ink, [-0.83, 2.22, 0], [0.73, 2.22, 0], 0.029)
    for (let i = 0; i < 7; i++) box(antenna, ink, i * 0.227 - 0.78, 2.22, 0, 0.017, 0.017, 1 - i * 0.095)
  }
  tile(box(g, id === 'school' ? red : 0x897263, 0, 0.38, 0, w + 0.04, 0.76, 3.81), 4)
  box(g, 0xe5ba85, 0, 0.14, 0, w + 0.2, 0.28, 4)
  for (const s of [-1, 1]) {
    box(g, wood, s * (w / 2 - 0.04), 1.6, 1.95, 0.22, 3.2, 0.22)
    box(g, wood, s * (w / 2 - 0.1), 1.6, 3.74, 0.18, 3.2, 0.18)
    block(x + s * (w / 2 - 0.1), z - 0.43, 0.19, 0.19)
    const colPos = s * (w / 2 - 0.1)
    for (const y of [0.24, 0.45, 2.27, 2.49]) {
      box(g, y > 1 ? light : dark, colPos, y, 3.74, 0.279, 0.097, 0.28, 0.16)
    }
    pole(g, wood, [colPos, 2.18, 3.74], [colPos - s * 0.69, 2.87, 3.74], 0.117)
    pole(g, wood, [colPos, 2.18, 3.74], [colPos, 2.92, 3], 0.117)
    plant(g, s * (w / 2 - 0.52), 3.64, true, 0.09)
    // Lush climbing woodland ivy wrapping porch pillars (Critterz vibe!)
    for (let v = 0; v < 5; v++) {
      const vy = 0.65 + v * 0.46
      const va = v * 1.45 + s
      ball(g, v % 2 ? 0x3d6e2e : 0x5c8f38, colPos + Math.cos(va) * 0.12, vy, 3.74 + Math.sin(va) * 0.12, 0.16, 0.14, 0.16, 6)
    }
    // Warm hanging paper lantern under porch eave
    pole(g, dark, [colPos - s * 0.35, 2.86, 3.68], [colPos - s * 0.35, 2.48, 3.68], 0.014)
    ball(g, 0xffe08c, colPos - s * 0.35, 2.36, 3.68, 0.24, 0.3, 0.24, 8)
    cyl(g, dark, colPos - s * 0.35, 2.51, 3.68, 0.14, 0.04, 1, 8)
    cyl(g, dark, colPos - s * 0.35, 2.21, 3.68, 0.13, 0.04, 1, 8)
  }
  // Cheerful miniature bunting pennants strung gently under the porch eave
  const buntCols = [red, yellow, teal, white, 0xf28c42]
  for (let b = 0; b < 7; b++) {
    const u = (b + 1) / 8
    const bx = -w * 0.42 + u * w * 0.84
    const sag = Math.sin(u * pi) * 0.24
    cyl(g, buntCols[b % buntCols.length], bx, 2.74 - sag, 3.75, 0.16, 0.19, 0.03, 3).rotation.x = pi
  }
  block(x, z - 4.17, w + 0.18, 3.97)
  box(g, 0xbba38b, 0, 0.021, 2.99, w + 0.23, 0.079, 2.42)
  for (let i = 0; i < w; i++) box(g, 0xc08d68, i - w / 2, 0.063, 3, 0.023, 0.008, 2.38)
  roof(g, w + 0.84, 4.6, 4.2, id === 'club' ? 1 : id === 'post' ? 2 : 0)
  const porch = group(g, 0, 3.055, 2.671)
  porch.rotation.x = 0.18
  for (let i = 0; i < 18; i++) {
    const color = id === 'toys' ? (i % 2 ? white : blue) : id === 'shop' ? 0x815842 : 0x874d36
    tile(
      box(
        porch,
        id === 'toys' ? color : 0xc6afa0,
        ((i - 8.5) * (w + 0.44)) / 18,
        0,
        0,
        (w + 0.44) / 18,
        0.124,
        1.829,
      ),
      id === 'toys' ? 0 : 2,
    )
    const u = ((i - 8.5) * (w + 0.44)) / 18
    if (['shop', 'toys', 'post'].includes(id)) {
      const fabric = id === 'shop' ? (i % 2 ? 0xffe3a2 : 0xc74727) : color
      box(porch, fabric, u, -0.175, 0.952, (w + 0.44) / 18, 0.201, 0.072)
      ball(porch, fabric, u, -0.26, 0.952, (w + 0.44) / 18, 0.236, 0.067, 9)
      box(porch, white, u, -0.223, 0.993, (w + 0.44) / 18, 0.027, 0.018)
    }
    box(porch, color, ((i - 8.5) * (w + 0.44)) / 18, -0.083, 0.914, (w + 0.44) / 18, 0.195, 0.063, 0.113)
  }
  if (id === 'home' || id === 'school' || id === 'cottage') {
    for (const i of [-1, 1]) windowAt(g, i * w * 0.289, 1.67, 1.936)
    box(g, dark, 0, 1.256, 1.93, 1.478, 2.512, 0.153)
    if (id !== 'home') {
      for (let i = -2; i <= 2; i++) box(g, wood, i * 0.248, 1.24, 2.037, 0.232, 2.306, 0.076)
      ball(g, yellow, 0.43, 1.14, 2.127, 0.127)
    } else block(0, -1.55, 1.29, 0.87)
    for (let i = -2; i <= 2; i++) box(g, ink, 0.22 * i, 2.66, 1.96, 0.16, 0.16, 0.121)
    if (id === 'home') {
      box(g, wood, -3, 0.374, 2.61, 1.14, 0.625, 1.37)
      box(g, blue, -3, 0.71, 2.61, 1.15, 0.19, 1.37, 0.16)
      box(g, white, -3, 0.827, 2.18, 0.83, 0.21, 0.44, 0.28)
      box(g, ink, 3, 1.12, 2.56, 0.92, 0.764, 0.72, 0.12)
      box(g, 0x759c9d, 3, 1.12, 2.926, 0.71, 0.59, 0.128, 0.24)
      box(g, wood, 3, 0.461, 2.56, 1.13, 0.751, 0.82)
      // Lived-in front porch: rubber flip-flops (sandal jepit) & leaning broom against wall
      for (const s of [-1, 1]) {
        box(g, blue, -1.02 + s * 0.09, 0.08, 2.25, 0.11, 0.025, 0.24, 0.04).rotation.y = s * 0.14
        box(g, white, -1.02 + s * 0.09, 0.1, 2.27, 0.09, 0.02, 0.04)
      }
      pole(g, wood, [1.55, 0.16, 2.08], [1.72, 1.35, 1.95], 0.032)
      box(g, 0xb89660, 1.54, 0.15, 2.1, 0.24, 0.18, 0.07, 0.03)
      for (const s of [-1, 1]) block(x + s * 3, z - 1.56, 1.16, 1.31)
    }
  } else {
    box(g, dark, 0, 1.62, 1.958, 6.58, 2.28, 0.12)
    if (['shop', 'toys'].includes(id)) stock(g, 2.223, id === 'toys')
    if (id === 'shop') {
      tile(box(g, 0xe8c199, 1, 0.487, 2.872, 4, 0.82, 0.84), 1)
      for (let k = 0; k < 3; k++) box(g, dark, 1, 0.14 + 0.35 * k, 3.31, 4, 0.045, 0.06)
      sign(g, 'ES LILIN   Rp 500', 0.87, 0.53, 3.46, 1.43, 0.39, white, red)
      // Hand-painted menu plaque & layered flyers on Warung side wall
      sign(g, 'KOPI • GORENGAN', -3.65, 1.85, 1.97, 1.18, 0.42, yellow, dark)
      box(g, 0xfff0c2, -3.95, 1.28, 1.93, 0.34, 0.44, 0.015).rotation.z = -0.06
      box(g, 0xf2b59c, -3.62, 1.24, 1.935, 0.32, 0.38, 0.015).rotation.z = 0.05
      // Stacked beverage crates tucked neatly beside the counter (within porch footprint)
      crate(g, 3.45, 0.06, 2.38, red, 0.44, 0.32, 0.36)
      crate(g, 3.48, 0.38, 2.36, blue, 0.44, 0.32, 0.36).rotation.y = 0.12
      bucket(g, -3.65, 0.06, 2.42, teal, 0.92)
      for (let i = 0; i < 6; i++) {
        const a = i * 0.35 - 1.54
        pole(g, ink, [a, 2.81, 3.53], [a, 2.42, 3.53], 0.012)
        ball(g, 0xffca75, a, 2.22, 3.53, 0.31, 0.49, 0.25, 9)
        for (let j = 0; j < 12; j++)
          ball(
            g,
            pick([0xffd695, 0xe5a354, 0xf5bc6b]),
            a + rnd() * 0.19 - 0.095,
            2.05 + rnd() * 0.33,
            3.63,
            0.087,
            0.073,
            0.074,
            5,
          )
        cyl(g, white, a, 2.47, 3.53, 0.102, 0.115, 0.38)
      }
      box(g, wood, 1, 0.923, 2.872, 4.16, 0.142, 0.97)
      // Iconic blue-tin glass kerupuk canister (kaleng kerupuk) + es lilin cooler box!
      box(g, 0x2a7ab0, -0.35, 1.24, 2.86, 0.44, 0.52, 0.44, 0.03)
      box(g, 0xd8f0ff, -0.35, 1.24, 3.09, 0.34, 0.38, 0.02)
      for (let kc = 0; kc < 4; kc++) ball(g, 0xfff0c8, -0.43 + (kc % 2) * 0.16, 1.14 + Math.floor(kc / 2) * 0.17, 3.07, 0.14, 0.14, 0.05, 8)
      cyl(g, 0x2a7ab0, -0.35, 1.54, 2.86, 0.24, 0.08, 1, 10)
      box(g, 0x2e86de, -2.55, 0.34, 2.68, 0.92, 0.56, 0.58, 0.05)
      box(g, white, -2.55, 0.64, 2.68, 0.96, 0.08, 0.62, 0.03)
      sign(g, 'ES LILIN', -2.55, 0.36, 2.98, 0.74, 0.22, white, 0x2e86de)
      // Thermos flask & extra snack jar on counter end
      cyl(g, red, -0.82, 1.22, 2.78, 0.19, 0.44, 0.92, 10)
      cyl(g, white, -0.82, 1.46, 2.78, 0.14, 0.09, 0.85, 10)
      for (let j = 0; j < 4; j++) {
        const a = 1.033 + j * 0.4
        cyl(g, white, a, 1.17, 3.29, 0.166, 0.31, 1.18)
        cyl(g, [red, teal, yellow, blue][j], a, 1.19, 3.29, 0.184, 0.145, 1.08)
        pole(g, red, [a, 1.306, 3.29], [a + 0.036, 1.57, 3.29], 0.02)
      }
      block(x + 1, z - 1.29, 4, 0.9)
      for (let i = 0; i < 9; i++) {
        cyl(g, i < 4 ? 0xf3ac53 : pick(colors), i * 0.357 - 0.54, 1.229, 3, 0.249, 0.47)
        cyl(g, red, i * 0.357 - 0.54, 1.479, 3, 0.262, 0.068)
      }
      for (const i of [-3, -2.48, 2.55, 3, 3.43])
        for (let j = 0; j < 5; j++) {
          box(g, pick(colors), i, 2.547 - j * 0.32, 3.39, 0.344, 0.367, 0.094, 0.12).rotation.z = rnd() * 0.22
          ball(g, yellow, i, 2.559 - j * 0.32, 3.443, 0.211, 0.131, 0.04)
        }
    }
    if (id === 'post') {
      stand(g, 0, 0.49, 2.48, 6.5, 0.76)
      block(x, z - 1.7, 6.5, 0.8)
      cyl(g, light, 3.81, 1.92, 3.735, 0.33, 1.27)
      box(g, dark, 3.81, 1.91, 3.9, 0.07, 0.87, 0.032)
      // Kentongan wooden striker hanging beside the bamboo drum + thermos & cups on bench
      pole(g, wood, [3.55, 1.65, 3.74], [3.55, 2.18, 3.74], 0.048)
      cyl(g, teal, 2.2, 0.76, 2.48, 0.18, 0.4, 0.92, 10)
      cyl(g, white, 2.2, 0.98, 2.48, 0.13, 0.08, 0.85, 10)
      for (let k = 0; k < 2; k++) cyl(g, white, 1.82 + k * 0.18, 0.62, 2.52, 0.1, 0.13, 1.1, 8)
      sign(g, 'JADWAL  •  RT 03', 0, 1.86, 2.066, 1.7, 0.74, white, dark)
      box(g, 0xf7e7be, -1.45, 1.84, 1.94, 0.42, 0.56, 0.015).rotation.z = 0.04
      box(g, 0xd8ebe4, 1.45, 1.78, 1.94, 0.38, 0.48, 0.015).rotation.z = -0.05
    }
  }
  if (id === 'school') {
    // SD Tunas Jaya: Colorful Papan Mading Sekolah + hanging iron school bell on porch post
    box(g, wood, -2.4, 1.82, 1.96, 1.65, 1.02, 0.08, 0.03)
    box(g, 0x2d6a4f, -2.4, 1.82, 2.01, 1.5, 0.88, 0.02)
    for (let m = 0; m < 6; m++) {
      const mx = -2.85 + (m % 3) * 0.45
      const my = 2.0 - Math.floor(m / 3) * 0.38
      box(g, [white, 0xffeaa7, 0xffcccc, 0xc7ecee, 0xdff9fb, 0xf6e58d][m], mx, my, 2.03, 0.32, 0.26, 0.015).rotation.z = (m % 2 ? 0.06 : -0.05)
    }
    sign(g, 'MADING SD', -2.4, 2.42, 2.02, 1.25, 0.24, red, white)
    // Iron school bell hanging from right porch beam
    pole(g, ink, [3.3, 2.9, 3.65], [3.3, 2.42, 3.65], 0.018)
    cyl(g, 0x9aa5b1, 3.3, 2.26, 3.65, 0.22, 0.34, 0.65, 10)
    ball(g, yellow, 3.3, 2.08, 3.65, 0.075)
  }
  const names = {
    home: 'No. 05',
    shop: 'WARUNG BU SARI',
    post: 'POS RONDA',
    toys: 'TOKO MAINAN',
    club: 'ARENA CERIA',
    school: 'SD TUNAS JAYA',
  }
  if (id !== 'home' && id !== 'cottage')
    sign(
      g,
      names[id],
      0,
      3.26,
      3.75,
      4.96,
      0.812,
      id === 'school' ? white : id === 'shop' ? red : teal,
      id === 'school' ? red : white,
    )
  else if (id === 'home') sign(g, names[id], 0.96, 1.5, 2.1, 0.532, 0.348)
  bake(g)
  hide(g, w / 2 + 0.45, 4.6)
}
function spot(scene, { id, x, z }, block) {
  const g = group(scene, x, 0, z)
  const field = ['kelereng', 'gasing', 'layangan', 'karung'].includes(id),
    fair = ['botol', 'gelang', 'kaleng', 'wadah'].indexOf(id)
  const w = id === 'congklak' || id === 'billiard' || id === 'hockey' ? 2.11 : 1.64
  if (!field) {
    stand(g, 0, 0.66, 0, w, 1.16)
    shadow(g, 0, 0, w * 1.55, 1.97, 0.079)
    block(x, z, w, 1.16)
  }
  if (fair !== -1) {
    // Structural rear posts + diagonal corner braces + side electrical conduit
    for (const s of [-1, 1]) {
      box(g, dark, 1.313 * s, 1.31, -0.47, 0.119, 2.62, 0.13)
      pole(g, wood, [s * 1.24, 1.95, 0.524], [s * 0.82, 2.48, 0.524], 0.044)
      pole(g, dark, [s * 1.24, 2.1, 0.524], [s * 1.24, 2.42, -0.44], 0.046)
    }
    // Electrical wire & small switch box on right post
    pole(g, ink, [1.24, 0.72, 0.45], [1.24, 2.52, 0.45], 0.012)
    box(g, white, 1.19, 1.32, 0.46, 0.09, 0.13, 0.05)

    // Rear lower striped curtain / tarpaulin backdrop (gives booths rich interior depth while leaving upper peek-through)
    const clothCol = [0x6e2720, 0x1e4d48, 0x7d5824, 0x25445c][fair]
    box(g, clothCol, 0, 0.96, -0.52, 2.54, 1.68, 0.05)
    for (let i = -3; i <= 3; i += 2) box(g, colors[fair], i * 0.34, 0.96, -0.49, 0.24, 1.64, 0.025)

    // Interior rear prize shelf stocked with boxed prizes, jars & toys
    box(g, wood, 0, 1.44, -0.36, 2.42, 0.065, 0.28)
    for (let k = -2; k <= 2; k++) {
      const px = k * 0.46
      const pc = colors[(fair + k + 5) % colors.length]
      if ((k + fair) % 2 === 0) {
        box(g, pc, px, 1.63, -0.35, 0.3, 0.3, 0.2, 0.04)
        box(g, white, px, 1.65, -0.24, 0.18, 0.12, 0.02)
      } else {
        jar(g, px, 1.47, -0.35, pc, yellow, 0.26, 0.17)
      }
    }
    // Small plastic stool & storage crate tucked behind the counter
    stool(g, -0.78, 0, -0.28, colors[(fair + 2) % colors.length])
    crate(g, 0.74, 0.02, -0.28, dark, 0.44, 0.3, 0.34)

    // Hanging prize packets strung under the front canopy eaves
    pole(g, ink, [-1.18, 2.15, 0.34], [1.18, 2.15, 0.34], 0.011)
    for (let k = -2; k <= 2; k++) {
      if (k === 0) continue // keep center line of sight clean
      const hx = k * 0.48
      pole(g, ink, [hx, 2.15, 0.34], [hx, 1.98, 0.34], 0.008)
      const prizeCol = colors[(fair + Math.abs(k) + 1) % colors.length]
      box(g, prizeCol, hx, 1.88, 0.34, 0.22, 0.24, 0.07, 0.03).rotation.z = k * 0.06
      ball(g, white, hx, 1.89, 0.38, 0.1, 0.08, 0.025, 6)
    }

    // Counter body & bevelled counter trim
    box(g, colors[fair], 0, 0.378, 0, 2.58, 0.676, 1.148)
    box(g, light, 0, 0.716, 0, 2.67, 0.145, 1.178, 0.03)
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) * 0.226
      box(g, i % 2 ? colors[fair] : 0x954734, u, 0.391, 0.58, 0.211, 0.599, 0.029, 0.054)
      ball(g, i % 2 ? white : colors[fair], u, 2.233, 0.683, 0.245, 0.251, 0.09)
    }
    for (const y of [0.123, 0.646]) box(g, light, 0, y, 0.612, 2.608, 0.052, 0.067)
    for (const s of [-1, 1]) {
      pole(g, wood, [s * 1.24, 0.68, 0.524], [s * 1.24, 2.515, 0.524], 0.067)
      for (let j = 0; j < 4; j++) ball(g, 0xffdb79, s * 1.24, 1.37 + j * 0.26, 0.527, 0.105)
    }
    sign(g, '★  Rp 500  ★', 0, 0.391, 0.633, 1.047, 0.252, white, colors[fair])
    block(x, z, 2.72, 1.15)
    for (let i = 0; i < 8; i++)
      box(g, i % 2 ? white : colors[fair], (i - 3.5) * 0.36, 2.622, -0.26, 0.36, 0.153, 1.91).rotation.x =
        0.25
    sign(g, ['PANCING', 'GELANG', 'KALENG', 'PING PONG'][fair], 0, 2.389, 0.71, 2.12, 0.484, colors[fair])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j <= (fair === 2 ? i : 0); j++) {
        const a = fair === 2 ? (j - i * 0.5) * 0.37 : (i - 1) * 0.615,
          h = 0.793 + (fair === 2 ? 2 - i : 0) * 0.33
        cyl(g, pick(colors), a, h + 0.16, 0, 0.31, 0.32, fair === 3 ? 1.27 : 1)
        if (fair < 2) cyl(g, teal, a, h + 0.443, 0, 0.143, 0.294)
        hoop(g, white, a, h + 0.323, 0, fair === 3 ? 0.2 : 0.155)
      }
    if (id === 'botol') {
      // Detailed bamboo fishing rod + wire hook ring poised over upright bottles
      pole(g, wood, [-0.88, 0.84, 0.36], [-0.15, 1.88, 0.02], 0.028)
      pole(g, white, [-0.15, 1.88, 0.02], [-0.15, 1.44, 0.02], 0.008)
      hoop(g, yellow, -0.15, 1.38, 0.02, 0.08, 0.018, true)
    }
    if (id === 'gelang') {
      // Stacked colorful tossing rings beside the pegged bottles
      const ringCols = [red, yellow, teal, blue, 0xf27e42]
      for (let r = 0; r < 5; r++) hoop(g, ringCols[r], -0.82, 0.82 + r * 0.055, 0.28, 0.18, 0.026)
      hoop(g, yellow, 0.0, 1.02, 0.0, 0.19, 0.028)
    }
    if (id === 'kaleng') {
      // Soft throwing beanbags/balls lined up on counter edge in front of 6-can pyramid
      for (let b = 0; b < 3; b++) ball(g, [red, yellow, white][b], -0.45 + b * 0.45, 0.88, 0.42, 0.15)
    }
    if (id === 'wadah') {
      // Extra prize cups + white/orange ping-pong balls ready to bounce
      for (let b = 0; b < 4; b++) ball(g, b % 2 ? white : 0xff9b38, -0.52 + b * 0.34, 0.86, 0.4, 0.11)
    }
  } else if (field) {
    if (id === 'karung') {
      // Authentic Balap Karung lane: chalk tracks, checkered finish tape, corner poles & cuffed burlap sacks
      for (let i = -1; i <= 1; i++) box(g, white, i * 0.99, 0.015, -1.4, 0.05, 0.019, 4.32)
      for (let i = 0; i < 8; i++) box(g, i % 2 ? red : white, (i - 3.5) * 0.25, 0.027, 0.7, 0.25, 0.021, 0.24)
      for (const s of [-1, 1]) {
        // Start/finish wooden flags
        pole(g, wood, [s * 1.05, 0, 0.7], [s * 1.05, 1.25, 0.7], 0.036)
        box(g, s === 1 ? red : yellow, s * 1.05 + 0.16, 1.12, 0.7, 0.3, 0.18, 0.02)
        // Detailed burlap sack with rolled cuff, twine tie & woven stripes
        cyl(g, 0xc79a64, s * 0.5, 0.36, 0, 0.62, 0.72, 0.92, 12)
        cyl(g, 0xa87a45, s * 0.5, 0.36, 0, 0.635, 0.06, 0.94, 12)
        hoop(g, 0xb88952, s * 0.5, 0.72, 0, 0.295, 0.058)
        cyl(g, dark, s * 0.5, 0.725, 0, 0.51, 0.025, 1, 12)
      }
    } else if (id === 'layangan') {
      // Detailed Indonesian Layangan (diamond kite with bamboo cross-spars, colorful panels, tail bows & kenur spool!)
      pole(g, white, [0, 0.22, 0], [1, 3.12, -1], 0.016)
      const k = group(g, 1, 3.12, -1)
      k.rotation.z = 0.39
      k.rotation.x = -0.26
      // Four vibrant diamond paper panels
      for (let i = 0; i < 4; i++)
        box(k, colors[i], i % 2 ? 0.235 : -0.235, i > 1 ? 0.235 : -0.235, 0, 0.46, 0.46, 0.045)
      // Bamboo cross spars (rangka bambu)
      box(k, wood, 0, 0, 0.03, 0.94, 0.042, 0.028)
      box(k, wood, 0, 0, 0.03, 0.042, 0.94, 0.028)
      // Flowing ribbon tail with alternating paper bows
      for (let i = 0; i < 8; i++) {
        const tx = -0.46 - i * 0.125, ty = -0.44 - i * 0.125
        box(k, i % 2 ? red : white, tx, ty, 0, 0.16, 0.08, 0.03).rotation.z = (i % 2 ? 0.4 : -0.4)
      }
      // Wooden kenur/gelasan spool with wound string on the ground
      cyl(g, wood, 0, 0.22, 0, 0.32, 0.44, 1, 14)
      cyl(g, white, 0, 0.22, 0, 0.34, 0.26, 1, 14)
      for (const y of [0.04, 0.4]) cyl(g, dark, 0, y, 0, 0.39, 0.055, 1, 14)
    } else if (id === 'kelereng') {
      // Authentic Kelereng arena: crisp white chalk ring + inner target circle + glossy swirled glass marbles + shooter gundu + tin can!
      hoop(g, white, 0, 0.024, 0, 1.22, 0.042)
      hoop(g, 0xfff0c8, 0, 0.022, 0, 0.48, 0.022)
      const marbleColors = [0x1e88e5, 0xe53935, 0x43a047, 0xfbc02d, 0x00acc1, 0x8e24aa, 0xf4511e, 0x26a69a, 0x3949ab]
      const marbleSpots = [
        [0, 0], [0.22, 0.12], [-0.22, 0.1], [0.14, -0.22], [-0.18, -0.2],
        [0.42, -0.04], [-0.4, 0.24], [0.06, 0.36], [-0.08, -0.42],
      ]
      for (let i = 0; i < marbleSpots.length; i++) {
        const [mx, mz] = marbleSpots[i]
        const mc = marbleColors[i % marbleColors.length]
        // Glossy glass marble + inner cat's-eye swirl + crisp top specular dot
        ball(g, mc, mx, 0.095, mz, 0.185, 0.185, 0.185, 12)
        ball(g, 0xffffff, mx + 0.025, 0.11, mz - 0.015, 0.11, 0.055, 0.09, 8)
        ball(g, white, mx - 0.036, 0.165, mz + 0.036, 0.048, 0.048, 0.048, 8)
      }
      // Larger prized shooter marble ("gundu") poised at front edge of chalk circle
      ball(g, 0x00bcd4, 0.0, 0.12, 1.04, 0.24, 0.24, 0.24, 14)
      ball(g, 0xffe082, 0.02, 0.13, 1.03, 0.14, 0.07, 0.12, 8)
      ball(g, white, -0.05, 0.21, 1.09, 0.058, 0.058, 0.058, 8)
      // Vintage tin jar holding spare marbles beside the ring
      cyl(g, red, -1.06, 0.16, 0.72, 0.26, 0.32, 1, 12)
      cyl(g, yellow, -1.06, 0.16, 0.72, 0.27, 0.11, 1, 12)
      hoop(g, white, -1.06, 0.32, 0.72, 0.13, 0.02)
    } else {
      // Authentic Indonesian Gasing (traditional turned wooden spinning tops with metal tips, colored stripes & coiled string!)
      hoop(g, white, 0, 0.024, 0, 1.2, 0.04)
      hoop(g, 0xe8c488, 0, 0.021, 0, 0.56, 0.02)
      const gasingSpots = [
        [-0.46, 0.12, red, yellow, 0.16],
        [0.04, -0.18, blue, white, -0.1],
        [0.5, 0.22, teal, 0xffc857, 0.2],
      ]
      for (const [gx, gz, colA, colB, tilt] of gasingSpots) {
        const top = group(g, gx, 0.02, gz)
        top.rotation.z = tilt
        // Steel spinning pin (paku gasing)
        cyl(top, 0xcfd8dc, 0, 0.055, 0, 0.045, 0.11, 0.2, 10)
        // Lower tapered hardwood body
        cyl(top, wood, 0, 0.18, 0, 0.26, 0.16, 0.42, 14)
        // Wide painted belly with decorative racing stripe
        cyl(top, colA, 0, 0.31, 0, 0.34, 0.12, 1.05, 14)
        cyl(top, colB, 0, 0.31, 0, 0.352, 0.036, 1.02, 14)
        // Upper shoulder taper
        cyl(top, light, 0, 0.41, 0, 0.28, 0.09, 0.55, 14)
        // Top knob/stem (kepala gasing)
        cyl(top, dark, 0, 0.5, 0, 0.09, 0.11, 1.15, 12)
        ball(top, colA, 0, 0.56, 0, 0.095, 0.06, 0.095, 10)
      }
      // Coiled hemp launching string (tali gasing) beside the circle
      hoop(g, 0xd9be8c, 0.92, 0.035, 0.72, 0.21, 0.026)
      hoop(g, 0xc7a872, 0.92, 0.06, 0.72, 0.15, 0.022)
    }
  } else if (['air', 'gimbot'].includes(id)) {
    // Detailed 90s/2000s handheld console: Water Ring Toss (Air) & Brick Game (Gimbot)
    const c = id === 'air' ? 0x2a86c8 : 0xd6453a
    box(g, c, 0, 1.06, 0, 0.86, 0.68, 0.21, 0.12)
    box(g, dark, 0, 1.13, 0.092, 0.68, 0.43, 0.04, 0.03)
    box(g, id === 'air' ? 0x9ceeff : 0x9eb87e, 0, 1.13, 0.112, 0.62, 0.37, 0.02)
    if (id === 'air') {
      // Twin water pegs + colorful floating rings + big yellow push buttons
      for (const s of [-1, 1]) {
        pole(g, white, [s * 0.16, 0.96, 0.125], [s * 0.16, 1.24, 0.125], 0.024)
        cyl(g, yellow, s * 0.26, 0.82, 0.115, 0.15, 0.07, 1, 12).rotation.x = pi / 2
      }
      for (let i = 0; i < 6; i++)
        hoop(g, colors[i % colors.length], (i - 2.5) * 0.095, 1.03 + (i % 3) * 0.085, 0.135, 0.046, 0.016, true)
    } else {
      // Classic Brick Game D-pad, action buttons & falling tetromino blocks on LCD
      box(g, yellow, -0.26, 0.83, 0.115, 0.15, 0.055, 0.05)
      box(g, yellow, -0.26, 0.83, 0.115, 0.055, 0.15, 0.05)
      ball(g, yellow, 0.22, 0.85, 0.115, 0.095, 0.095, 0.06)
      ball(g, 0x3b82f6, 0.32, 0.79, 0.115, 0.095, 0.095, 0.06)
      // Tetromino pixel blocks on screen
      for (const [bx, by] of [[-0.08, 1.02], [0, 1.02], [0.08, 1.02], [0, 1.09], [-0.14, 1.22], [-0.07, 1.22], [-0.07, 1.15]])
        box(g, ink, bx, by, 0.128, 0.062, 0.062, 0.015)
    }
  } else if (id === 'bebek') {
    // Detailed Pancing Bebek: round blue water pool + cute yellow ducks with beaks & top hook rings + mini fishing rods!
    cyl(g, 0x2674b8, 0, 0.82, 0, 1.38, 0.24, 1.04, 16)
    cyl(g, 0x62ccf5, 0, 0.92, 0, 1.22, 0.06, 1, 16)
    hoop(g, white, 0, 0.945, 0, 0.65, 0.045)
    for (let i = 0; i < 5; i++) {
      const ang = (i * pi * 2) / 5 + 0.3
      const dx = Math.cos(ang) * 0.34, dz = Math.sin(ang) * 0.32
      ball(g, 0xffd53d, dx, 0.99, dz, 0.2, 0.14, 0.24, 10)
      ball(g, 0xffe066, dx, 1.09, dz + 0.06, 0.13, 0.13, 0.13, 10)
      box(g, 0xf26422, dx, 1.08, dz + 0.14, 0.07, 0.04, 0.08, 0.015)
      hoop(g, white, dx, 1.17, dz + 0.06, 0.028, 0.01, true)
    }
    // Miniature bamboo fishing rod leaning on pool rim
    pole(g, wood, [0.58, 0.78, 0.42], [0.18, 1.56, 0.08], 0.022)
    pole(g, white, [0.18, 1.56, 0.08], [0.18, 1.22, 0.08], 0.008)
  } else if (id === 'buaya') {
    // Detailed Gigit Buaya (Crocodile Dentist): sculpted green croc head, open jaw, pushable white teeth, pink tongue & cartoon eyes!
    box(g, 0x2f8f46, 0, 0.82, 0.04, 0.96, 0.22, 0.88, 0.09)
    // Lower jaw & pink mouth interior
    box(g, 0xd86b7a, 0, 0.93, 0.08, 0.76, 0.05, 0.68, 0.02)
    // Row of white pushable teeth along lower jaw
    for (let i = -3; i <= 3; i++) {
      box(g, white, i * 0.1, 0.98, 0.34 - Math.abs(i) * 0.045, 0.065, 0.09, 0.065, 0.015)
    }
    // Hinged upper snout angled open!
    const jaw = group(g, 0, 0.96, -0.3)
    jaw.rotation.x = -0.52
    box(jaw, 0x39a853, 0, 0.12, 0.36, 0.92, 0.22, 0.82, 0.09)
    for (const s of [-1, 1]) {
      ball(jaw, white, s * 0.26, 0.25, 0.12, 0.18, 0.18, 0.16, 10)
      ball(jaw, ink, s * 0.26, 0.25, 0.19, 0.08, 0.08, 0.06, 8)
      ball(jaw, 0x1d5c2c, s * 0.24, 0.21, 0.66, 0.08, 0.06, 0.08, 8)
    }
  } else if (['beyblade', 'gearclash'].includes(id)) {
    if (id === 'beyblade') {
      // Concave Beyblade stadium with raised colored walls, launch pockets & 2 detailed multi-layer spinning tops
      cyl(g, 0x1e2c42, 0, 0.77, 0, 1.38, 0.12, 1.06, 20)
      cyl(g, 0x2a4568, 0, 0.83, 0, 1.18, 0.04, 1, 20)
      hoop(g, 0x3b82f6, 0, 0.89, 0, 0.66, 0.075)
      hoop(g, yellow, 0, 0.855, 0, 0.34, 0.02)
      for (const [bx, bz, c1, c2] of [[-0.28, 0.08, red, yellow], [0.28, -0.06, 0x0ea5e9, white]]) {
        cyl(g, 0xcfd8dc, bx, 0.88, bz, 0.14, 0.07, 0.35, 10) // spin tip + weight disk
        cyl(g, c1, bx, 0.94, bz, 0.32, 0.06, 1.08, 8) // attack ring
        cyl(g, c2, bx, 0.985, bz, 0.14, 0.04, 1, 8) // bit chip
      }
    } else {
      // Gear Clash / Mini 4WD Tamiya oval track with guardrails & 2 detailed racing cars with rollers & spoilers!
      box(g, 0x2b303a, 0, 0.77, 0, 1.48, 0.08, 0.98, 0.06)
      hoop(g, yellow, 0, 0.83, 0, 0.44, 0.045)
      for (const [cx, cz, col, rot] of [[-0.3, 0.14, red, 0.25], [0.3, -0.14, teal, -2.85]]) {
        const car = group(g, cx, 0.86, cz)
        car.rotation.y = rot
        box(car, col, 0, 0.04, 0, 0.24, 0.1, 0.42, 0.04)
        box(car, white, 0, 0.1, -0.02, 0.14, 0.06, 0.18, 0.03)
        box(car, yellow, 0, 0.11, -0.19, 0.24, 0.04, 0.06) // rear wing spoiler
        for (const sx of [-0.14, 0.14])
          for (const sz of [-0.13, 0.13]) cyl(car, ink, sx, 0.01, sz, 0.08, 0.05, 1, 10).rotation.z = pi / 2
      }
    }
  } else if (id === 'congklak') {
    // Authentic carved Indonesian wooden Papan Congklak: boat-shaped board, 2 big end lumbung, 14 carved holes & cowrie shells!
    box(g, 0xb86624, 0, 0.8, 0, 1.98, 0.16, 0.62, 0.18)
    box(g, 0xd98438, 0, 0.89, 0, 1.9, 0.045, 0.54, 0.12)
    // Two big end storehouses (lumbung)
    for (const s of [-1, 1]) {
      cyl(g, dark, s * 0.78, 0.915, 0, 0.3, 0.03, 1, 14)
      for (let k = 0; k < 3; k++)
        ball(g, k % 2 ? white : 0xf4d8a8, s * 0.78 + (k - 1) * 0.05, 0.94, (k % 2 ? 0.04 : -0.04), 0.068)
    }
    // 7 pairs of carved cups with clustered congklak seeds
    for (let i = -3; i <= 3; i++)
      for (const s of [-1, 1]) {
        const hx = i * 0.19, hz = s * 0.14
        cyl(g, dark, hx, 0.915, hz, 0.15, 0.025, 1, 12)
        ball(g, white, hx - 0.022, 0.938, hz, 0.054)
        ball(g, 0xf2cfa0, hx + 0.024, 0.938, hz + 0.018, 0.052)
      }
  } else if (id === 'sos' || id === 'tutup') {
    box(g, white, 0, 0.76, 0, 1.2, 0.075, 0.88, 0.02)
    if (id === 'tutup') {
      // Jentik Tutup Botol: tabletop flicking ring + colorful serrated metal bottle caps!
      hoop(g, ink, 0, 0.805, 0, 0.36, 0.018)
      const capSpots = [
        [0, 0, red], [-0.22, 0.14, blue], [0.24, -0.1, yellow], [-0.14, -0.22, teal], [0.16, 0.2, 0xf27e42],
      ]
      for (const [cx, cz, cc] of capSpots) {
        cyl(g, cc, cx, 0.822, cz, 0.13, 0.042, 1.08, 12)
        cyl(g, white, cx, 0.845, cz, 0.085, 0.008, 1, 10)
      }
    } else {
      // SOS notebook grid + blue gridlines + inked marks + detailed yellow pencil with pink eraser!
      for (let i = 0; i < 6; i++) box(g, 0x6ba4d9, 0, 0.803, i * 0.13 - 0.32, 1.04, 0.01, 0.014)
      for (let j = 0; j < 7; j++) box(g, 0x6ba4d9, j * 0.15 - 0.45, 0.803, 0, 0.014, 0.01, 0.72)
      hoop(g, red, -0.15, 0.812, -0.06, 0.045, 0.012)
      hoop(g, blue, 0.15, 0.812, 0.07, 0.045, 0.012)
      // Pencil with pink eraser & sharpened tip
      const pen = group(g, 0.64, 0.805, 0)
      pen.rotation.y = -0.18
      box(pen, yellow, 0, 0, 0, 0.05, 0.045, 0.72, 0.01)
      box(pen, 0xf28ba8, 0, 0, -0.39, 0.05, 0.045, 0.08, 0.01)
      cyl(pen, light, 0, 0, 0.4, 0.05, 0.09, 0.25, 8).rotation.x = pi / 2
    }
  } else if (id === 'domino' || id === 'remi') {
    if (id === 'domino') {
      // Authentic Indonesian Gaple domino chain with center divider & red/black pips
      const chain = [
        [-0.48, 0.05, 0.08], [-0.16, 0.02, 0.02], [0.16, -0.02, -0.04], [0.46, 0.1, 1.48], [0.14, 0.28, 1.56],
      ]
      for (const [dx, dz, rot] of chain) {
        const a = group(g, dx, 0.76, dz)
        a.rotation.y = rot
        box(a, white, 0, 0, 0, 0.3, 0.065, 0.16, 0.03)
        box(a, ink, 0, 0.036, 0, 0.016, 0.008, 0.14)
        for (const px of [-0.08, 0.08]) ball(a, px < 0 ? red : ink, px, 0.038, 0, 0.044, 0.012, 0.044)
      }
    } else {
      // Remi: central draw stack + fanned playing cards with red/black suit pips
      box(g, red, -0.38, 0.79, 0, 0.24, 0.11, 0.34, 0.02)
      box(g, white, -0.38, 0.848, 0, 0.22, 0.01, 0.32)
      for (let i = 0; i < 4; i++) {
        const a = group(g, -0.02 + i * 0.22, 0.76 + i * 0.008, Math.sin(i * 1.4) * 0.08)
        a.rotation.y = -0.35 + i * 0.24
        box(a, white, 0, 0, 0, 0.24, 0.03, 0.35, 0.02)
        ball(a, i % 2 ? red : ink, 0, 0.02, 0, 0.08, 0.01, 0.08)
      }
    }
  } else if (id === 'catur' || id === 'ulartangga') {
    // Wooden framed board
    box(g, wood, 0, 0.72, 0, 1.22, 0.06, 1.22, 0.02)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const a = (i - 3.5) * 0.137,
          b = (j - 3.5) * 0.137
        box(g, id === 'catur' ? ((i + j) % 2 ? dark : white) : colors[(i + j * 3) % colors.length], a, 0.75, b, 0.137, 0.035, 0.137)
        if (id === 'catur' && (j === 0 || j === 1 || j === 6 || j === 7)) {
          const c = j <= 1 ? ink : white
          const isPawn = j === 1 || j === 6
          const hScale = isPawn ? 0.72 : (i === 3 || i === 4) ? 1.22 : 1.0
          cyl(g, c, a, 0.79, b, 0.1, 0.04, 0.86, 10)
          cyl(g, c, a, 0.845 * (isPawn ? 0.97 : 1), b, 0.072, 0.095 * hScale, 0.52, 10)
          ball(g, c, a, 0.79 + 0.115 * hScale, b, 0.076, 0.076, 0.076, 10)
          if (!isPawn && (i === 3 || i === 4)) cyl(g, yellow, a, 0.99, b, 0.035, 0.055, 1.4, 8)
        }
      }
    if (id === 'ulartangga') {
      // 3D Ladders (tangga) with rungs, sculpted green/red snakes, 4 player pawns & white dice!
      for (const [x1, z1, x2, z2] of [[-0.36, 0.34, -0.08, -0.26], [0.12, 0.28, 0.38, -0.24]]) {
        for (const off of [-0.04, 0.04]) pole(g, wood, [x1 + off, 0.785, z1], [x2 + off, 0.785, z2], 0.015)
        for (let r = 1; r <= 4; r++) {
          const u = r / 5
          const rx = x1 + (x2 - x1) * u, rz = z1 + (z2 - z1) * u
          pole(g, light, [rx - 0.045, 0.785, rz], [rx + 0.045, 0.785, rz], 0.012)
        }
      }
      // Sculpted wavy snake across center
      for (let s = 0; s < 7; s++) {
        const u = s / 6
        ball(g, s % 2 ? 0x2e8b57 : 0x4caf50, -0.26 + u * 0.56, 0.79, -0.32 + u * 0.62 + Math.sin(u * pi * 2) * 0.08, 0.072, 0.045, 0.072, 8)
      }
      // 4 colorful player pawns (pion) + white dotted dice
      for (const [px, pz, pc] of [[-0.42, 0.42, red], [-0.28, 0.42, blue], [0.02, 0.12, yellow], [0.26, -0.14, teal]]) {
        cyl(g, pc, px, 0.83, pz, 0.09, 0.12, 0.48, 10)
        ball(g, pc, px, 0.91, pz, 0.072, 0.072, 0.072, 8)
      }
      box(g, white, 0.44, 0.825, 0.38, 0.13, 0.13, 0.13, 0.025)
      ball(g, ink, 0.44, 0.895, 0.38, 0.032, 0.01, 0.032)
    }
  } else if (id === 'billiard') {
    // Detailed Billiard Table: green baize felt, rich mahogany rails, 6 pockets, racked triangle of balls, white cue ball & 2 cue sticks!
    box(g, 0x1e6b48, 0, 0.77, 0, w - 0.16, 0.085, 1.02)
    for (const s of [-1, 1]) {
      box(g, dark, 0, 0.84, 0.525 * s, w, 0.14, 0.095, 0.02)
      box(g, dark, (w * 0.5 - 0.045) * s, 0.84, 0, 0.095, 0.14, 1.12, 0.02)
    }
    // 6 dark corner & side pockets
    for (const px of [-w * 0.45, 0, w * 0.45])
      for (const pz of [-0.46, 0.46]) cyl(g, ink, px, 0.82, pz, 0.11, 0.04, 1, 10)
    // Racked colorful triangle of billiard balls + white cue ball
    const bCols = [yellow, blue, red, 0x8e24aa, 0xf4511e, 0x2e7d32, ink, 0xd81b60, 0x00acc1, yellow]
    let bi = 0
    for (let row = 0; row < 4; row++)
      for (let col = 0; col <= row; col++) {
        const bx = 0.22 + row * 0.115
        const bz = (col - row * 0.5) * 0.125
        ball(g, bCols[bi++ % bCols.length], bx, 0.865, bz, 0.115, 0.115, 0.115, 10)
      }
    ball(g, white, -0.52, 0.865, 0, 0.115, 0.115, 0.115, 10)
    // Cue stick resting along the front rail
    pole(g, light, [-0.88, 0.925, 0.46], [0.76, 0.925, 0.48], 0.028, 0.65)
    pole(g, dark, [-0.88, 0.925, 0.46], [-0.36, 0.925, 0.466], 0.032)
  } else if (id === 'hockey') {
    // Detailed Air Hockey Table: icy blue rink, red center line & face-off circle, goal slots, 2 mallets & white puck!
    box(g, 0x3b9ae1, 0, 0.77, 0, w - 0.16, 0.085, 1.02)
    box(g, red, 0, 0.818, 0, 0.035, 0.01, 0.96)
    hoop(g, white, 0, 0.82, 0, 0.28, 0.018)
    for (const s of [-1, 1]) {
      box(g, dark, 0, 0.84, 0.525 * s, w, 0.14, 0.09, 0.02)
      box(g, dark, (w * 0.5 - 0.045) * s, 0.84, 0, 0.09, 0.14, 1.1, 0.02)
      box(g, ink, (w * 0.47) * s, 0.83, 0, 0.05, 0.08, 0.36) // goal slot
      // Pusher mallet (handle + disk)
      cyl(g, s === 1 ? red : yellow, s * 0.62, 0.835, 0.05 * s, 0.2, 0.04, 1, 12)
      cyl(g, s === 1 ? red : yellow, s * 0.62, 0.88, 0.05 * s, 0.075, 0.07, 1, 10)
    }
    cyl(g, white, 0.08, 0.83, -0.06, 0.13, 0.032, 1, 12) // puck
  } else {
    // Detailed Karambol Board: smooth cream plywood, dark wood frame, 4 corner pockets, red center circle, coins, red queen & striker!
    box(g, 0xf2d9ab, 0, 0.77, 0, w - 0.16, 0.085, 1.02)
    for (const s of [-1, 1]) {
      box(g, dark, 0, 0.84, 0.525 * s, w, 0.14, 0.09, 0.02)
      box(g, dark, (w * 0.5 - 0.045) * s, 0.84, 0, 0.09, 0.14, 1.1, 0.02)
    }
    for (const px of [-w * 0.43, w * 0.43])
      for (const pz of [-0.43, 0.43]) cyl(g, ink, px, 0.82, pz, 0.12, 0.035, 1, 10)
    hoop(g, red, 0, 0.818, 0, 0.24, 0.015)
    // Center red Queen + ring of alternating white & black karambol coins + yellow striker
    cyl(g, red, 0, 0.83, 0, 0.11, 0.034, 1, 12)
    for (let k = 0; k < 6; k++) {
      const ang = (k * pi * 2) / 6
      cyl(g, k % 2 ? white : ink, Math.cos(ang) * 0.13, 0.83, Math.sin(ang) * 0.13, 0.105, 0.034, 1, 12)
    }
    cyl(g, yellow, -0.45, 0.834, 0.26, 0.145, 0.04, 1, 12) // striker
  }
  bake(g)
}
export function places(scene, block, hide) {
  block(0, 23, 12, 0.83)
  for (const zone of zones) if (!['fair', 'field'].includes(zone.id)) building(scene, zone, block, hide)
  for (const x of [24, 34]) building(scene, { id: 'cottage', x, z: 0 }, block, hide)
  for (const g of games) spot(scene, g, block)
  const p = group(scene)
  for (const [x, z] of [
    [-18, 14.82],
    [4.86, 1.62],
    [-4.46, 10.3],
    [4.46, 10.3],
  ]) {
    cyl(p, white, x, 1.73, z, 0.074, 3.46)
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1])
        box(
          p,
          s === 1 ? red : white,
          x + 0.109 + i * 0.186,
          3.14 + s * 0.144,
          z + 0.11 * Math.sin(i),
          0.194,
          0.292,
          0.046,
        ).rotation.y = -0.46 * Math.cos(i)
    block(x, z, 0.09, 0.09)
  }
  for (let i = 0; i < 27; i++) {
    const a = (i) => [-6 + i * 0.46, 3.47 - 0.79 * Math.abs(Math.sin((i * pi) / 13)), 26.91]
    pole(p, ink, a(i), a(i + 1), 0.026)
  }
  for (const u of [-1, 1]) cyl(p, wood, u * 6, 1.73, 26.91, 0.074, 3.46)
  // laundry and a small bakso cart
  pole(p, dark, [-3, 2, 8], [-0.2, 2, 8], 0.027)
  for (const x of [-3, -0.2]) cyl(p, wood, x, 1, 8, 0.078, 2.06)
  for (let i = 0; i < 4; i++) {
    const c = colors[i],
      x = -2.62 + i * 0.677
    box(p, c, x, 1.68, 8, 0.452, 0.66, 0.052)
    box(p, c, x, 1.886, 8, 0.63, 0.234, 0.069)
  }
  const cart = group(p, -14, 0, 25)
  box(cart, teal, 0, 0.72, 0, 2, 0.66, 1)
  box(cart, 0xb1e0d9, 0, 1.47, 0, 1.9, 0.88, 0.91)
  // Bakso cart interior detail: stainless soup pot (dandang), ladle, bowls & condiment bottles
  cyl(cart, 0xc9d0cf, -0.58, 1.18, 0, 0.44, 0.34, 1, 12)
  pole(cart, 0xdfe4e3, [-0.55, 1.25, 0], [-0.36, 1.56, 0.08], 0.022)
  for (let k = 0; k < 3; k++) {
    cyl(cart, white, 0.55, 1.08 + k * 0.08, -0.1, 0.22, 0.07, 1.18, 10)
    bottle(cart, 0.02 + k * 0.14, 1.05, 0.18, [red, 0x4b2a1c, yellow][k], 0.26)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++)
      pole(
        cart,
        light,
        [s * 0.72, 0.414, 0.542],
        [s * 0.72 + 0.36 * Math.sin((i * pi) / 5), 0.414 + 0.36 * Math.cos((i * pi) / 5), 0.542],
        0.024,
      )
    ball(cart, red, s * 0.72, 0.414, 0.554, 0.105)
    hoop(cart, ink, s * 0.72, 0.414, 0.537, 0.381, 0.048, true)
    box(cart, dark, s * 0.92, 1.47, 0.441, 0.09, 0.9, 0.09)
  }
  for (let i = 0; i < 12; i++)
    ball(cart, i % 2 ? red : white, (i - 5.5) * 0.18, 1.866, 0.614, 0.185, 0.223, 0.105)
  for (const y of [1.01, 1.789]) box(cart, wood, 0, y, 0.463, 2, 0.079, 0.09)
  for (let i = -4; i <= 4; i++) ball(cart, 0xf9daa1, i * 0.197, 1.138, 0.412, 0.191, 0.193, 0.178)
  sign(cart, 'BAKSO', 0, 1.52, 0.49, 1.5, 0.41, red)
  box(cart, yellow, 0, 1.959, 0, 2.23, 0.136, 1.32)
  block(-14, 25, 2.22, 1.34)
  bake(p)
}
