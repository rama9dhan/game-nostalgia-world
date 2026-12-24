import * as T from 'three'
import { batch } from './art.js'
import { at, nodes, step, segments } from './track.js'
import { createLampGlowTex } from './textures.js'

// === BALAP BAJAJ: 100% DRAMATIC TROPICAL COCONUT PALM TREES LINING BOTH SIDES (ZERO BUILDINGS!) ===
export function boulevard(scene, banner) {
  const amber = '#ffb241',
    petrol = '#226775',
    navy = '#2b2d4a',
    brick = '#bd4542'

  const loader = new T.TextureLoader()
  const palmTex = loader.load('/assets/racing/bajaj_palm.webp')
  palmTex.colorSpace = T.SRGBColorSpace
  const palmMat = new T.MeshBasicMaterial({
    map: palmTex,
    alphaTest: 0.25,
    side: T.DoubleSide,
  })

  let seed = 808
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const bridgeUnder = (n) => Math.hypot(n.p.x, n.p.z) < 82 && n.p.y < 12

  const palmMatrices = []
  const lampPositions = []
  const dummy = new T.Object3D()
  const lamps = batch(scene, { roughness: 0.6, metalness: 0.38 })

  for (let i = 0; i < segments; i += 3) {
    const s = i * step
    const n = nodes[i]
    if (n.bridge || bridgeUnder(n)) continue
    const faceAngle = (t) => Math.atan2(-n.r.x * t, -n.r.z * t)
    const postAngle = Math.atan2(-n.r.z, n.r.x)

    for (const t of [-1, 1]) {
      // Foreground tropical coconut palm row lining the road edge
      const dist1 = 17.2 + rnd() * 2.6
      const p1 = at(s, t * dist1, -0.3)
      const h1 = 13.8 + rnd() * 6.4
      const rot1 = faceAngle(t) + (rnd() - 0.5) * 0.9
      for (let k = 0; k < 2; k++) {
        dummy.position.set(p1.x, p1.y + h1 * 0.48, p1.z)
        dummy.rotation.set(0, rot1 + k * Math.PI * 0.5, 0)
        dummy.scale.set(h1 * 0.98, h1, 1)
        dummy.updateMatrix()
        palmMatrices.push(dummy.matrix.clone())
      }

      // Second dense tropical palm grove row behind for rich dramatic silhouette depth
      if (i % 6 === 0) {
        const dist2 = 24.0 + rnd() * 4.8
        const p2 = at(s, t * dist2, -0.5)
        const h2 = 16.5 + rnd() * 7.0
        const rot2 = rnd() * Math.PI
        for (let k = 0; k < 2; k++) {
          dummy.position.set(p2.x, p2.y + h2 * 0.48, p2.z)
          dummy.rotation.set(0, rot2 + k * Math.PI * 0.5, 0)
          dummy.scale.set(h2 * 1.0, h2, 1)
          dummy.updateMatrix()
          palmMatrices.push(dummy.matrix.clone())
        }
      }

      // Warm golden sunset streetlamps tucked cleanly along the palms for dramatic twilight glow
      if (i % 9 === 3) {
        const lpBase = at(s, t * 15.6, 3.6)
        const lpTop = at(s, t * 14.5, 7.1)
        const lpBulb = at(s, t * 13.5, 6.6)
        lamps.box(navy, lpBase.x, lpBase.y, lpBase.z, 0.18, 7.2, 0.18, 0, postAngle)
        lamps.box(navy, lpTop.x, lpTop.y, lpTop.z, 2.3, 0.18, 0.24, 0, postAngle)
        lamps.ball('#ffe89c', lpBulb.x, lpBulb.y, lpBulb.z, 0.46, 0.6, 0.46)
        if (i % 18 === 3) lampPositions.push(lpBulb)
      }
    }
  }
  lamps.end()

  if (palmMatrices.length) {
    const inst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), palmMat, palmMatrices.length)
    palmMatrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }

  // Dramatic warm glowing golden streetlamp halos
  if (lampPositions.length) {
    const glowMat = new T.SpriteMaterial({
      map: createLampGlowTex(),
      color: '#ffbe58',
      transparent: true,
      opacity: 0.65,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    for (const lp of lampPositions) {
      const sp = new T.Sprite(glowMat)
      sp.position.copy(lp)
      sp.scale.setScalar(4.0)
      scene.add(sp)
    }
  }

  // Festive Start Arch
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
