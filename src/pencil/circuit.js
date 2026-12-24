import { boulevard } from './boulevard.js'
import * as T from 'three'
import { at, nodes, step, segments } from './track.js'
import { batch, mesh, paper, ink } from './art.js'
import {
  createRoadPBR,
  createCurbPBR,
  createSidewalkPBR,
  createGuardrailPBR,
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

// Continuous gap-free vertical building facade ribbon along the street (u along road, v bottom->top)
function buildFacadeRibbon(scene, mat, side, dWall, yBot, yTop, repeatPerSeg, skipBridge = true) {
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

  // 1. Realistic Jakarta 3-lane urban asphalt, black-white kanstin curb & concrete trotoar
  const roadTex = createRoadPBR(tour)
  const asphaltMat = new T.MeshStandardMaterial({
    map: roadTex.map,
    roughnessMap: roadTex.roughnessMap,
    bumpMap: roadTex.bumpMap,
    bumpScale: 0.05,
    roughness: 0.74,
    metalness: 0.08,
    envMapIntensity: 1.2,
    side: T.DoubleSide,
  })
  const curbMat = new T.MeshStandardMaterial({
    map: createCurbPBR(),
    roughness: 0.85,
    metalness: 0.04,
    side: T.DoubleSide,
  })
  const sidewalkTex = createSidewalkPBR(tour)
  const sidewalkMat = new T.MeshStandardMaterial({
    map: sidewalkTex.map,
    bumpMap: sidewalkTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.9,
    metalness: 0.03,
    side: T.DoubleSide,
  })
  const parapetMat = new T.MeshStandardMaterial({
    map: createGuardrailPBR(),
    roughness: 0.82,
    metalness: 0.08,
    side: T.DoubleSide,
  })

  // Main 3-lane Jakarta avenue ribbon
  buildRibbon(scene, asphaltMat, () => [-9, 0, 9, 0], { uScale: 1, vScale: 1 / 6, receiveShadow: true })

  // Continuous black-and-white Jakarta kanstin curb + concrete trotoar on BOTH sides
  for (const t of [-1, 1]) {
    const order = (d1, h1, d2, h2) => (t > 0 ? [d1, h1, d2, h2] : [d2, h2, d1, h1])
    // Vertical face of kanstin curb
    buildRibbon(scene, curbMat, () => order(t * 9.0, 0.0, t * 9.05, 0.16), { uScale: 0.2, vScale: 0.3 })
    // Top face of kanstin curb
    buildRibbon(scene, curbMat, () => order(t * 9.05, 0.16, t * 9.95, 0.16), { uScale: 0.8, vScale: 0.3 })
    // Continuous pedestrian concrete trotoar (d = 9.95 .. 14.35)
    buildRibbon(scene, sidewalkMat, () => order(t * 9.95, 0.16, t * 14.35, 0.16), { uScale: 1.0, vScale: 0.35 })
    // Low concrete parapet on bridge/flyover segments so player sees the Jakarta skyline
    buildRibbon(scene, parapetMat, () => order(t * 14.22, 0.0, t * 14.22, 1.15), {
      uScale: 1,
      vScale: 0.35,
      onlyBridge: true,
      receiveShadow: false,
    })
  }

  // 2. CONTINUOUS GAP-FREE WALL-TO-WALL JAKARTA BUILDING CORRIDORS ("DEMPET-DEMPET, GAADA BOLONG!")
  // Mini 4WD -> Jl. M.H. Thamrin skyscrapers (thamrin_wall.jpg, tall 27m wall-to-wall)
  // Balap Bajaj -> Area Monas / Medan Merdeka / Sabang shophouses & colonial heritage (monas_wall.jpg, 19m wall-to-wall)
  const wallTex = loader.load(tour ? '/assets/racing/monas_wall.jpg' : '/assets/racing/thamrin_wall.jpg')
  wallTex.colorSpace = T.SRGBColorSpace
  wallTex.wrapS = T.MirroredRepeatWrapping
  wallTex.wrapT = T.ClampToEdgeWrapping
  wallTex.anisotropy = 8

  const wallMat = new T.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.78,
    metalness: tour ? 0.06 : 0.22,
    side: T.DoubleSide,
  })
  const roofMat = new T.MeshStandardMaterial({
    color: tour ? '#4a4542' : '#3a414d',
    roughness: 0.92,
    metalness: 0.08,
    side: T.DoubleSide,
  })

  const wallHeight = tour ? 19.5 : 27.5
  const repeatPerSeg = tour ? 0.11 : 0.095
  for (const t of [-1, 1]) {
    const order = (d1, h1, d2, h2) => (t > 0 ? [d1, h1, d2, h2] : [d2, h2, d1, h1])
    // Primary continuous wall-to-wall street facade flush with the trotoar edge (zero gap!)
    buildFacadeRibbon(scene, wallMat, t, 14.3, -0.4, wallHeight, repeatPerSeg, true)
    // Solid rooftop cap behind facade so elevated bridge views never see hollow walls
    buildRibbon(scene, roofMat, () => order(t * 14.3, wallHeight, t * 28.0, wallHeight), {
      uScale: 1,
      vScale: 0.2,
      skipBridge: true,
      receiveShadow: false,
    })
    // Solid lower concrete skirt below ground so hills never show gaps under buildings
    buildRibbon(scene, roofMat, () => order(t * 14.35, -0.4, t * 28.0, -40.0), {
      uScale: 1,
      vScale: 0.2,
      skipBridge: true,
      receiveShadow: false,
    })
  }

  // 3. Bridge deck underside & concrete support piers
  for (let start = 0; start < segments; start += 50) {
    const b = batch(scene, { roughness: 0.82, metalness: 0.1 })
    for (let i = start; i < Math.min(start + 50, segments); i++) {
      const s = i * step
      const n = nodes[i]
      if (!n.bridge) continue
      for (const t of [-1, 1]) {
        const u0 = at(s, 0, -1.05),
          u1 = at(s, t * 14.5, -1.05),
          u2 = at(s + step, 0, -1.05),
          u3 = at(s + step, t * 14.5, -1.05)
        b.face('#6b7078', u0, u1, u2, u1, u3, u2)
        if (i % 14 === 0) b.box('#7a7d82', ...at(s, t * 10, -13), 2.8, 24, 2.8)
      }
    }
    b.end()
  }

  // 4. Start/Finish checkered line
  const pit = batch(scene, { roughness: 0.78, metalness: 0.08 })
  for (let i = 0; i < 36; i++)
    for (let j = 0; j < 3; j++)
      pit.box((i + j) % 2 ? ink : paper, ...at(j * 0.5, i * 0.5 - 8.75, 0.04), 0.51, 0.028, 0.51)
  pit.end()

  // 5. Jakarta street furniture: Angsana/Trembesi shade trees, Rambu Hijau overhead signs, MRT/Flyover viaducts & streetlamps
  boulevard(scene, tour)

  return () => {}
}
