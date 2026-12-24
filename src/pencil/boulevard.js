import * as T from 'three'
import { batch, mesh } from './art.js'
import { at, node, nodes, step, segments } from './track.js'
import {
  createLampGlowTex,
  createGantrySignTex,
  createBillboardTex,
  createRukoStorefrontTex,
} from './textures.js'

// Authentic TB Simatupang Jakarta streetscape:
// - Left side: Real 3D extruded Jakarta Ruko/Bengkel/Warteg/Toko ATK storefronts packed wall-to-wall + Warung kiosks on konblok trotoar
// - Right side: Heavy square concrete JORR Toll Viaduct piers + tropical Jakarta shade trees behind viaduct
// - Overhead: Green Indonesian Highway Direction Signs (Rambu Hijau) flanked by Jakarta Billboards (DISEWAKAN, etc.) + streetlamps
export function boulevard(scene, tour) {
  const loader = new T.TextureLoader()
  const treeTex = loader.load('/assets/racing/jakarta_tree.webp')
  treeTex.colorSpace = T.SRGBColorSpace
  const treeMat = new T.MeshBasicMaterial({
    map: treeTex,
    alphaTest: 0.25,
    side: T.DoubleSide,
  })

  // 5 distinct authentic Jakarta ruko storefront materials
  const rukoMats = [0, 1, 2, 3, 4].map(
    (v) =>
      new T.MeshStandardMaterial({
        map: createRukoStorefrontTex(v),
        roughness: 0.82,
        metalness: 0.08,
      }),
  )
  const concreteMat = new T.MeshStandardMaterial({
    color: '#6e6c67',
    roughness: 0.9,
    metalness: 0.05,
  })
  const darkRoofMat = new T.MeshStandardMaterial({
    color: '#3f4146',
    roughness: 0.92,
    metalness: 0.06,
  })
  const kioskWoodMat = new T.MeshStandardMaterial({
    color: '#6b4226',
    roughness: 0.85,
  })
  const kioskGlowMat = new T.MeshStandardMaterial({
    color: '#ffdf8e',
    emissive: '#ffb838',
    emissiveIntensity: 0.85,
    roughness: 0.5,
  })

  const treeMatrices = []
  const lampPositions = []
  const dummy = new T.Object3D()
  const bridgeUnder = (n) => Math.hypot(n.p.x, n.p.z) < 82 && n.p.y < 12

  const props = batch(scene, { roughness: 0.72, metalness: 0.22 })
  const steel = '#3a404a'
  const pierCol = '#75726c'

  // 1. Left-side 3D Extruded Jakarta Rukos & Bengkel Servis (packed tightly along the konblok trotoar!)
  const rukoGeo = new T.BoxGeometry(1, 1, 1)
  for (let i = 0; i < segments; i += 4) {
    const s = i * step
    const n = nodes[i]
    if (n.bridge || bridgeUnder(n)) continue
    const yaw = Math.atan2(n.f.x, n.f.z)

    // Wall-to-wall 3D ruko block on LEFT side (d = -18.5, front face flush at d = -15.5)
    if (i % 4 === 0) {
      const wAlong = 13.8
      const depth = 6.2
      const h = 9.2 + ((i * 7) % 4) * 1.9
      const p = at(s, -18.5, h * 0.5 + 0.15)
      const frontMat = rukoMats[(i / 4) % rukoMats.length]
      // BoxGeometry faces: [+x, -x, +y, -y, +z, -z] -> +x faces toward road when rotated by yaw!
      const bMesh = mesh(scene, rukoGeo, [frontMat, concreteMat, darkRoofMat, darkRoofMat, concreteMat, concreteMat])
      bMesh.position.copy(p)
      bMesh.rotation.y = yaw
      bMesh.scale.set(depth, h, wAlong)
    }

    // 3D Warung Rokok / Jajanan Kiosk sitting right on the left konblok trotoar (like TB Simatupang!)
    if (i % 20 === 6) {
      const kp = at(s, -13.4, 1.35)
      const kBody = mesh(scene, rukoGeo, [kioskGlowMat, kioskWoodMat, kioskWoodMat, kioskWoodMat, kioskWoodMat, kioskWoodMat])
      kBody.position.copy(kp)
      kBody.rotation.y = yaw
      kBody.scale.set(1.6, 2.35, 2.8)
      // Overhanging corrugated warung roof
      props.box('#4a443f', ...at(s, -13.2, 2.68), 2.3, 0.16, 3.4, 0, yaw)
    }

    // Right-side Heavy Square Concrete JORR Toll Viaduct Piers every ~32m (d = +18.2, height 0 .. 7.1m)
    if (i % 8 === 0) {
      const pp = at(s, 18.2, 3.5)
      props.box(pierCol, pp.x, pp.y, pp.z, 2.9, 7.2, 2.9, 0, yaw)
      // Concrete pier cap beam supporting the toll deck
      const cap = at(s, 18.2, 6.45)
      props.box('#66645e', cap.x, cap.y, cap.z, 7.6, 1.1, 3.2, 0, yaw)
    }

    // Jakarta roadside shade trees behind the right-side viaduct & peeking behind left rukos
    if (i % 8 === 4 && s > 35) {
      const tp = at(s, 27.5, -0.2)
      const h = 12.5 + ((i * 5) % 4) * 1.4
      const rot = yaw + ((i % 3) - 1) * 0.4
      for (let k = 0; k < 2; k++) {
        dummy.position.set(tp.x, tp.y + h * 0.48, tp.z)
        dummy.rotation.set(0, rot + k * (Math.PI * 0.5), 0)
        dummy.scale.set(h * 0.96, h, 1)
        dummy.updateMatrix()
        treeMatrices.push(dummy.matrix.clone())
      }
    }

    // Left-side Jakarta Steel Utility / Streetlamp Poles + Warm Glow
    if (i % 8 === 2) {
      const postAngle = Math.atan2(-n.r.z, n.r.x)
      const lpBase = at(s, -10.8, 3.9)
      const lpTop = at(s, -9.8, 7.7)
      const lpBulb = at(s, -9.0, 7.45)
      props.box(steel, lpBase.x, lpBase.y, lpBase.z, 0.16, 7.8, 0.16, 0, postAngle)
      props.box(steel, lpTop.x, lpTop.y, lpTop.z, 2.1, 0.16, 0.22, 0, postAngle)
      props.ball('#ffe8a3', lpBulb.x, lpBulb.y, lpBulb.z, 0.42, 0.22, 0.42)
      if (i % 16 === 2) lampPositions.push(lpBulb)
    }
  }
  props.end()

  if (treeMatrices.length) {
    const inst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), treeMat, treeMatrices.length)
    treeMatrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }

  if (lampPositions.length) {
    const glowMat = new T.SpriteMaterial({
      map: createLampGlowTex(),
      color: '#ffd27a',
      transparent: true,
      opacity: 0.48,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    for (const lp of lampPositions) {
      const sp = new T.Sprite(glowMat)
      sp.position.copy(lp)
      sp.scale.setScalar(3.2)
      scene.add(sp)
    }
  }

  // 2. Overhead Green Highway Direction Signs (Rambu Hijau) + Jakarta Billboards (Baliho)
  const signMats = [0, 1].map((v) => new T.MeshBasicMaterial({ map: createGantrySignTex(tour, v), side: T.DoubleSide }))
  const billMats = [0, 1, 2].map((v) => new T.MeshBasicMaterial({ map: createBillboardTex(v), side: T.DoubleSide }))

  const gantries = batch(scene, { roughness: 0.55, metalness: 0.45 })
  const gantryPositions = [28, 360, 780, 1240, 1740, 2280, 2860, 3420]
  gantryPositions.forEach((s, idx) => {
    const n = node(s)
    if (n.bridge || bridgeUnder(n)) return
    const yaw = Math.atan2(n.f.x, n.f.z)
    const pL = at(s, -11.4, 4.9)
    const pR = at(s, 11.4, 4.9)
    const pTop = at(s, 0, 9.6)
    gantries.box('#4c545f', pL.x, pL.y, pL.z, 0.52, 9.8, 0.52, 0, yaw)
    gantries.box('#4c545f', pR.x, pR.y, pR.z, 0.52, 9.8, 0.52, 0, yaw)
    gantries.box('#5a626e', pTop.x, pTop.y, pTop.z, 23.4, 0.52, 0.52, 0, yaw)

    // Centered Green Highway Direction Sign (Rambu Hijau)
    const signPlane = mesh(scene, new T.PlaneGeometry(11.8, 3.2), signMats[idx % signMats.length])
    signPlane.position.copy(at(s - 0.34, 0.6, 9.6))
    signPlane.rotation.y = yaw + Math.PI

    // Jakarta Roadside Billboard (Baliho) mounted on the left gantry shoulder!
    const billPlane = mesh(scene, new T.PlaneGeometry(6.8, 3.4), billMats[idx % billMats.length])
    billPlane.position.copy(at(s + 14.0, -9.2, 8.6))
    billPlane.rotation.y = yaw + Math.PI
  })
  gantries.end()
}
