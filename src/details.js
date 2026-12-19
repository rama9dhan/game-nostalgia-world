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
  pole(g, ink, [0.489, 1.204, 0.236], [0.418, 1.443, 0.354], 0.036)
  ball(g, ink, 0.419, 1.45, 0.35, 0.152, 0.178, 0.074)
}
function cat(g) {
  const fur = 0xf9902d
  ball(g, fur, 0, 0.239, 0, 0.401, 0.42, 0.556)
  ball(g, white, 0, 0.236, 0.194, 0.343, 0.365, 0.3)
  for (const s of [-1, 1]) {
    ball(g, white, s * 0.117, 0.076, 0.19, 0.15, 0.126, 0.206)
    cyl(g, fur, s * 0.148, 0.635, 0.198, 0.188, 0.234, 0, 5).rotation.z = -s * 0.24
  }
  ball(g, fur, 0, 0.47, 0.203, 0.529, 0.407, 0.437, 14)
  for (const s of [-1, 1]) {
    ball(g, ink, s * 0.104, 0.472, 0.399, 0.038, 0.065, 0.025)
    ball(g, white, s * 0.051, 0.407, 0.4, 0.123, 0.093, 0.046)
    ball(g, dark, s * 0.096, 0.629, 0.266, 0.043, 0.086, 0.043)
  }
  ball(g, 0xbf4836, 0, 0.429, 0.439, 0.054, 0.042, 0.038)
  for (let i = 0; i < 6; i++)
    ball(g, i % 2 ? fur : white, 0.059 * i, 0.194 + i * i * 0.014, -0.207, 0.146)
  shadow(g, 0, 0.01, 0.894, 0.92)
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
    for (let i = -1; i <= 1; i++) box(c, red, i * 0.21, 0.866, -0.23, 0.149, 0.772, 0.08)
    box(c, red, 0, 1.19, -0.23, 0.651, 0.136, 0.119, 0.17)
    box(c, red, 0, 0.466, 0, 0.665, 0.119, 0.647, 0.171)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) box(c, red, i * 0.247, 0.228, j * 0.236, 0.086, 0.476, 0.091)
    block(14 + x, 0.55, 0.66, 0.68)
  }
  bake(shop)
  const kitty = group(scene, 2.24, 0, 1.962)
  cat(kitty)
  kitty.rotation.y = -0.947
  bake(kitty)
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
      ball(g, i % 2 ? 0xd49757 : 0xf6cd84, x, 0.019, v, 0.081 + rnd() * 0.207, 0.048, 0.113, 6)
    }
    bake(g, false)
  }
  const bench = group(scene, -4.3, 0, 11)
  for (let i = 0; i < 3; i++) box(bench, light, 0, 0.499, i * 0.203, 1.98, 0.101, 0.181)
  for (const i of [-1, 1]) box(bench, dark, i * 0.741, 0.23, 0.201, 0.169, 0.48, 0.486)
  box(bench, wood, 0, 0.881, -0.053, 1.979, 0.278, 0.079)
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
