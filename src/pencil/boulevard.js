import * as T from 'three'
import { batch } from './art.js'
import { at, node, nodes } from './track.js'
import {
  createFacadePBR,
  createBarkPBR,
  createFoliageCardTex,
  createLampGlowTex,
} from './textures.js'

// Cinematic golden-hour Jakarta boulevard with photorealistic textured shophouses,
// feathery alpha-cutout palm fronds, blooming Tabebuya trees, Monas, and warm glowing lanterns.
export function boulevard(scene, banner) {
  const amber = '#ffb241',
    petrol = '#226775',
    navy = '#2b2d4a',
    brick = '#bd4542'

  const sky = batch(scene, { roughness: 0.72, metalness: 0.14 })
  for (let i = 0; i < 84; i++) {
    const a = i * 2.4,
      r = 745 + Math.sin(i * 12) * 56,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      h = 66 + ((i * 79) % 135)
    sky.box([navy, '#5f4e6b', '#8f6c6e'][i % 3], x, h * 0.5 - 18, z, 36, h, 34)
    for (let j = 0; j < h - 29; j += 15) sky.box(i % 4 ? amber : '#963d58', x, j, z, 37, 2.2, 35)
    if (i % 4 === 0) sky.cyl(navy, x, h - 14, z, 1.6, 39)
  }
  const monument = at(118, 55)
  const { x, z } = monument
  sky.box('#ffdb94', x, 18, z, 26, 14, 26)
  sky.box('#ffefba', x, 25, z, 42, 4, 42)
  sky.box('#ffeaca', x, 68, z, 9, 84, 9)
  sky.box('#fcd896', x, 110, z, 23, 6, 23)
  sky.box(navy, x, 114, z, 18, 3, 18)
  sky.ball('#ffb212', x, 122, z, 7, 9, 7)
  sky.ball('#ffdf46', x + 2, 129, z, 4, 10, 4, 0, 0, -0.26)
  sky.end()

  // Textured Indonesian shophouse / ruko facades (6 distinct photorealistic PBR variants)
  const facadeMats = Array.from({ length: 6 }, (_, idx) =>
    new T.MeshStandardMaterial({
      map: createFacadePBR(idx),
      roughness: 0.82,
      metalness: 0.06,
    }),
  )
  const facadeMatrices = Array.from({ length: 6 }, () => [])
  const barkTex = createBarkPBR()
  const barkMat = new T.MeshStandardMaterial({
    map: barkTex.map,
    bumpMap: barkTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.92,
  })
  const trunkMatrices = []
  const palmFronds = []
  const sakuraCards = []
  const lampPositions = []
  const dummy = new T.Object3D()

  for (let sector = 0; sector < 11; sector++) {
    const b = batch(scene, { roughness: 0.76, metalness: 0.12 })
    for (let j = 0; j < 25; j++) {
      for (const t of [-1, 1]) {
        const i = sector * 25 + j,
          s = i * 14,
          n = node(s),
          angle = Math.atan2(-n.r.z, n.r.x)
        const off = (d, y, z = 0) => at(s, t * d, y).addScaledVector(n.f, z)
        const item = (c, d, y, z, w, h, l) => b.box(c, ...off(d, y, z), w, h, l, 0, angle)
        const p = off(27, 0)
        const clear = nodes.every((v) => Math.hypot(v.p.x - p.x, v.p.z - p.z) > 23)

        if (clear && !(i > 5 && i < 11 && t === 1) && i % 7 !== 3) {
          const h = 8 + ((i * 7 + t + 1) % 5) * 3
          const vIdx = (i + (t > 0 ? 1 : 0)) % 6
          const pos = off(27, h * 0.5 - 1, 0)
          dummy.position.copy(pos)
          dummy.rotation.set(0, angle, 0)
          dummy.scale.set(6.2, h + 6, 12.9)
          dummy.updateMatrix()
          facadeMatrices[vIdx].push(dummy.matrix.clone())
          // Terracotta roof cap
          item(i % 2 ? '#8f3b32' : '#245861', 27, h + 2.3, 0, 6.8, 1.15, 13.5)
        }

        if (i % 2 === 0) {
          const pos = off(18.2, 0)
          if (i % 6 === 0) {
            // Blooming pink Tabebuya / Sakura tree with alpha-cutout blossom cards
            dummy.position.set(pos.x, pos.y + 3.8, pos.z)
            dummy.rotation.set(0, (i * 1.7) % Math.PI, 0)
            dummy.scale.set(0.95, 7.6, 0.95)
            dummy.updateMatrix()
            trunkMatrices.push(dummy.matrix.clone())
            for (let c = 0; c < 6; c++) {
              const ca = (c / 6) * Math.PI * 2 + i
              dummy.position.set(pos.x + Math.cos(ca) * 1.4, pos.y + 7.2 + (c % 2) * 1.3, pos.z + Math.sin(ca) * 1.4)
              dummy.rotation.set((c % 3 - 1) * 0.35, ca, (c % 2 ? 0.25 : -0.25))
              dummy.scale.set(5.4, 4.9, 1)
              dummy.updateMatrix()
              sakuraCards.push(dummy.matrix.clone())
            }
          } else {
            // Realistic tall tropical coconut palm with feathery alpha-cutout fronds
            dummy.position.set(pos.x, pos.y + 4.5, pos.z)
            dummy.rotation.set(0.06 * t, angle, 0)
            dummy.scale.set(0.82, 9.4, 0.82)
            dummy.updateMatrix()
            trunkMatrices.push(dummy.matrix.clone())
            for (let k = 0; k < 7; k++) {
              const fa = (k / 7) * Math.PI * 2 + i * 0.4
              dummy.position.set(pos.x + Math.cos(fa) * 2.1, pos.y + 8.7, pos.z + Math.sin(fa) * 2.1)
              dummy.rotation.set(0, -fa + Math.PI * 0.5, 0)
              dummy.rotateX(1.05 + (k % 2) * 0.22)
              dummy.scale.set(2.4, 4.8, 1)
              dummy.updateMatrix()
              palmFronds.push(dummy.matrix.clone())
            }
          }
        } else {
          // Streetlamp post + warm glowing lantern halo
          item(navy, 15.64, 3.55, 0, 0.17, 7.3, 0.17)
          item(navy, 14.51, 7.1, 0, 2.35, 0.18, 0.24)
          const lp = off(13.45, 6.55)
          b.ball('#ffe89c', lp.x, lp.y, lp.z, 0.48, 0.62, 0.48)
          if (i % 4 === 1) lampPositions.push(lp)
        }
      }
    }
    b.end()
  }

  // Instantiate textured shophouses
  const boxGeo = new T.BoxGeometry(1, 1, 1)
  facadeMatrices.forEach((list, idx) => {
    if (!list.length) return
    const inst = new T.InstancedMesh(boxGeo, facadeMats[idx], list.length)
    list.forEach((m, i) => inst.setMatrixAt(i, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  })

  // Instantiate bark trunks, feathery palm fronds & Tabebuya blossoms
  if (trunkMatrices.length) {
    const tInst = new T.InstancedMesh(new T.CylinderGeometry(0.18, 0.36, 1, 8), barkMat, trunkMatrices.length)
    trunkMatrices.forEach((m, i) => tInst.setMatrixAt(i, m))
    tInst.instanceMatrix.needsUpdate = true
    scene.add(tInst)
  }
  if (palmFronds.length) {
    const pMat = new T.MeshStandardMaterial({
      map: createFoliageCardTex('palm'),
      alphaTest: 0.38,
      roughness: 0.82,
      side: T.DoubleSide,
    })
    const pInst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), pMat, palmFronds.length)
    palmFronds.forEach((m, i) => pInst.setMatrixAt(i, m))
    pInst.instanceMatrix.needsUpdate = true
    scene.add(pInst)
  }
  if (sakuraCards.length) {
    const sMat = new T.MeshStandardMaterial({
      map: createFoliageCardTex('sakura'),
      alphaTest: 0.42,
      roughness: 0.85,
      side: T.DoubleSide,
    })
    const sInst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), sMat, sakuraCards.length)
    sakuraCards.forEach((m, i) => sInst.setMatrixAt(i, m))
    sInst.instanceMatrix.needsUpdate = true
    scene.add(sInst)
  }

  // Warm glowing streetlamp halos (AdditiveBlending sprites)
  if (lampPositions.length) {
    const glowMat = new T.SpriteMaterial({
      map: createLampGlowTex(),
      color: '#ffcf70',
      transparent: true,
      opacity: 0.58,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    for (const lp of lampPositions) {
      const sp = new T.Sprite(glowMat)
      sp.position.copy(lp)
      sp.scale.setScalar(3.6)
      scene.add(sp)
    }
  }

  // Festival start arch & overhead string lights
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
  for (const s of [69, 129, 384, 691, 1106, 1386, 1789, 2334, 2778, 3350]) {
    for (const side of [-1, 1]) arch.cyl(navy, ...at(s, side * 15.1, 5.1), 0.1, 10.6)
    for (let j = -14; j < 15; j++) {
      const y = 8 + 0.01 * j * j
      arch.box(navy, ...at(s, j, y), 1.14, 0.065, 0.064, 0, Math.atan2(-node(s).r.z, node(s).r.x), j * 0.02)
      if (j % 2 === 0) arch.ball(j % 4 ? amber : brick, ...at(s, j, y - 0.51), 0.36, 0.56, 0.36)
    }
  }
  arch.end()
  banner('PIALA   JAKARTA', at(22.28, 0, 9.44), 18, 2.55)
  for (let i = 0; i < 3; i++)
    banner(['SOTO BETAWI', 'WARUNG  05', 'ES KELAPA'][i], at(i * 42 + 6, -23.2, 5.9), 10, 1.66).rotation.y =
      Math.PI / 2
}
