import { boulevard } from './boulevard.js'
import * as T from 'three'
import { at, node, nodes, step, segments } from './track.js'
import { batch, mesh, V, paper, red, ink } from './art.js'

function createRoadTextures(tour, rnd) {
  const size = 512
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')

  // Rich weathered tarmac / rally road base
  ctx.fillStyle = tour ? '#3b3744' : '#4a4d54'
  ctx.fillRect(0, 0, size, size)

  // Subtle dual tire-wear ruts (darker polished lanes like Fuji Drift)
  const rutGrad = ctx.createLinearGradient(0, 0, size, 0)
  rutGrad.addColorStop(0, 'rgba(28,24,20,0.22)')
  rutGrad.addColorStop(0.18, 'rgba(18,18,22,0.12)')
  rutGrad.addColorStop(0.32, 'rgba(12,14,18,0.28)')
  rutGrad.addColorStop(0.5, 'rgba(65,68,75,0.08)')
  rutGrad.addColorStop(0.68, 'rgba(12,14,18,0.28)')
  rutGrad.addColorStop(0.82, 'rgba(18,18,22,0.12)')
  rutGrad.addColorStop(1, 'rgba(28,24,20,0.22)')
  ctx.fillStyle = rutGrad
  ctx.fillRect(0, 0, size, size)

  // Fine asphalt gravel & longitudinal wear streaks
  for (let i = 0; i < 9500; i++) {
    const bright = i % 3 === 0
    ctx.fillStyle = bright ? 'rgba(235,232,222,0.085)' : 'rgba(16,18,24,0.15)'
    const x = rnd() * size
    const y = rnd() * size
    ctx.fillRect(x, y, 1.5 + rnd() * 2.2, 2 + rnd() * 14)
  }
  // Subtle damp/glossy tire-line streaks for specular sun glint
  for (let i = 0; i < 650; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(255,250,235,0.06)' : 'rgba(10,12,18,0.11)'
    const x = (i % 2 ? 0.31 : 0.69) * size + (rnd() - 0.5) * 95
    const y = rnd() * size
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (rnd() - 0.5) * 2.5, y + 25 + rnd() * 55)
    ctx.stroke()
  }

  // Roughness map: smoother/shinier along tire-wear tracks & subtle damp patches (Fuji Drift sheen!)
  const rcv = document.createElement('canvas')
  rcv.width = rcv.height = 256
  const rctx = rcv.getContext('2d')
  rctx.fillStyle = '#c8c8c8' // ~0.78 roughness base
  rctx.fillRect(0, 0, 256, 256)
  const rGrad = rctx.createLinearGradient(0, 0, 256, 0)
  rGrad.addColorStop(0, 'rgba(220,220,220,0.5)')
  rGrad.addColorStop(0.32, 'rgba(95,95,95,0.55)')
  rGrad.addColorStop(0.5, 'rgba(180,180,180,0.3)')
  rGrad.addColorStop(0.68, 'rgba(95,95,95,0.55)')
  rGrad.addColorStop(1, 'rgba(220,220,220,0.5)')
  rctx.fillStyle = rGrad
  rctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1400; i++) {
    rctx.fillStyle = i % 4 === 0 ? 'rgba(85,85,85,0.35)' : 'rgba(215,215,215,0.22)'
    rctx.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 4, 8 + rnd() * 24)
  }

  const map = new T.CanvasTexture(cv)
  map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4

  const roughnessMap = new T.CanvasTexture(rcv)
  roughnessMap.wrapT = T.RepeatWrapping
  roughnessMap.anisotropy = 4

  return { map, roughnessMap }
}

