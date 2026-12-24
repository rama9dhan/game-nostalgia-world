import { boulevard } from './boulevard.js'
import { createJakartaTraffic } from './traffic.js'
import * as T from 'three'
import { at, nodes, step, segments } from './track.js'
import { batch, mesh, paper, ink } from './art.js'
import {
  createRoadPBR,
  createCurbPBR,
  createSidewalkPBR,
  createViaductConcreteTex,
  createGreenFenceTex,
} from './textures.js'

function buildRibbon(scene, mat, sideFn, { uScale = 1, vScale = 1 / 6, skipBridge = false, onlyBridge = false, receiveShadow = true } = {}) {
  const pos = []
  const uv = []
  const indices = []
  let vtx = 0
  for (let i = 0; i < segments; i++) {
    const n = nodes[i]
    if (skipBridge && n.bridge) continue
    if (onlyBridge && !n.bridge) continue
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
  if (!pos.length) return null
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m = mesh(scene, g, mat)
  m.receiveShadow = receiveShadow
  return m
}

function buildVerticalRibbon(scene, mat, side, dWall, yBot, yTop, repeatPerSeg, skipBridge = true) {
  const pos = []
  const uv = []
  const indices = []
  let vtx = 0
  for (let i = 0; i < segments; i++) {
    const n = nodes[i]
    if (skipBridge && n.bridge) continue
    const s0 = i * step
    const s1 = (i + 1) * step
    const p00 = at(s0, side * dWall, yBot)
    const p01 = at(s0, side * dWall, yTop)
    const p10 = at(s1, side * dWall, yBot)
    const p11 = at(s1, side * dWall, yTop)
    pos.push(p00.x, p00.y, p00.z, p01.x, p01.y, p01.z, p10.x, p10.y, p10.z, p11.x, p11.y, p11.z)
    const u0 = i * repeatPerSeg
    const u1 = (i + 1) * repeatPerSeg
    uv.push(u0, 0, u0, 1, u1, 0, u1, 1)
    if (side > 0) {
      indices.push(vtx, vtx + 1, vtx + 2, vtx + 2, vtx + 1, vtx + 3)
    } else {
      indices.push(vtx, vtx + 2, vtx + 1, vtx + 2, vtx + 3, vtx + 1)
    }
    vtx += 4
  }
  if (!pos.length) return null
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m = mesh(scene, g, mat)
  m.receiveShadow = false
  return m
}

export function circuit(scene, tour) {
  const loader = new T.TextureLoader()

  // 1. Dark 4-lane damp Jakarta asphalt, black-white kanstin curb & konblok trotoar
  const roadTex = createRoadPBR(tour)
  const asphaltMat = new T.MeshStandardMaterial({
    map: roadTex.map,
    roughnessMap: roadTex.roughnessMap,
    bumpMap: roadTex.bumpMap,
    bumpScale: 0.05,
    roughness: 0.62,
    metalness: 0.14,
    envMapIntensity: 1.35,
    side: T.DoubleSide,
  })
  const curbMat = new T.MeshStandardMaterial({
    map: createCurbPBR(),
    roughness: 0.85,
    metalness: 0.04,
    side: T.DoubleSide,
  })
  const sidewalkTex = createSidewalkPBR()
  const sidewalkMat = new T.MeshStandardMaterial({
    map: sidewalkTex.map,
    bumpMap: sidewalkTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.9,
    metalness: 0.03,
    side: T.DoubleSide,
  })
  const viaductTex = createViaductConcreteTex()
  const viaductMat = new T.MeshStandardMaterial({
    map: viaductTex,
    roughness: 0.88,
    metalness: 0.06,
    side: T.DoubleSide,
  })
  const viaductUndersideMat = new T.MeshStandardMaterial({
    color: '#52504c',
    roughness: 0.94,
    metalness: 0.04,
    side: T.DoubleSide,
  })
  const fenceMat = new T.MeshStandardMaterial({
    map: createGreenFenceTex(),
    alphaTest: 0.35,
    roughness: 0.55,
    metalness: 0.35,
    side: T.DoubleSide,
  })
  const hedgeMat = new T.MeshStandardMaterial({
    color: '#2d4c26',
    roughness: 0.92,
    metalness: 0.02,
    side: T.DoubleSide,
  })
  const underRoadMat = new T.MeshStandardMaterial({
    color: '#3c3e42',
    roughness: 0.94,
    metalness: 0.02,
    side: T.DoubleSide,
  })

  // Main 4-lane Jakarta Avenue
  buildRibbon(scene, asphaltMat, () => [-9, 0, 9, 0], { uScale: 1, vScale: 1 / 6, receiveShadow: true })

  // Both sides: Black-and-white Jakarta kanstin curb
  for (const t of [-1, 1]) {
    const order = (d1, h1, d2, h2) => (t > 0 ? [d1, h1, d2, h2] : [d2, h2, d1, h1])
    buildRibbon(scene, curbMat, () => order(t * 9.0, 0.0, t * 9.06, 0.18), { uScale: 0.2, vScale: 0.3 })
    buildRibbon(scene, curbMat, () => order(t * 9.06, 0.18, t * 9.95, 0.18), { uScale: 0.8, vScale: 0.3 })
    // Low concrete parapet on bridge segments
    buildRibbon(scene, viaductMat, () => order(t * 14.2, 0.0, t * 14.2, 1.15), {
      uScale: 1,
      vScale: 0.35,
      onlyBridge: true,
      receiveShadow: false,
    })
  }

  // LEFT SIDE (t = -1): Wide Konblok Trotoar + Gap-Free Skyline Backdrop Wall behind 3D Rukos
  buildRibbon(scene, sidewalkMat, () => [-15.8, 0.18, -9.95, 0.18], { uScale: 1.5, vScale: 0.35 })

  const wallTex = loader.load(tour ? '/assets/racing/monas_wall.jpg' : '/assets/racing/thamrin_wall.jpg')
  wallTex.colorSpace = T.SRGBColorSpace
  wallTex.wrapS = T.MirroredRepeatWrapping
  wallTex.wrapT = T.ClampToEdgeWrapping
  wallTex.anisotropy = 8
  const wallMat = new T.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.8,
    metalness: 0.12,
    side: T.DoubleSide,
  })
  // Continuous backdrop city facade behind the 3D left-side rukos so there is ZERO empty hole anywhere!
  buildVerticalRibbon(scene, wallMat, -1, 18.8, -0.5, tour ? 21 : 28, 0.095, true)
  buildRibbon(scene, underRoadMat, () => [-34, -36, -15.8, -0.4], { uScale: 1, vScale: 0.2, skipBridge: true, receiveShadow: false })

  // RIGHT SIDE (t = +1): TB SIMATUPANG SIGNATURE CONTINUOUS ELEVATED JORR TOLL VIADUCT!
  // 1) Narrow concrete curb & shaded ground strip under the viaduct
  buildRibbon(scene, sidewalkMat, () => [9.95, 0.18, 11.4, 0.18], { uScale: 0.5, vScale: 0.35 })
  buildRibbon(scene, underRoadMat, () => [11.4, 0.12, 34.0, 0.05], { uScale: 2, vScale: 0.3, skipBridge: true })
  // 2) Continuous dark-green iron fence (pagar hijau) right along the right curb
  buildVerticalRibbon(scene, fenceMat, 1, 10.65, 0.18, 1.85, 0.65, true)
  // 3) Planter shrub hedge behind the green fence
  buildVerticalRibbon(scene, hedgeMat, 1, 11.35, 0.18, 1.35, 0.3, true)
  // 4) CONTINUOUS ELEVATED CONCRETE JORR TOLL VIADUCT RUNNING ALONG THE ENTIRE RIGHT SIDE!
  // Outer facing concrete box-girder beam (y = 6.8 .. 10.8m)
  buildVerticalRibbon(scene, viaductMat, 1, 12.2, 6.8, 10.9, 0.22, true)
  // Shaded underside ceiling of the elevated toll deck (d = 12.2 .. 28.0 at y = 6.8m)
  buildRibbon(scene, viaductUndersideMat, () => [12.2, 6.8, 28.0, 6.8], { uScale: 1, vScale: 0.25, skipBridge: true, receiveShadow: false })
  // Top deck cap
  buildRibbon(scene, viaductMat, () => [12.2, 10.9, 28.0, 10.9], { uScale: 1, vScale: 0.25, skipBridge: true, receiveShadow: false })

  // Bridge underside & concrete piers on elevated sections
  for (let start = 0; start < segments; start += 50) {
    const b = batch(scene, { roughness: 0.84, metalness: 0.08 })
    for (let i = start; i < Math.min(start + 50, segments); i++) {
      const s = i * step
      const n = nodes[i]
      if (!n.bridge) continue
      for (const t of [-1, 1]) {
        const u0 = at(s, 0, -1.05),
          u1 = at(s, t * 14.5, -1.05),
          u2 = at(s + step, 0, -1.05),
          u3 = at(s + step, t * 14.5, -1.05)
        b.face('#5f636a', u0, u1, u2, u1, u3, u2)
        if (i % 14 === 0) b.box('#76787c', ...at(s, t * 10, -13), 2.8, 24, 2.8)
      }
    }
    b.end()
  }

  // Start/Finish checkered line
  const pit = batch(scene, { roughness: 0.78, metalness: 0.08 })
  for (let i = 0; i < 36; i++)
    for (let j = 0; j < 3; j++)
      pit.box((i + j) % 2 ? ink : paper, ...at(j * 0.5, i * 0.5 - 8.75, 0.04), 0.51, 0.028, 0.51)
  pit.end()

  // 3D Left-side Rukos/Bengkel, Warung kiosks, Right-side JORR Viaduct Piers, Rambu Hijau & Billboards
  boulevard(scene, tour)

  // LIVE 3D JAKARTA TRAFFIC FLEET (Blue Taxis, Red/White/Black MPVs with glowing brake lights, Box Trucks!)
  const animateTraffic = createJakartaTraffic(scene, tour)

  return (time) => {
    animateTraffic(time)
  }
}
