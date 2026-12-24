import * as T from 'three'
import { batch, mesh } from './art.js'
import { at, node, nodes, step, segments } from './track.js'
import { createLampGlowTex, createGantrySignTex } from './textures.js'

// Authentic Jakarta street props for BOTH Jl. M.H. Thamrin (Mini 4WD) and Area Monas (Balap Bajaj):
// - Lush grounded Jakarta Angsana / Trembesi roadside shade trees (jakarta_tree.webp)
// - Indonesian Green Overhead Highway Direction Signs (Rambu Hijau)
// - Elevated concrete Jakarta MRT / Flyover viaduct crossings
// - Realistic Jakarta urban streetlamps with warm amber glow
export function boulevard(scene, tour) {
  const loader = new T.TextureLoader()
  const treeTex = loader.load('/assets/racing/jakarta_tree.webp')
  treeTex.colorSpace = T.SRGBColorSpace
  const treeMat = new T.MeshBasicMaterial({
    map: treeTex,
    alphaTest: 0.25,
    side: T.DoubleSide,
  })

  const treeMatrices = []
  const lampPositions = []
  const dummy = new T.Object3D()
  const bridgeUnder = (n) => Math.hypot(n.p.x, n.p.z) < 82 && n.p.y < 12

  const lamps = batch(scene, { roughness: 0.55, metalness: 0.45 })
  const steel = '#39404a'

  for (let i = 0; i < segments; i += 4) {
    const s = i * step
    const n = nodes[i]
    if (n.bridge || bridgeUnder(n)) continue
    const faceAngle = (t) => Math.atan2(-n.r.x * t, -n.r.z * t)
    const postAngle = Math.atan2(-n.r.z, n.r.x)

    for (const t of [-1, 1]) {
      // Grounded lush Jakarta roadside shade trees along the trotoar (d = 11.4 .. 12.6)
      if (i % 8 === 0 && s > 40) {
        const p = at(s, t * (11.5 + ((i * 7) % 3) * 0.45), 0.14)
        const h = tour ? 10.5 + ((i * 5) % 4) * 1.1 : 11.2 + ((i * 3) % 4) * 1.0
        const w = h * 0.96
        const rot = faceAngle(t) + ((i % 3) - 1) * 0.25
        // Intersecting cross-planes so trees look dense and volumetric from every angle
        for (let k = 0; k < 2; k++) {
          dummy.position.set(p.x, p.y + h * 0.48, p.z)
          dummy.rotation.set(0, rot + k * (Math.PI * 0.5), 0)
          dummy.scale.set(w, h, 1)
          dummy.updateMatrix()
          treeMatrices.push(dummy.matrix.clone())
        }
      } else if (i % 8 === 4) {
        // Modern Jakarta urban streetlamp on the trotoar edge
        const lpBase = at(s, t * 10.55, 3.8)
        const lpTop = at(s, t * 9.65, 7.5)
        const lpBulb = at(s, t * 8.95, 7.25)
        lamps.box(steel, lpBase.x, lpBase.y, lpBase.z, 0.16, 7.6, 0.16, 0, postAngle)
        lamps.box(steel, lpTop.x, lpTop.y, lpTop.z, 2.0, 0.16, 0.22, 0, postAngle)
        lamps.ball('#ffebad', lpBulb.x, lpBulb.y, lpBulb.z, 0.42, 0.22, 0.42)
        if (i % 16 === 4) lampPositions.push(lpBulb)
      }
    }
  }
  lamps.end()

  if (treeMatrices.length) {
    const inst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), treeMat, treeMatrices.length)
    treeMatrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }

  // Warm streetlamp glow sprites
  if (lampPositions.length) {
    const glowMat = new T.SpriteMaterial({
      map: createLampGlowTex(),
      color: '#ffd27a',
      transparent: true,
      opacity: 0.46,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    for (const lp of lampPositions) {
      const sp = new T.Sprite(glowMat)
      sp.position.copy(lp)
      sp.scale.setScalar(3.1)
      scene.add(sp)
    }
  }

  // Indonesian Green Overhead Highway Direction Signs (Rambu Hijau) + Start Gantry
  const signTex0 = createGantrySignTex(tour, 0)
  const signTex1 = createGantrySignTex(tour, 1)
  const signMat0 = new T.MeshBasicMaterial({ map: signTex0, side: T.DoubleSide })
  const signMat1 = new T.MeshBasicMaterial({ map: signTex1, side: T.DoubleSide })

  const gantries = batch(scene, { roughness: 0.52, metalness: 0.48 })
  const gantryPositions = [24, 480, 1080, 1720, 2380, 3040]
  gantryPositions.forEach((s, idx) => {
    const n = node(s)
    if (n.bridge || bridgeUnder(n)) return
    const yaw = Math.atan2(n.f.x, n.f.z)
    const pL = at(s, -11.4, 4.9)
    const pR = at(s, 11.4, 4.9)
    const pTop = at(s, 0, 9.5)
    gantries.box('#4e5661', pL.x, pL.y, pL.z, 0.55, 9.8, 0.55, 0, yaw)
    gantries.box('#4e5661', pR.x, pR.y, pR.z, 0.55, 9.8, 0.55, 0, yaw)
    gantries.box('#5c6470', pTop.x, pTop.y, pTop.z, 23.4, 0.55, 0.55, 0, yaw)

    const signPlane = mesh(scene, new T.PlaneGeometry(13.8, 3.45), idx % 2 === 0 ? signMat0 : signMat1)
    const pSign = at(s - 0.34, 0, 9.5)
    signPlane.position.copy(pSign)
    signPlane.rotation.y = yaw + Math.PI
  })
  gantries.end()

  // Elevated Concrete Jakarta MRT / Flyover Viaduct Crossings overhead
  const viaduct = batch(scene, { roughness: 0.86, metalness: 0.08 })
  const viaductSpots = [260, 1380, 2720]
  for (const s of viaductSpots) {
    const n = node(s)
    if (n.bridge || bridgeUnder(n)) continue
    const yaw = Math.atan2(n.f.x, n.f.z)
    const pDeck = at(s, 0, 13.8)
    const pRailA = at(s - 2.3, 0, 15.1)
    const pRailB = at(s + 2.3, 0, 15.1)
    const pPierL = at(s, -13.2, 6.6)
    const pPierR = at(s, 13.2, 6.6)
    // Concrete elevated viaduct deck spanning wall-to-wall
    viaduct.box('#7b7d82', pDeck.x, pDeck.y, pDeck.z, 30.5, 1.55, 5.2, 0, yaw)
    viaduct.box('#8d9096', pRailA.x, pRailA.y, pRailA.z, 30.5, 1.15, 0.45, 0, yaw)
    viaduct.box('#8d9096', pRailB.x, pRailB.y, pRailB.z, 30.5, 1.15, 0.45, 0, yaw)
    // Heavy concrete piers tucked cleanly at building edge
    viaduct.box('#6b6e73', pPierL.x, pPierL.y, pPierL.z, 1.8, 13.2, 2.2, 0, yaw)
    viaduct.box('#6b6e73', pPierR.x, pPierR.y, pPierR.z, 1.8, 13.2, 2.2, 0, yaw)
  }
  viaduct.end()
}