export function circuit(scene, tour) {
  let seed = 420
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const grass = tour ? '#6e7b56' : '#6f9c4b',
    grassDeep = tour ? '#4e6343' : '#4d7c38',
    flags = []

  if (!tour) {
    // Lakeside wooded shoreline & iconic distant Monas tower (Lake & Mountains come from fujiEnv.js)
    const world = batch(scene, { roughness: 0.88, metalness: 0.04 })
    for (let i = 0; i < 56; i++) {
      const a = i * 2.4,
        x = Math.sin(a),
        z = Math.cos(a),
        d = 760 + rnd() * 240
      world.ball(i % 2 ? '#4d7850' : '#658c58', x * d, -18, z * d, 160, 48 + rnd() * 75, 175)
      if (i % 4 === 0) {
        const h = 28 + 85 * rnd()
        world.box(i % 8 ? '#7c96ad' : '#d6d0be', x * 690, h * 0.5 - 18, z * 690, 30, h, 28)
      }
    }
    // Iconic Monas silhouette on the horizon
    world.box(paper, -385, 70, -620, 23, 175, 23)
    world.box(paper, -385, 155, -620, 44, 13, 44)
    world.ball('#ffcc4e', -385, 176, -620, 12, 22, 12)
    world.end()
  }

  const { map, roughnessMap } = createRoadTextures(tour, rnd)
  const asphalt = new T.MeshStandardMaterial({
    map,
    roughnessMap,
    roughness: 0.72,
    metalness: 0.08,
    envMapIntensity: 1.15,
    side: T.DoubleSide,
  })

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
    const b = batch(scene, { roughness: 0.84, metalness: 0.05 }),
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
        // Crisp painted edge line & vibrant kerbs
        strip('#f7f4ea', t * 8.68, 0.026, t * 9, 0.026)
        strip(i % 2 ? (tour ? '#f5b335' : '#d9383a') : '#f4efe2', t * 9, 0, t * 9.94, 0.05)
        // Lush grassy shoulder + earthy gravel verge
        strip(grass, t * 9.94, 0.05, t * 11.2, 0)
        strip(tour ? '#8a7c6d' : '#9c8b6e', t * 11.2, 0, t * 14.23, 0)
        // Guardrail
        strip(
          tour ? (i % 3 ? '#1f5a63' : '#f29f33') : i % 4 === 0 ? '#d9383a' : '#ece7dc',
          t * 14.22,
          -0.1,
          t * 14.22,
          0.93,
        )
        strip('#9aa8b6', t * 14.22, 0.93, t * 14.64, 0.93)
        strip('#6e7482', t * 14.64, 0.93, t * 14.64, -1.1)
        if (n.bridge) {
          strip('#777c8a', 0, -1.05, t * 14.65, -1.05)
          if (i % 14 === 0) b.box('#9d9589', ...at(s, t * 10, -13), 3, 24, 3)
          continue
        }
        strip(grass, t * 14, -0.03, t * 22, -0.4)
        strip(grassDeep, t * 22, -0.4, t * 26, -55)
        if (tour) {
          if (i % 3 === 0) strip('#ffe79e', t * 3.23, 0.032, t * 3.4, 0.032)
          continue
        }
        if (bridgeUnder(n)) continue
        if (i % 2 === 0) b.box('#72808a', ...at(s, t * 14.52, 1.47), 0.113, 2.6, 0.13)
        strip('#8792a1', t * 14.48, 2.54, t * 14.48, 2.61)
        if (i % 6 === 0 && Math.abs(n.k) > 0.009) {
          for (let j = 0; j < 5; j++)
            b.cyl(j % 2 ? paper : ink, ...at(s + j * 1.25, t * 15.43, 0.63), 0.62, 1.24, 0, 0, 8)
        }
        if (i % 23 === 0) {
          b.cyl(ink, ...at(s, t * 16, 2.9), 0.077, 6, 0, 0, 6)
          const f = batch(scene, { roughness: 0.7 })
          f.box(red, 1, 0, 0, 2, 0.6, 0.08)
          f.box(paper, 1, -0.6, 0, 2, 0.6, 0.08)
          const flag = f.end()
          flag.position.copy(at(s, t * 16, 5.5))
          flags.push(flag)
        }

        if (s < 162 || s > 3770) continue

        // Fuji Drift-inspired roadside wildflowers & grass tufts along the verge
        if (i % 2 === 0) {
          const fx = 15.4 + rnd() * 2.4
          b.ball(i % 4 ? '#5a8f3e' : '#7cb04c', ...at(s, t * fx, 0.35), 1.1, 0.55, 1.2)
          if (i % 6 === 0) {
            b.ball(i % 12 ? '#fff6d6' : '#ffd25a', ...at(s, t * (fx - 0.3), 0.65), 0.36, 0.32, 0.36)
          }
        }

        // Fuji Drift-inspired wooden utility poles with crossarms along the outer verge
        if (t === 1 && i % 16 === 0) {
          b.cyl('#5c4534', ...at(s, 17.2, 5.4), 0.18, 11.2, 0, 0, 7)
          b.box('#4a392c', ...at(s, 17.2, 10.4), 2.4, 0.18, 0.18, 0, az)
          b.box('#4a392c', ...at(s, 17.2, 9.4), 1.9, 0.15, 0.15, 0, az)
        }

        // Lush layered trees: alternating Sakura/Tabebuya pink blossom trees & sunlit conifers/tropical canopies!
        if (i % 4 === 0) {
          const x = 18.8 + rnd() * 4.5,
            h = 5.5 + rnd() * 6.5
          const isSakura = (i + (t > 0 ? 1 : 0)) % 12 === 0
          b.cyl('#5e412e', ...at(s, t * x, h * 0.28), 0.36, h * 0.65, 0, 0, 7)
          if (isSakura) {
            // Blooming pink Sakura / Tabebuya canopy clusters
            b.ball('#eba0ba', ...at(s, t * x, h * 0.66), 3.9 + rnd(), h * 0.44, 4.2)
            b.ball('#f9c7d9', ...at(s + 1.4, t * (x - 1.1), h * 0.80), 3.0, h * 0.36, 3.2)
            b.ball('#ffeef5', ...at(s - 1.1, t * (x + 0.8), h * 0.96), 2.3, h * 0.26, 2.5)
          } else {
            // Sunlit multi-tier green foliage
            b.ball('#3c6e37', ...at(s, t * x, h * 0.58), 3.5 + rnd(), h * 0.46, 3.7)
            b.ball('#5d9444', ...at(s + 0.9, t * (x - 0.7), h * 0.78), 2.8, h * 0.38, 3.0)
            b.ball('#96bd5b', ...at(s - 0.7, t * (x + 0.5), h * 0.96), 2.0, h * 0.25, 2.2)
          }
        }
        if (i % 18 === 0 && Math.abs(n.k) < 0.009) {
          const p = at(s, t * 44, -6)
          if (nodes.every((v, j) => Math.abs(j - i) < 22 || Math.hypot(v.p.x - p.x, v.p.z - p.z) > 39))
            b.ball(i % 36 ? '#5c8c42' : '#709e4e', ...p, 27, 13 + rnd() * 14, 34, 0, az)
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

  const pit = batch(scene, { roughness: 0.76, metalness: 0.08 })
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
    pit.box('#f2dbb3', ...at(s, -24, 4.6), 12, 10, 10.9)
    pit.box('#55738a', ...at(s, -17.92, 6.77), 0.3, 2.94, 10)
    pit.box(i % 3 === 0 ? red : paper, ...at(s, -24, 10), 14, 0.82, 10.9)
    pit.box('#445366', ...at(s, -17.91, 2.21), 0.3, 4.4, 8.5)
    pit.box('#cfc4b0', ...at(s, 24, 4), 13, 8, 11)
    pit.box('#f7eed0', ...at(s, 24, 12), 16, 0.46, 11, 0, 0, 0.076)
    pit.box('#43506a', ...at(s, 30, 8), 0.3, 8, 0.3)
    for (let j = 0; j < 6; j++) {
      pit.box('#8d8b96', ...at(s, 17 + j * 1.9, 2 + j), 2, 1, 11)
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
    wheel = batch(scene, { roughness: 0.65, metalness: 0.15 })
  for (const side of [-1, 1])
    pit.box('#9e7461', hub.x + side * 15, hub.y - 28, hub.z, 2, 67, 2, 0, 0, side * 0.47)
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
