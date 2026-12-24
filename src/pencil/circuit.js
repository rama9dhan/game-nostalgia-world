import { boulevard } from './boulevard.js'
import * as T from 'three'
import { at, node, nodes, step, segments } from './track.js'
import { batch, mesh, paper, red, ink } from './art.js'
import {
  createRoadPBR,
  createGrassPBR,
  createGravelPBR,
  createCurbPBR,
  createGuardrailPBR,
  createBarkPBR,
  createFoliageCardTex,
  createFacadePBR,
} from './textures.js'

function buildRibbon(scene, mat, sideFn, { uScale = 1, vScale = 1 / 6, skipBridge = false, receiveShadow = true } = {}) {
  const pos = []
  const uv = []
  const indices = []
  let vtx = 0
  for (let i = 0; i < segments; i++) {
    const n = nodes[i]
    if (skipBridge && n.bridge) continue
    const s0 = i * step
    const s1 = (i + 1) * step
    const [d1, h1, d2, h2] = sideFn(i, n)
    const p00 = at(s0, d1, h1)
    const p10 = at(s0, d2, h2)
    const p01 = at(s1, d1, h1)
    const p11 = at(s1, d2, h2)
    pos.push(p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p01.x, p01.y, p01.z, p11.x, p11.y, p11.z)
    const v0 = i * vScale
    const v1 = (i + 1) * vScale
    uv.push(0, v0, uScale, v0, 0, v1, uScale, v1)
    indices.push(vtx, vtx + 1, vtx + 2, vtx + 2, vtx + 1, vtx + 3)
    vtx += 4
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m = mesh(scene, g, mat)
  m.receiveShadow = receiveShadow
  return m
}

export function circuit(scene, tour) {
  let seed = 420
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const flags = []

  // Shared photorealistic PBR materials
  const roadTex = createRoadPBR(tour)
  const asphaltMat = new T.MeshStandardMaterial({
    map: roadTex.map,
    roughnessMap: roadTex.roughnessMap,
    bumpMap: roadTex.bumpMap,
    bumpScale: 0.055,
    roughness: 0.76,
    metalness: 0.08,
    envMapIntensity: 1.25,
    side: T.DoubleSide,
  })
  const grassTex = createGrassPBR(tour)
  const grassMat = new T.MeshStandardMaterial({
    map: grassTex.map,
    bumpMap: grassTex.bumpMap,
    bumpScale: 0.08,
    roughness: 0.94,
    metalness: 0.02,
    side: T.DoubleSide,
  })
  const gravelTex = createGravelPBR()
  const gravelMat = new T.MeshStandardMaterial({
    map: gravelTex.map,
    bumpMap: gravelTex.bumpMap,
    bumpScale: 0.09,
    roughness: 0.95,
    metalness: 0.02,
    side: T.DoubleSide,
  })
  const curbMat = new T.MeshStandardMaterial({
    map: createCurbPBR(tour),
    roughness: 0.86,
    metalness: 0.04,
    side: T.DoubleSide,
  })
  const railMat = new T.MeshStandardMaterial({
    map: createGuardrailPBR(tour),
    roughness: 0.42,
    metalness: 0.56,
    envMapIntensity: 1.2,
    side: T.DoubleSide,
  })

  // 1. Main photorealistic asphalt road ribbon
  buildRibbon(scene, asphaltMat, () => [-9, 0, 9, 0], { uScale: 1, vScale: 1 / 6, receiveShadow: true })

  // 2. Textured curbs, lush meadow shoulders, gravel verges & galvanized steel guardrails
  for (const t of [-1, 1]) {
    const order = (d1, h1, d2, h2) => (t > 0 ? [d1, h1, d2, h2] : [d2, h2, d1, h1])
    buildRibbon(scene, curbMat, () => order(t * 9, 0.01, t * 9.96, 0.055), { uScale: 1, vScale: 0.25 })
    buildRibbon(scene, grassMat, () => order(t * 9.96, 0.055, t * 11.35, 0.01), { uScale: 0.4, vScale: 0.35 })
    buildRibbon(scene, gravelMat, () => order(t * 11.35, 0.01, t * 14.23, 0.01), { uScale: 0.75, vScale: 0.35 })
    buildRibbon(scene, railMat, () => order(t * 14.22, -0.05, t * 14.22, 0.95), { uScale: 1, vScale: 0.35, receiveShadow: false })
    buildRibbon(scene, grassMat, () => order(t * 14.1, -0.03, t * 23.5, -0.45), { uScale: 1.8, vScale: 0.35, skipBridge: true })
    buildRibbon(scene, grassMat, () => order(t * 23.5, -0.45, t * 28.5, -55), { uScale: 3.0, vScale: 0.35, skipBridge: true, receiveShadow: false })
  }

  // 3. Instanced roadside wild grass & wildflower tufts lining both edges (Fuji Drift look!)
  const tuftTex = createFoliageCardTex('grassTuft')
  const tuftMat = new T.MeshStandardMaterial({
    map: tuftTex,
    alphaTest: 0.38,
    roughness: 0.88,
    metalness: 0.02,
    side: T.DoubleSide,
  })
  const tuftMatrices = []
  const dummy = new T.Object3D()
  const bridgeUnder = (n) => Math.hypot(n.p.x, n.p.z) < 82 && n.p.y < 12
  for (let i = 0; i < segments; i += 3) {
    const n = nodes[i]
    if (n.bridge || bridgeUnder(n)) continue
    const s = i * step
    for (const t of [-1, 1]) {
      const dist = 14.95 + rnd() * 2.8
      const pos = at(s, t * dist, 0.52)
      const sc = 0.85 + rnd() * 0.65
      const baseRot = rnd() * Math.PI
      for (let k = 0; k < 2; k++) {
        dummy.position.copy(pos)
        dummy.rotation.set(0, baseRot + k * (Math.PI * 0.5), 0)
        dummy.scale.set(1.65 * sc, 1.15 * sc, 1)
        dummy.updateMatrix()
        tuftMatrices.push(dummy.matrix.clone())
      }
    }
  }
  const tuftGeo = new T.PlaneGeometry(1, 1)
  const tuftInst = new T.InstancedMesh(tuftGeo, tuftMat, tuftMatrices.length)
  tuftMatrices.forEach((m, idx) => tuftInst.setMatrixAt(idx, m))
  tuftInst.instanceMatrix.needsUpdate = true
  scene.add(tuftInst)

  if (!tour) {
    // Distant shoreline hills & iconic Monas silhouette (Lake & Mountains come from fujiEnv.js)
    const world = batch(scene, { roughness: 0.9, metalness: 0.04 })
    for (let i = 0; i < 48; i++) {
      const a = i * 2.4,
        x = Math.sin(a),
        z = Math.cos(a),
        d = 760 + rnd() * 240
      world.ball(i % 2 ? '#3f6845' : '#537b4c', x * d, -18, z * d, 160, 44 + rnd() * 68, 175)
    }
    world.box(paper, -385, 70, -620, 23, 175, 23)
    world.box(paper, -385, 155, -620, 44, 13, 44)
    world.ball('#ffcc4e', -385, 176, -620, 12, 22, 12)
    world.end()
  }

  function banner(word, p, w, h) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 80
    const g = c.getContext('2d')
    g.fillStyle = '#fff7d3'
    g.fillRect(0, 0, 512, 80)
    g.fillStyle = '#c4312d'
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

  // Structural rail backing, bridge pillars, fences, tire stacks, flags & utility poles
  const poleTops = []
  const barkTex = createBarkPBR()
  const barkMat = new T.MeshStandardMaterial({
    map: barkTex.map,
    bumpMap: barkTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.92,
    metalness: 0.02,
  })
  const trunkMatrices = []
  const sakuraCards = []
  const leafCards = []
  const pineCards = []

  for (let start = 0; start < segments; start += 50) {
    const b = batch(scene, { roughness: 0.78, metalness: 0.14 })
    for (let i = start; i < Math.min(start + 50, segments); i++) {
      const s = i * step,
        n = nodes[i],
        az = Math.atan2(n.r.z, -n.r.x) + Math.PI
      for (const t of [-1, 1]) {
        // Guardrail cap & back support
        const a0 = at(s, t * 14.22, 0.95),
          a1 = at(s, t * 14.56, 0.95),
          a2 = at(s + step, t * 14.22, 0.95),
          a3 = at(s + step, t * 14.56, 0.95)
        b.face('#8e98a3', a0, a1, a2, a1, a3, a2)
        if (n.bridge) {
          const u0 = at(s, 0, -1.05),
            u1 = at(s, t * 14.65, -1.05),
            u2 = at(s + step, 0, -1.05),
            u3 = at(s + step, t * 14.65, -1.05)
          b.face('#6b707d', u0, u1, u2, u1, u3, u2)
          if (i % 14 === 0) b.box('#8d867c', ...at(s, t * 10, -13), 3, 24, 3)
          continue
        }
        if (tour || bridgeUnder(n)) continue
        if (i % 2 === 0) b.box('#677580', ...at(s, t * 14.52, 1.47), 0.113, 2.6, 0.13)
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

        // Wooden utility poles + crossarms + collect wire attachment points (Fuji Drift frame_05!)
        if (t === 1 && i % 16 === 0) {
          const basePos = at(s, 17.3, 0)
          dummy.position.set(basePos.x, basePos.y + 5.6, basePos.z)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(0.52, 11.4, 0.52)
          dummy.updateMatrix()
          trunkMatrices.push(dummy.matrix.clone())
          b.box('#453528', ...at(s, 17.3, 10.6), 2.5, 0.18, 0.18, 0, az)
          b.box('#453528', ...at(s, 17.3, 9.6), 2.0, 0.15, 0.15, 0, az)
          poleTops.push([at(s, 16.4, 10.6), at(s, 18.2, 10.6), at(s, 17.3, 9.6)])
        }

        // Photorealistic Alpha-Cutout Foliage Trees (ZERO faceted geometric balls!)
        if (i % 4 === 0) {
          const x = 18.8 + rnd() * 5.2
          const h = 6.2 + rnd() * 6.5
          const pos = at(s, t * x, 0)
          const kindRoll = (i + (t > 0 ? 1 : 0)) % 12
          const isSakura = kindRoll === 0 || kindRoll === 5
          const isPine = !isSakura && kindRoll % 3 === 0

          // Tapered bark trunk
          dummy.position.set(pos.x, pos.y + h * 0.34, pos.z)
          dummy.rotation.set((rnd() - 0.5) * 0.08, rnd() * Math.PI, (rnd() - 0.5) * 0.08)
          dummy.scale.set(1.0 + rnd() * 0.35, h * 0.72, 1.0 + rnd() * 0.35)
          dummy.updateMatrix()
          trunkMatrices.push(dummy.matrix.clone())

          // 6 volumetric intersecting alpha-cutout canopy cards per tree
          const targetArr = isSakura ? sakuraCards : isPine ? pineCards : leafCards
          const crownY = pos.y + h * (isPine ? 0.64 : 0.78)
          const crownR = (isSakura ? 5.8 : isPine ? 4.4 : 5.4) + rnd() * 2.2
          for (let c = 0; c < 6; c++) {
            const ang = (c / 6) * Math.PI * 2 + rnd() * 0.45
            const rad = c < 2 ? 0.4 : crownR * 0.26
            dummy.position.set(
              pos.x + Math.cos(ang) * rad,
              crownY + (c === 0 ? crownR * 0.18 : (rnd() - 0.4) * crownR * 0.36),
              pos.z + Math.sin(ang) * rad,
            )
            dummy.rotation.set(
              (rnd() - 0.5) * 0.55,
              ang + Math.PI * 0.25,
              (rnd() - 0.5) * 0.4,
            )
            const sCard = crownR * (c === 0 ? 0.92 : 0.72 + rnd() * 0.32)
            dummy.scale.set(sCard, sCard * (isPine ? 1.25 : 0.92), 1)
            dummy.updateMatrix()
            targetArr.push(dummy.matrix.clone())
          }
        }
      }
    }
    b.end()
  }

  // Build InstancedMeshes for tree trunks & photorealistic alpha-cutout canopies (fast 4 draw calls!)
  if (trunkMatrices.length) {
    const trunkGeo = new T.CylinderGeometry(0.18, 0.38, 1, 8)
    const trunkInst = new T.InstancedMesh(trunkGeo, barkMat, trunkMatrices.length)
    trunkMatrices.forEach((m, i) => trunkInst.setMatrixAt(i, m))
    trunkInst.instanceMatrix.needsUpdate = true
    scene.add(trunkInst)
  }
  const addCanopyLayer = (cards, kind) => {
    if (!cards.length) return
    const mat = new T.MeshStandardMaterial({
      map: createFoliageCardTex(kind),
      alphaTest: 0.42,
      roughness: 0.85,
      metalness: 0.02,
      side: T.DoubleSide,
    })
    const inst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, cards.length)
    const tint = new T.Color()
    cards.forEach((m, i) => {
      inst.setMatrixAt(i, m)
      const shade = 0.88 + ((i * 37) % 24) * 0.01
      tint.setRGB(shade, shade, shade)
      inst.setColorAt(i, tint)
    })
    inst.instanceMatrix.needsUpdate = true
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
    scene.add(inst)
  }
  addCanopyLayer(sakuraCards, 'sakura')
  addCanopyLayer(leafCards, 'leaf')
  addCanopyLayer(pineCards, 'pine')

  // Real sagging catenary power lines connecting consecutive utility poles!
  if (poleTops.length > 1) {
    const wirePos = []
    for (let i = 0; i < poleTops.length - 1; i++) {
      const cur = poleTops[i]
      const nxt = poleTops[i + 1]
      if (cur[0].distanceTo(nxt[0]) > 95) continue
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        const pA = cur[wIdx]
        const pB = nxt[wIdx]
        const steps = 6
        for (let k = 0; k < steps; k++) {
          const t0 = k / steps
          const t1 = (k + 1) / steps
          const sag0 = -Math.sin(t0 * Math.PI) * 1.35
          const sag1 = -Math.sin(t1 * Math.PI) * 1.35
          wirePos.push(
            pA.x + (pB.x - pA.x) * t0,
            pA.y + (pB.y - pA.y) * t0 + sag0,
            pA.z + (pB.z - pA.z) * t0,
            pA.x + (pB.x - pA.x) * t1,
            pA.y + (pB.y - pA.y) * t1 + sag1,
            pA.z + (pB.z - pA.z) * t1,
          )
        }
      }
    }
    if (wirePos.length) {
      const wg = new T.BufferGeometry()
      wg.setAttribute('position', new T.Float32BufferAttribute(wirePos, 3))
      scene.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: '#1b1d24' })))
    }
  }

  // Start/Finish checkered line
  const pit = batch(scene, { roughness: 0.76, metalness: 0.08 })
  for (let i = 0; i < 36; i++)
    for (let j = 0; j < 3; j++)
      pit.box((i + j) % 2 ? ink : paper, ...at(j * 0.5, i * 0.5 - 8.75, 0.04), 0.51, 0.028, 0.51)
  if (tour) {
    pit.end()
    boulevard(scene, banner)
    return () => {}
  }

  // Start/Finish Gantry + Textured Pit Shophouses + Grandstand + Ferris Wheel
  for (const t of [-1, 1]) {
    pit.box(paper, ...at(23, t * 13.55, 4.6), 0.92, 9.2, 1)
    pit.box(ink, ...at(23, t * 13.55, 2.4), 1, 4.8, 1.2)
  }
  pit.box(paper, ...at(23, 0, 9), 28, 2.41, 1.2)
  banner('MELATI   //   4WD', at(22.37, 0, 9), 15, 2.3)

  const pitFacadeMat = new T.MeshStandardMaterial({
    map: createFacadePBR(0),
    roughness: 0.82,
    metalness: 0.06,
  })
  const pitBoxGeo = new T.BoxGeometry(10.8, 10, 11.8)
  for (let i = -5; i < 12; i++) {
    const s = i * 11
    const bldg = mesh(scene, pitBoxGeo, pitFacadeMat)
    bldg.position.copy(at(s, -24, 4.6))
    pit.box(i % 3 === 0 ? red : '#8c3b32', ...at(s, -24, 10), 13.2, 0.9, 11.4)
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
