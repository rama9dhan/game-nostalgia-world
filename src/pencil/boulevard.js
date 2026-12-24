import * as T from 'three'
import { batch, paper } from './art.js'
import { at, node, nodes } from './track.js'

// Festival route in a cinematic golden-hour Jakarta (lake, sky dome & mountains come from fujiEnv.js).
export function boulevard(scene, banner) {
  const amber = '#ffb241',
    petrol = '#226775',
    navy = '#2b2d4a',
    brick = '#bd4542'
  const sky = batch(scene, { roughness: 0.72, metalness: 0.14 })
  for (let i = 0; i < 96; i++) {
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

  // Streetside shophouses, awnings, illuminated windows, lush palms, Tabebuya blossom accents, and decorative lights.
  const colors = ['#f5b469', '#eba459', '#75ad98', '#d6694d', '#e6ce97', '#7aa7b8']
  for (let sector = 0; sector < 11; sector++) {
    const b = batch(scene, { roughness: 0.78, metalness: 0.06 })
    for (let j = 0; j < 25; j++)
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
          const h = 7 + ((i * 7 + t + 1) % 5) * 3
          const col = colors[(i + t + 6) % 6]
          item(col, 27, h * 0.5 - 1, 0, 6, h + 6, 12.9)
          item(i % 2 ? brick : petrol, 27, h + 2, 0, 6.7, 1.16, 13.6)
          item(navy, 23.9, 1.97, 0, 0.3, 4.86, 10)
          for (let y = 6; y < h + 1; y += 3.1) {
            for (const m of [-4, 0, 4])
              item((i + m) % 3 === 0 ? navy : '#ffe599', 23.92, y, m, 0.27, 1.73, 2.8)
          }
          for (let m = -4; m < 5; m++)
            item(m % 2 ? paper : i % 3 ? brick : petrol, 22.86, 4.66, m * 1.4, 3, 0.6, 1.42)
        }
        if (i % 2 === 0) {
          if (i % 6 === 0) {
            // Blooming pink/gold Tabebuya ornamental tree along Jakarta avenues
            b.cyl('#663c33', ...off(18, 3.6), 0.34, 7.6, 0, 0, 7)
            b.ball('#eb9ab8', ...off(18, 7.2), 3.4, 2.4, 3.6)
            b.ball('#f9c6d8', ...off(17.2, 8.2, 0.8), 2.5, 1.8, 2.7)
          } else {
            b.cyl('#744039', ...off(18, 4.32), 0.38, 9.5, 0, 0, 7)
            for (let k = 0; k < 8; k++)
              b.ball(
                k % 2 ? '#37816c' : '#216457',
                ...off(18, 8.83),
                0.96,
                0.55,
                4.7,
                k % 2 ? 0.29 : -0.4,
                (k * Math.PI) / 4,
              )
          }
        } else {
          item(navy, 15.64, 3.55, 0, 0.17, 7.3, 0.17)
          item(navy, 14.51, 7.1, 0, 2.35, 0.18, 0.24)
          b.ball('#ffe594', ...off(13.45, 6.55), 0.58, 0.78, 0.58)
        }
      }
    b.end()
  }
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
