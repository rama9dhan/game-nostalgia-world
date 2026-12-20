import {
  group,
  box,
  ball,
  cyl,
  pole,
  hoop,
  bake,
  rnd,
  shadow,
  ink,
  teal,
  red,
  white,
  wood,
  dark,
  yellow,
  blue,
  light,
  pi,
} from './art.js'
function motor(g) {
  for (const i of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const a = (Math.PI * j) / 9
      const rim = (k) => [0.636 * i + 0.393 * Math.cos(k), 0.366 + 0.393 * Math.sin(k), 0]
      pole(g, blue, rim(a), rim(a + pi / 9), 0.069).scale.x *= 1.06
      pole(
        g,
        white,
        [i * 0.636, 0.366, 0.072],
        [i * 0.636 + 0.223 * Math.cos(2 * a), 0.366 + 0.223 * Math.sin(2 * a), 0.072],
        0.018,
      )
    }
    hoop(g, 0xcebca0, i * 0.636, 0.366, 0.069, 0.2, 0.015, true)
    ball(g, yellow, 0.604, 1.105, i * 0.22, 0.085, 0.088, 0.091)
    pole(g, ink, [0.421, 1.18, i * 0.217], [0.38, 1.386, i * 0.35], 0.024)
    box(g, ink, 0.393, 1.42, i * 0.364, 0.082, 0.144, 0.192, 0.39)
    hoop(g, ink, i * 0.636, 0.366, 0, 0.294, 0.071, true)
    hoop(g, ink, 0.636 * i, 0.366, 0, 0.289, 0.089, true)
    cyl(g, 0x92989a, 0.636 * i, 0.366, 0, 0.414, 0.127, 1, 16).rotation.x = pi / 2
    ball(g, ink, 0.636 * i, 0.366, 0.086, 0.117)
  }
  box(g, blue, -0.18, 0.719, 0, 1.27, 0.351, 0.477, 0.319)
  ball(g, dark, -0.27, 0.939, 0, 1.082, 0.227, 0.488)
  pole(g, ink, [0.66, 0.389, 0], [0.453, 1.1, 0], 0.1)
  pole(g, blue, [0.478, 0.619, 0], [0.447, 1.004, 0], 0.283)
  box(g, blue, 0.478, 1.114, 0, 0.327, 0.256, 0.563, 0.317)
  box(g, ink, 0.438, 1.154, 0, 0.103, 0.094, 0.861)
  ball(g, white, 0.636, 1.14, 0, 0.12, 0.154, 0.362)
  box(g, ink, -0.21, 0.392, 0.165, 0.562, 0.23, 0.25, 0.21)
  box(g, 0xb0b3aa, -0.501, 0.329, 0.277, 0.797, 0.127, 0.14, 0.233)
  box(g, red, -0.82, 0.82, 0, 0.125, 0.114, 0.28, 0.32)
  for (let i = 0; i < 6; i++) box(g, light, -0.766 + i * 0.088, 0.959, 0.021, 0.018, 0.085, 0.451, 0.37)
  pole(g, white, [-0.8, 0.735, 0.217], [0.246, 0.724, 0.217], 0.026)
}
export function details(scene, block) {
  // small street furniture
  const shop = group(scene, 14, 0, 0)
  const scooter = group(shop, 3.615, 0, 1.364)
  motor(scooter)
  scooter.rotation.y = -0.25
  block(17.615, 1.364, 1.9, 0.69)
  for (const x of [-3.713, 1.771]) {
    const c = group(shop, x, 0, 0.55)
    c.rotation.y = -0.2
    for (const s of [-1, 1]) {
      pole(c, red, [s * 0.25, 0.48, 0.16], [s * 0.25, 0.8, -0.221], 0.053)
      ball(c, yellow, s * 0.245, 1.175, -0.17, 0.041)
      pole(c, red, [s * 0.246, 0.146, -0.244], [s * 0.246, 0.146, 0.228], 0.043)
    }
    for (let i = -1; i <= 1; i++) box(c, red, i * 0.21, 0.866, -0.23, 0.149, 0.772, 0.08)
    box(c, red, 0, 1.19, -0.23, 0.651, 0.136, 0.119, 0.17)
    box(c, red, 0, 0.466, 0, 0.665, 0.119, 0.647, 0.171)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) box(c, red, i * 0.247, 0.228, j * 0.236, 0.086, 0.476, 0.091)
    block(14 + x, 0.55, 0.66, 0.68)
  }
  const parked = group(scene, -5.61, 0, 28.1)
  motor(parked)
  parked.rotation.y = 0.66
  bake(parked)
  block(-5.61, 28.1, 1.63, 1.14)
  bake(shop)
  // curb stones and narrow open drains through the planting strips
  for (const z of [3.04, 16.04, 29.04])
    for (const x of [-14, 0, 14]) {
      if (x === 0 && z === 16.04) continue
      const g = group(scene, x, 0, z)
      for (const s of [-1, 1]) {
        box(g, 0x4d664e, 4 * s, 0.04, 0, 2.5, 0.04, 0.327)
        for (let i = 0; i < 4; i++)
          for (const k of [-1, 1])
            box(
              g,
              i % 2 ? 0xc0a580 : 0xb89c7c,
              s * (3.06 + i * 0.623),
              0.066,
              k * 0.196,
              0.606,
              0.13,
              0.131,
              0.05,
            )
        block(x + 4 * s, z, 2.5, 0.418)
      }
      bake(g)
    }
  for (const z of [4.75, 17.75, 30.75]) {
    const g = group(scene, 0, 0, z)
    for (let i = 0; i < 78; i++) {
      const x = rnd() * 40 - 20,
        v = (rnd() - 0.5) * 2.72
      ball(g, i % 2 ? 0x98785d : 0xbdad7d, x, 0.019, v, 0.041 + rnd() * 0.129, 0.018, 0.062, 6)
    }
    bake(g, false)
  }
  const bench = group(scene, -4.3, 0, 11)
  for (let i = 0; i < 3; i++) box(bench, light, 0, 0.499, i * 0.203, 1.98, 0.101, 0.181)
  for (const i of [-1, 1]) box(bench, dark, i * 0.741, 0.23, 0.201, 0.169, 0.48, 0.486)
  box(bench, wood, 0, 0.881, -0.053, 1.979, 0.278, 0.079)
  for (const s of [-1, 1]) {
    pole(bench, dark, [0.74 * s, 0.113, -0.024], [0.74 * s, 1.086, -0.104], 0.128)
    for (const y of [0.806, 0.974]) ball(bench, ink, s * 0.746, y, -0.013, 0.039)
    pole(bench, wood, [s * 0.74, 0.26, 0.184], [s * 0.35, 0.49, 0.184], 0.092)
  }
  bake(bench)
  block(-4.3, 11.2, 2.01, 0.66)
  // Two tiny butterflies orbit the front gardens.
  return [0, 14].map((x, i) => {
    const butterfly = group(scene)
    const wings = [-1, 1].map((s) => {
      const a = group(butterfly)
      ball(a, i ? yellow : 0xff8247, 0.084 * s, 0, 0, 0.204, 0.049, 0.137, 7)
      ball(a, white, 0.109 * s, 0.012, 0, 0.071, 0.048, 0.074, 7)
      bake(a, false)
      return a
    })
    return (t) => {
      butterfly.position.set(
        x + 2.8 + Math.sin(t * 0.72 + i),
        0.642 + 0.274 * Math.sin(t * 2),
        2.82 + 0.465 * Math.cos(t * 0.96),
      )
      butterfly.rotation.y = t * 0.94
      wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * (0.43 + Math.sin(t * 24) * 0.72)))
    }
  })
}
