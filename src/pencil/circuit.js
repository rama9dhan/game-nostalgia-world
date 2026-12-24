import { boulevard } from './boulevard.js'
import * as T from 'three'
import { at, nodes, step, segments } from './track.js'
import { batch, mesh, paper, red, ink } from './art.js'
import {
  createRoadPBR,
  createGrassPBR,
  createGravelPBR,
  createCurbPBR,
  createGuardrailPBR,
  createFoliageCardTex,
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
  const loader = new T.TextureLoader()
  const loadSprite = (url) => {
    const tex = loader.load(url)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  // Shared photorealistic PBR road/shoulder/guardrail materials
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
    metalness: 0.52,
    envMapIntensity: 1.15,
    side: T.DoubleSide,
  })

  // 1. Main photorealistic asphalt road ribbon
  buildRibbon(scene, asphaltMat, () => [-9, 0, 9, 0], { uScale: 1, vScale: 1 / 6, receiveShadow: true })

  // 2. Textured curbs, lush meadow shoulders, gravel verges & steel guardrails
  for (const t of [-1, 1]) {
    const order = (d1, h1, d2, h2) => (t > 0 ? [d1, h1, d2, h2] : [d2, h2, d1, h1])
    buildRibbon(scene, curbMat, () => order(t * 9, 0.01, t * 9.96, 0.055), { uScale: 1, vScale: 0.25 })
    buildRibbon(scene, grassMat, () => order(t * 9.96, 0.055, t * 11.35, 0.01), { uScale: 0.4, vScale: 0.35 })
    buildRibbon(scene, gravelMat, () => order(t * 11.35, 0.01, t * 14.23, 0.01), { uScale: 0.75, vScale: 0.35 })
    buildRibbon(scene, railMat, () => order(t * 14.22, -0.05, t * 14.22, 0.95), { uScale: 1, vScale: 0.35, receiveShadow: false })
    buildRibbon(scene, grassMat, () => order(t * 14.1, -0.03, t * 26.0, -0.5), { uScale: 2.0, vScale: 0.35, skipBridge: true })
    buildRibbon(scene, grassMat, () => order(t * 26.0, -0.5, t * 32.0, -55), { uScale: 3.0, vScale: 0.35, skipBridge: true, receiveShadow: false })
  }

  // 3. Instanced roadside wild grass & wildflower tufts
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
      const dist = 15.0 + rnd() * 2.5
      const pos = at(s, t * dist, 0.48)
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
  const tuftInst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), tuftMat, tuftMatrices.length)
  tuftMatrices.forEach((m, idx) => tuftInst.setMatrixAt(idx, m))
  tuftInst.instanceMatrix.needsUpdate = true
  scene.add(tuftInst)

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

  // Structural rail backing, bridge pillars, tire stacks & flags (NO floating wires or ugly boxes!)
  for (let start = 0; start < segments; start += 50) {
    const b = batch(scene, { roughness: 0.78, metalness: 0.14 })
    for (let i = start; i < Math.min(start + 50, segments); i++) {
      const s = i * step,
        n = nodes[i]
      for (const t of [-1, 1]) {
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
      }
    }
    b.end()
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

  // === MINI 4WD: NANO BANANA PAINTED TREE & PIT PAVILION SPRITES ===
  const sakuraMat = new T.MeshBasicMaterial({
    map: loadSprite('/assets/racing/mini4wd_tree_sakura.webp'),
    alphaTest: 0.25,
    side: T.DoubleSide,
  })
  const greenMat = new T.MeshBasicMaterial({
    map: loadSprite('/assets/racing/mini4wd_tree_green.webp'),
    alphaTest: 0.25,
    side: T.DoubleSide,
  })
  const pitMat = new T.MeshBasicMaterial({
    map: loadSprite('/assets/racing/mini4wd_pit.webp'),
    alphaTest: 0.25,
    side: T.DoubleSide,
  })

  const sakuraMats = []
  const greenMats = []
  for (let i = 0; i < segments; i += 6) {
    const s = i * step
    const n = nodes[i]
    if (s < 155 || s > 3760 || n.bridge || bridgeUnder(n)) continue
    for (const t of [-1, 1]) {
      const dist = 18.8 + rnd() * 5.0
      const base = at(s, t * dist, -0.35)
      const h = 11.5 + rnd() * 6.5
      const w = h * 1.02
      const isSakura = (i + (t > 0 ? 3 : 0)) % 12 === 0
      const target = isSakura ? sakuraMats : greenMats
      const rotBase = rnd() * Math.PI
      // Intersecting cross-billboard planes so trees look lush from every angle!
      for (let k = 0; k < 2; k++) {
        dummy.position.set(base.x, base.y + h * 0.48, base.z)
        dummy.rotation.set(0, rotBase + k * Math.PI * 0.5, 0)
        dummy.scale.set(w, h, 1)
        dummy.updateMatrix()
        target.push(dummy.matrix.clone())
      }
    }
  }
  const spriteGeo = new T.PlaneGeometry(1, 1)
  if (sakuraMats.length) {
    const inst = new T.InstancedMesh(spriteGeo, sakuraMat, sakuraMats.length)
    sakuraMats.forEach((m, i) => inst.setMatrixAt(i, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }
  if (greenMats.length) {
    const inst = new T.InstancedMesh(spriteGeo, greenMat, greenMats.length)
    greenMats.forEach((m, i) => inst.setMatrixAt(i, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }

  // Charming Start/Finish Arch
  for (const t of [-1, 1]) {
    pit.box(paper, ...at(23, t * 13.55, 4.6), 0.92, 9.2, 1)
    pit.box(ink, ...at(23, t * 13.55, 2.4), 1, 4.8, 1.2)
  }
  pit.box(paper, ...at(23, 0, 9), 28, 2.41, 1.2)
  pit.end()
  banner('MELATI   //   4WD', at(22.37, 0, 9), 15, 2.3)

  // Grounded Nano Banana Wooden Lakeside Pit Pavilions lining BOTH sides of start straight
  const pitGeo = new T.PlaneGeometry(16.5, 16.5)
  for (let i = -3; i <= 7; i++) {
    const s = i * 19 + 4
    const n = nodes[Math.floor(((s % 3850) + 3850) / step) % segments]
    for (const t of [-1, 1]) {
      const p = at(s, t * 23.0, 0)
      const card = mesh(scene, pitGeo, pitMat)
      card.position.set(p.x, p.y + 7.2, p.z)
      card.rotation.y = Math.atan2(-n.r.x * t, -n.r.z * t)
    }
  }

  return (time) => {
    flags.forEach((f, i) => {
      f.rotation.y = 0.52 * Math.sin(time * 3 + i)
    })
  }
}
