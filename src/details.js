import * as T from 'three'
import {
  group,
  box,
  ball,
  cyl,
  pole,
  hoop,
  bake,
  paint,
  rnd,
  crate,
  bucket,
  stool,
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
export function details(scene, block) {
  // small street furniture
  const shop = group(scene, 14, 0, 0)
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
  bake(shop)

  // Lived-in Pasar Malam side-props tucked neatly beside existing booth/pole edges (non-blocking)
  const marketProps = group(scene)
  crate(marketProps, -6.15, 0, 26.25, yellow, 0.44, 0.32, 0.36).rotation.y = 0.24
  bucket(marketProps, -6.1, 0, 25.68, red, 0.95)
  stool(marketProps, 6.18, 0, 26.32, blue).rotation.y = -0.35
  stool(marketProps, 6.18, 0.12, 26.32, teal).rotation.y = -0.22 // stacked plastic stool
  // Classic painted rubber-tire / drum trash bin tucked by the field bench
  cyl(marketProps, ink, -5.56, 0.28, 11.12, 0.42, 0.54, 1.06, 10)
  hoop(marketProps, yellow, -5.56, 0.54, 11.12, 0.21, 0.025)
  bake(marketProps)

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
        block(x + 4 * s, z, 2.66, 0.68)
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

  // Restrained warm dusk motes / tropical fireflies near market foliage & sawah edges
  const moteTex = paint(32, 32, (c) => {
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16)
    g.addColorStop(0, '#fff7c4')
    g.addColorStop(0.45, '#ffd46a88')
    g.addColorStop(1, '#ffaa3000')
    c.fillStyle = g
    c.fillRect(0, 0, 32, 32)
  })
  const moteCount = 18
  const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
    x: i < 10 ? -6.5 + (i % 5) * 3.2 : 19 + (i - 10) * 2.1,
    y: 0.75 + (i % 4) * 0.42,
    z: i < 10 ? 22.8 + Math.floor(i / 5) * 6.5 : 8.5 + (i % 3) * 3.8,
    phase: i * 1.37,
    amp: 0.32 + (i % 3) * 0.14,
  }))
  const motePos = new Float32Array(moteCount * 3)
  const moteGeo = new T.BufferGeometry()
  moteGeo.setAttribute('position', new T.BufferAttribute(motePos, 3))
  const moteMat = new T.PointsMaterial({
    map: moteTex,
    size: 0.28,
    transparent: true,
    opacity: 0.65,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const motes = new T.Points(moteGeo, moteMat)
  scene.add(motes)

  // Two tiny butterflies orbit the front gardens + firefly updater.
  const updaters = [0, 14].map((x, i) => {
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

  updaters.push((t, _cam, low) => {
    motes.visible = !low
    if (low) return
    const arr = moteGeo.attributes.position.array
    for (let i = 0; i < moteCount; i++) {
      const s = moteSeeds[i]
      arr[i * 3] = s.x + Math.sin(t * 0.65 + s.phase) * s.amp
      arr[i * 3 + 1] = s.y + Math.sin(t * 1.15 + s.phase * 1.7) * 0.22
      arr[i * 3 + 2] = s.z + Math.cos(t * 0.55 + s.phase * 0.9) * s.amp
    }
    moteGeo.attributes.position.needsUpdate = true
    moteMat.opacity = 0.42 + 0.28 * Math.sin(t * 1.6)
  })

  return updaters
}
