import * as T from 'three'
import { batch, mesh } from './art.js'
import { at, node, nodes } from './track.js'
import { createLampGlowTex } from './textures.js'

// Aesthetic Jakarta 2005 sunset street circuit using Nano Banana watercolor ruko & coconut palm sprites.
// ZERO floating roofs, ZERO boxy skyscrapers, cleanly grounded at road elevation.
export function boulevard(scene, banner) {
  const amber = '#ffb241',
    petrol = '#226775',
    navy = '#2b2d4a',
    brick = '#bd4542'

  const loader = new T.TextureLoader()
  const loadSprite = (url) => {
    const tex = loader.load(url)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  const ruko1Mat = new T.MeshBasicMaterial({
    map: loadSprite('/assets/racing/bajaj_ruko_1.webp'),
    alphaTest: 0.25,
    side: T.DoubleSide,
  })
  const ruko2Mat = new T.MeshBasicMaterial({
    map: loadSprite('/assets/racing/bajaj_ruko_2.webp'),
    alphaTest: 0.25,
    side: T.DoubleSide,
  })
  const palmMat = new T.MeshBasicMaterial({
    map: loadSprite('/assets/racing/bajaj_palm.webp'),
    alphaTest: 0.25,
    side: T.DoubleSide,
  })

  const ruko1Matrices = []
  const ruko2Matrices = []
  const palmMatrices = []
  const lampPositions = []
  const dummy = new T.Object3D()

  // Streetlamp posts (grounded neatly outside guardrail)
  const lamps = batch(scene, { roughness: 0.65, metalness: 0.35 })

  for (let i = 0; i < 260; i++) {
    const s = i * 14.8
    const n = node(s)
    const faceAngle = (t) => Math.atan2(-n.r.x * t, -n.r.z * t)
    const off = (t, d, y) => at(s, t * d, y)

    for (const t of [-1, 1]) {
      const p = off(t, 25.5, 0)
      const clear = nodes.every((v) => Math.hypot(v.p.x - p.x, v.p.z - p.z) > 21)

      // Grounded Nano Banana Jakarta Shophouses / Ruko sprites facing the road
      if (clear && i % 2 === 0 && !(i > 4 && i < 10 && t === 1)) {
        const w = 16.5 + ((i * 7) % 5) * 1.1
        const h = w * 1.06
        dummy.position.set(p.x, p.y + h * 0.45, p.z)
        dummy.rotation.set(0, faceAngle(t), 0)
        dummy.scale.set(w, h, 1)
        dummy.updateMatrix()
        if ((i + (t > 0 ? 1 : 0)) % 4 === 0) ruko2Matrices.push(dummy.matrix.clone())
        else ruko1Matrices.push(dummy.matrix.clone())
      }

      // Grounded lush golden-hour Coconut Palm sprites
      if (i % 3 === 0) {
        const pp = off(t, 17.8, -0.25)
        const h = 13.5 + ((i * 11) % 6) * 1.2
        const rot = faceAngle(t) + ((i % 3) - 1) * 0.35
        dummy.position.set(pp.x, pp.y + h * 0.48, pp.z)
        dummy.rotation.set(0, rot, 0)
        dummy.scale.set(h * 0.98, h, 1)
        dummy.updateMatrix()
        palmMatrices.push(dummy.matrix.clone())
      } else if (i % 3 === 1) {
        // Warm streetlamp post + glowing lantern halo
        const lpBase = off(t, 15.6, 3.6)
        const lpTop = off(t, 14.5, 7.1)
        const lpBulb = off(t, 13.5, 6.6)
        const postAngle = Math.atan2(-n.r.z, n.r.x)
        lamps.box(navy, lpBase.x, lpBase.y, lpBase.z, 0.18, 7.2, 0.18, 0, postAngle)
        lamps.box(navy, lpTop.x, lpTop.y, lpTop.z, 2.3, 0.18, 0.24, 0, postAngle)
        lamps.ball('#ffe89c', lpBulb.x, lpBulb.y, lpBulb.z, 0.46, 0.6, 0.46)
        if (i % 6 === 1) lampPositions.push(lpBulb)
      }
    }
  }
  lamps.end()

  const planeGeo = new T.PlaneGeometry(1, 1)
  if (ruko1Matrices.length) {
    const inst = new T.InstancedMesh(planeGeo, ruko1Mat, ruko1Matrices.length)
    ruko1Matrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }
  if (ruko2Matrices.length) {
    const inst = new T.InstancedMesh(planeGeo, ruko2Mat, ruko2Matrices.length)
    ruko2Matrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }
  if (palmMatrices.length) {
    const inst = new T.InstancedMesh(planeGeo, palmMat, palmMatrices.length)
    palmMatrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }

  // Warm glowing golden streetlamp halos
  if (lampPositions.length) {
    const glowMat = new T.SpriteMaterial({
      map: createLampGlowTex(),
      color: '#ffcf70',
      transparent: true,
      opacity: 0.52,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    for (const lp of lampPositions) {
      const sp = new T.Sprite(glowMat)
      sp.position.copy(lp)
      sp.scale.setScalar(3.4)
      scene.add(sp)
    }
  }

  // Festive Jakarta Start Arch
  const arch = batch(scene, { roughness: 0.72, metalness: 0.1 })
  for (const t of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      arch.box(i % 2 ? brick : amber, ...at(23, t * 13.25, i * 1.8 + 0.9), 1.9, 1.8, 2.1)
    arch.box(petrol, ...at(23, t * 12, 10), 6, 1.16, 3)
    arch.ball(amber, ...at(23, t * 13.2, 12), 1.37, 1.99, 1.37)
  }
  arch.box(petrol, ...at(23, 0, 9.4), 26, 3.2, 1.35)
  arch.box(amber, ...at(23, 0, 11.15), 26.5, 0.47, 1.83)
  for (let j = -11; j <= 11; j++) arch.ball('#ffce58', ...at(22.2, j, 7.9), 0.21, 0.21, 0.21)
  arch.end()
  banner('PIALA   JAKARTA', at(22.28, 0, 9.44), 18, 2.55)
}
