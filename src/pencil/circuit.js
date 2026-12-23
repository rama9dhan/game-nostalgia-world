import { boulevard } from './boulevard.js'
import * as T from 'three'
import { at, node, nodes, step, segments } from './track.js'
import { batch, mesh, V, paper, red, ink } from './art.js'
export function circuit(scene, tour) {
  let seed = 420
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const grass = tour ? '#bd927d' : '#bdd594',
    flags = []
  if (!tour) {
    const world = batch(scene)
    world.box('#adc891', 0, -17, 0, 4400, 1, 4400)
    for (let i = 0; i < 88; i++) {
      const a = i * 2.4,
        x = Math.sin(a),
        z = Math.cos(a),
        d = 815 + rnd() * 350
      world.ball(i % 2 ? '#9eb795' : '#c2d4a4', x * d, -15, z * d, 190, 80 + rnd() * 190, 205)
      const h = 32 + 105 * rnd()
      world.box(i % 3 ? '#96aec2' : '#e4deca', x * 720, h * 0.5 - 17, z * 720, 35, h, 33)
      if (i % 3) for (let j = 14; j < h; j += 10) world.box('#ccd7d9', x * 720, j - 17, z * 720, 36, 2, 34)
    }
    // Stepped shaft and gold flame on the skyline.
    world.box(paper, -385, 70, -620, 23, 175, 23)
    world.box(paper, -385, 155, -620, 44, 13, 44)
    world.ball('#ffcc4e', -385, 176, -620, 12, 22, 12)
    for (let i = 0; i < 67; i++) {
      const a = i * 2.4
      for (let j = 0; j < 3; j++)
        world.ball(
          '#fffdf4',
          Math.sin(a) * 788 + j * 22,
          120 + (i % 9) * 21,
          Math.cos(a) * 788,
          45,
          10 + rnd() * 22,
          27,
        )
    }
    world.end()
    const sun = mesh(
      scene,
      new T.SphereGeometry(38, 28, 20),
      new T.MeshBasicMaterial({ color: '#ffe59a', fog: false }),
    )
    sun.position.set(-615, 157, -746)
  }
  // Graphite streaks use arc length UVs. Mipmaps integrate fine marks at distance.
  const cv = document.createElement('canvas')
  cv.width = cv.height = 512
  const ctx = cv.getContext('2d')
  ctx.fillStyle = tour ? '#74687b' : '#b8b4b2'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < (tour ? 2700 : 14500); i++) {
    ctx.strokeStyle = i % 3 ? '#39353f1b' : '#fffffc40'
    const x = rnd() * 512,
      y = rnd() * 575 - 63
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + rnd() * 1.4 - 0.7, y + rnd() * 63)
    ctx.stroke()
  }
  const map = new T.CanvasTexture(cv)
  map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const asphalt = new T.MeshLambertMaterial({ map, side: T.DoubleSide })
  function banner(word, p, w, h) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 80
    const g = c.getContext('2d')
    g.fillStyle = '#fff7d3'
    g.fillRect(0, 0, 512, 80)
    g.fillStyle = '#d33b37'
    g.textAlign = 'center'
    g.font = 'italic bold 54px Nunito, sans-serif'
    g.fillText(word, 256, 59)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    const label = mesh(
      scene,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
    )
    label.position.copy(p)
    return label
  }
  const bridgeUnder = (n) => Math.hypot(n.p.x, n.p.z) < 82 && n.p.y < 12
  for (let start = 0; start < segments; start += 50) {
    const b = batch(scene),
      pos = [],
      uv = [],
      indices = []
    for (let i = start; i <= start + 50; i++) {
      const s = i * step,
        n = nodes[i % segments],
        a = at(s, -9),
        e = at(s, 9)
      pos.push(...a, ...e)
      uv.push(0, i / 6, 1, i / 6)
      if (i === start + 50) break
      const j = (i - start) * 2
      indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
      function strip(c, d1, h1, d2, h2) {
        const a = at(s, d1, h1),
          b1 = at(s, d2, h2),
          a2 = at(s + step, d1, h1),
          b2 = at(s + step, d2, h2)
        b.face(c, a, b1, a2, b1, b2, a2)
      }
      const az = Math.atan2(n.r.z, -n.r.x) + Math.PI
      for (const t of [-1, 1]) {
        strip(paper, t * 8.68, 0.026, t * 9, 0.026)
        strip(i % 2 ? (tour ? '#fec144' : red) : paper, t * 9, 0, t * 9.94, 0.05)
        strip(grass, t * 9.94, 0.05, t * 11.2, 0)
        strip('#dbc89d', t * 11.2, 0, t * 14.23, 0)
        strip(
          tour ? (i % 3 ? '#1d5a65' : '#ffac36') : i % 4 === 0 ? red : paper,
          t * 14.22,
          -0.1,
          t * 14.22,
          0.93,
        )
        strip('#99a9b9', t * 14.22, 0.93, t * 14.64, 0.93)
        strip('#868a98', t * 14.64, 0.93, t * 14.64, -1.1)
        if (n.bridge) {
          strip('#878995', 0, -1.05, t * 14.65, -1.05)
          if (i % 14 === 0) b.box('#b9ae9f', ...at(s, t * 10, -13), 3, 24, 3)
          continue
        }
        strip(grass, t * 14, -0.03, t * 22, -0.4)
        strip(grass, t * 22, -0.4, t * 24, -55)
        if (tour) {
          if (i % 3 === 0) strip('#ffe9aa', t * 3.23, 0.032, t * 3.4, 0.032)
          continue
        }
        if (bridgeUnder(n)) continue
        if (i % 2 === 0) b.box('#819099', ...at(s, t * 14.52, 1.47), 0.113, 2.6, 0.13)
        strip('#959ead', t * 14.48, 2.54, t * 14.48, 2.61)
        if (i % 6 === 0 && Math.abs(n.k) > 0.009) {
          for (let j = 0; j < 5; j++)
            b.cyl(j % 2 ? paper : ink, ...at(s + j * 1.25, t * 15.43, 0.63), 0.62, 1.24, 0, 0, 8)
        }
        if (i % 23 === 0) {
          b.cyl(ink, ...at(s, t * 16, 2.9), 0.077, 6, 0, 0, 6)
          const f = batch(scene)
          f.box(red, 1, 0, 0, 2, 0.6, 0.08)
          f.box(paper, 1, -0.6, 0, 2, 0.6, 0.08)
          const flag = f.end()
          flag.position.copy(at(s, t * 16, 5.5))
          flags.push(flag)
        }
        if (s < 162 || s > 3770) continue
        if (i % 4 === 0) {
          const x = 18 + rnd() * 3,
            h = 4 + rnd() * 7
          b.cyl('#926748', ...at(s, t * x, 2), 0.38, 6, 0, 0, 6)
          b.ball(i % 8 ? '#98b86b' : '#b6cd78', ...at(s, t * x, h * 0.63), 3 + rnd(), h * 0.54, 3.5)
          b.ball('#d1df99', ...at(s, t * x, h * 0.93), 2, h * 0.29, 2.3)
        }
        if (i % 18 === 0 && Math.abs(n.k) < 0.009) {
          const p = at(s, t * 43, -6)
          if (nodes.every((v, j) => Math.abs(j - i) < 22 || Math.hypot(v.p.x - p.x, v.p.z - p.z) > 39))
            b.ball(i % 36 ? grass : '#a7c681', ...p, 27, 13 + rnd() * 14, 34, 0, az)
        }
      }
    }
    b.end()
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    mesh(scene, g, asphalt)
  }
  const pit = batch(scene)
  for (let i = 0; i < 36; i++)
    for (let j = 0; j < 3; j++)
      pit.box((i + j) % 2 ? ink : paper, ...at(j * 0.5, i * 0.5 - 8.75, 0.04), 0.51, 0.028, 0.51)
  if (tour) {
    pit.end()
    boulevard(scene, banner)
    return () => {}
  }
  for (let t of [-1, 1]) {
    pit.box(paper, ...at(23, t * 13.55, 4.6), 0.92, 9.2, 1)
    pit.box(ink, ...at(23, t * 13.55, 2.4), 1, 4.8, 1.2)
  }
  pit.box(paper, ...at(23, 0, 9), 28, 2.41, 1.2)
  banner('MELATI   //   4WD', at(22.37, 0, 9), 15, 2.3)
  for (let i = -5; i < 12; i++) {
    const s = i * 11
    pit.box('#f9e4c1', ...at(s, -24, 4.6), 12, 10, 10.9)
    pit.box('#69869c', ...at(s, -17.92, 6.77), 0.3, 2.94, 10)
    pit.box(i % 3 === 0 ? red : paper, ...at(s, -24, 10), 14, 0.82, 10.9)
    pit.box('#566578', ...at(s, -17.91, 2.21), 0.3, 4.4, 8.5)
    pit.box('#d6cdbb', ...at(s, 24, 4), 13, 8, 11)
    pit.box('#fbf4d9', ...at(s, 24, 12), 16, 0.46, 11, 0, 0, 0.076)
    pit.box('#43506a', ...at(s, 30, 8), 0.3, 8, 0.3)
    for (let j = 0; j < 6; j++) {
      pit.box('#9997a0', ...at(s, 17 + j * 1.9, 2 + j), 2, 1, 11)
      for (let k = 0; k < 7; k++) {
        const station = s + k * 1.5 - 4.6
        pit.ball(
          [red, ink, paper, '#478bdd', '#ffcb51'][Math.floor(rnd() * 5)],
          ...at(station, 16.9 + j * 1.9, 3.01 + j),
          0.47,
          0.69,
          0.51,
        )
        pit.ball('#b87e5d', ...at(station, 16.9 + j * 1.9, 3.72 + j), 0.27, 0.32, 0.31)
      }
    }
  }
  banner('WARUNG  PIT', at(-60.6, -24, 6), 11, 2)
  const hub = at(151, 81, 47),
    wheel = batch(scene)
  for (const side of [-1, 1])
    pit.box('#b58b77', hub.x + side * 15, hub.y - 28, hub.z, 2, 67, 2, 0, 0, side * 0.47)
  pit.end()
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14,
      x = Math.cos(a),
      y = Math.sin(a)
    wheel.box(paper, x * 21, y * 21, 0, 42, 0.45, 0.47, 0, 0, a)
    wheel.box('#b45250', x * 41.8, y * 41.8, 0, 0.88, 9.65, 0.89, 0, 0, a)
    wheel.ball([red, '#5378c8', '#ffcc58', '#76b774'][i % 4], x * 42, y * 42, 0, 2.64, 2.64, 2.64)
  }
  const rotor = wheel.end()
  rotor.position.copy(hub)
  return (time) => {
    rotor.rotation.z = time * 0.084
    flags.forEach((f, i) => {
      f.rotation.y = 0.52 * Math.sin(time * 3 + i)
    })
  }
}
