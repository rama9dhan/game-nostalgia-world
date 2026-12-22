import * as T from 'three'
import { group, shadow } from './art.js'
import { appearance, outfits, complexions, hairColors } from './wardrobe.js'

const COLS = 3 // NPCs: 0: left step, 1: idle, 2: right step
const HERO_COLS = 6 // Heroes (48-frame): 0: idle, 1: L-contact, 2: L-down/squash, 3: high push-off, 4: R-contact, 5: R-down/squash
const ROWS = 4 // NPCs: 0: front (S), 1: left (W), 2: right (E), 3: back (N)
const HERO_ROWS = 8 // Heroes (48-frame): 0:F, 1:FL, 2:L, 3:BL, 4:B, 5:BR, 6:R, 7:FR
const colsForKey = (k) => (k && k.startsWith('hero-') ? HERO_COLS : COLS)
const rowsForKey = (k) => (k && k.startsWith('hero-') ? HERO_ROWS : ROWS)

const SHEET_KEYS = [
  'hero-boy',
  'hero-girl',
  'hero-hijab',
  'hero-bike',
  'hero-motor',
  'hero-cat',
  'hero-hoodup',
  'npc-bima',
  'npc-busari',
  'npc-rani',
  'npc-pakjaya',
  'npc-bulina',
  'npc-maseko',
  'npc-bagas',
  'npc-nisa',
  'npc-bangudin',
  'npc-mbakani',
  'npc-fajar',
  'npc-tari',
  'npc-hendra',
  'npc-bambang',
  'npc-dedi',
  'npc-ilham',
  'npc-putri',
  'npc-raka',
  'npc-asep',
  'npc-maya',
  'npc-reza',
  'npc-sinta',
  'npc-adi',
  'npc-yoga',
]

const sheetImages = new Map()
const baseTextures = new Map()
const liveTextures = new Map()
const emoteTextures = new Map()

function makeFallbackCanvas(cols = COLS, rows = ROWS) {
  const w = cols === HERO_COLS ? 1152 : 768
  const h = cols === HERO_COLS ? 1728 : rows * 288
  if (typeof document === 'undefined') return { width: w, height: h }
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  return cv
}

function configureTex(tex, cols = COLS, rows = ROWS) {
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearFilter
  tex.anisotropy = 8
  tex.generateMipmaps = false
  tex.repeat.set(1 / cols, 1 / rows)
  const idleCol = cols === HERO_COLS ? 0 : 1
  tex.offset.set(idleCol / cols, (rows - 1) / rows)
  tex.needsUpdate = true
  return tex
}

async function loadOneSprite(key) {
  if (sheetImages.has(key)) return
  if (typeof Image === 'undefined') {
    sheetImages.set(key, makeFallbackCanvas(colsForKey(key), rowsForKey(key)))
    return
  }
  const img = new Image()
  img.decoding = 'async'
  img.src = '/sprites/' + key + '.webp'
  try {
    await img.decode()
    sheetImages.set(key, img)
    const existing = baseTextures.get(key)
    if (existing) {
      existing.image = img
      existing.needsUpdate = true
    }
    const clones = liveTextures.get(key)
    if (clones) {
      for (const t of clones) {
        t.image = img
        t.needsUpdate = true
      }
    }
  } catch {
    sheetImages.set(key, makeFallbackCanvas(colsForKey(key), rowsForKey(key)))
  }
}

export async function loadSprites() {
  // Only await primary hero before entering world for instant startup; stream remaining 30 sheets in background!
  const priority = ['hero-boy']
  const rest = SHEET_KEYS.filter((k) => !priority.includes(k))
  await Promise.all(priority.map(loadOneSprite))
  // Fire-and-forget background streaming
  Promise.all(rest.map(loadOneSprite))
}

function getSheetTexture(key) {
  const cols = colsForKey(key)
  const rows = rowsForKey(key)
  let base = baseTextures.get(key)
  if (!base) {
    const img = sheetImages.get(key) || makeFallbackCanvas(cols, rows)
    base = new T.Texture(img)
    configureTex(base, cols, rows)
    baseTextures.set(key, base)
  }
  const tex = base.clone()
  tex.image = base.image
  configureTex(tex, cols, rows)
  if (!liveTextures.has(key)) liveTextures.set(key, [])
  liveTextures.get(key).push(tex)
  return tex
}

function hexToRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]
}

function rgbStr(hex) {
  return '#' + hex.toString(16).padStart(6, '0')
}

// Dynamic Pixel-Art Avatar Compositor: visibly applies Skin, Hair color, Outfit colors,
// Expressions (all 9), Hair accents, Hats/Hijab, Glasses, Bottoms, and Bag onto the 12-frame sprite sheet!
function composeHeroSheet(baseImg, ward, cols = HERO_COLS, rows = HERO_ROWS) {
  if (typeof document === 'undefined' || !baseImg || !baseImg.width) return baseImg
  const W = baseImg.width || (cols === HERO_COLS ? 1152 : 768)
  const H = baseImg.height || (cols === HERO_COLS ? 1728 : rows * 288)
  const cw = Math.floor(W / cols)
  const ch = Math.floor(H / rows)
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext?.('2d', { willReadFrequently: true })
  if (!ctx || typeof ctx.getImageData !== 'function') return baseImg
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(baseImg, 0, 0, W, H)

  const skinChanged = ward.skin !== 0
  const hairColChanged = ward.hairColor !== 0
  const primaryChanged = ward.tint[0] !== outfits[0][0]
  const accentChanged = ward.tint[1] !== outfits[0][1]
  const bottomChanged = ward.tint[2] !== outfits[0][2]
  const hijabTint = ward.hat === 5 ? 0xf2e4c8 : ward.hat === 6 ? 0x2a3b5c : ward.hat === 4 ? ward.tint[0] : null

  // 1. Pixel-level luminance-preserving palette remap (Skin, Hair, Outfit Primary/Accent/Bottoms, Hijab)
  if (skinChanged || hairColChanged || primaryChanged || accentChanged || bottomChanged || hijabTint !== null) {
    const id = ctx.getImageData(0, 0, W, H)
    if (id && id.data) {
    const d = id.data
    const [sr, sg, sb] = hexToRgb(complexions[ward.skin] || complexions[0])
    const [hr, hg, hb] = hexToRgb(hairColors[ward.hairColor] || hairColors[0])
    const [pr, pg, pb] = hexToRgb(ward.tint[0])
    const [ar, ag, ab] = hexToRgb(ward.tint[1])
    const [br, bg, bb] = hexToRgb(ward.tint[2])
    const [jr, jg, jb] = hijabTint !== null ? hexToRgb(hijabTint) : [0, 0, 0]

    for (let y = 0; y < H; y++) {
      const cy = (y % ch) / ch
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4
        const a = d[i + 3]
        if (a < 40) continue
        const r = d[i], g = d[i + 1], b = d[i + 2]
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        if (lum < 0.11) continue // keep crisp dark pixel outlines untouched!

        // Teal hoodie primary color
        if (primaryChanged && g > r + 14 && b > r + 8 && cy > 0.36 && cy < 0.78) {
          const k = Math.min(1.35, Math.max(0.45, lum / 0.42))
          d[i] = Math.min(255, pr * k)
          d[i + 1] = Math.min(255, pg * k)
          d[i + 2] = Math.min(255, pb * k)
          continue
        }
        // Yellow hood trim / accent
        if (accentChanged && r > 175 && g > 120 && b < 95 && r - b > 85 && cy > 0.34 && cy < 0.62) {
          const k = Math.min(1.25, Math.max(0.55, lum / 0.72))
          d[i] = Math.min(255, ar * k)
          d[i + 1] = Math.min(255, ag * k)
          d[i + 2] = Math.min(255, ab * k)
          continue
        }
        // Navy shorts / pleated skirt bottoms
        if (bottomChanged && b > r + 10 && b >= g && lum < 0.42 && cy > 0.58 && cy < 0.84) {
          const k = Math.min(1.35, Math.max(0.45, lum / 0.28))
          d[i] = Math.min(255, br * k)
          d[i + 1] = Math.min(255, bg * k)
          d[i + 2] = Math.min(255, bb * k)
          continue
        }
        // Warm skin tone (face, arms, legs)
        if (skinChanged && r > 135 && g > 75 && b > 45 && r > g + 16 && g > b + 6 && r - b > 38 && r - b < 135) {
          const k = Math.min(1.22, Math.max(0.58, lum / 0.66))
          d[i] = Math.min(255, sr * k)
          d[i + 1] = Math.min(255, sg * k)
          d[i + 2] = Math.min(255, sb * k)
          continue
        }
        // Hijab cloth remap (top half of hero-hijab)
        if (hijabTint !== null && cy < 0.5 && lum > 0.25 && (b > r + 4 || g > r + 4 || (r > 180 && g > 170 && b > 155))) {
          const k = Math.min(1.25, Math.max(0.55, lum / 0.55))
          d[i] = Math.min(255, jr * k)
          d[i + 1] = Math.min(255, jg * k)
          d[i + 2] = Math.min(255, jb * k)
          continue
        }
        // Hair color remap (upper head band)
        if (hairColChanged && hijabTint === null && cy < 0.44 && r >= g - 4 && g >= b - 4 && lum >= 0.12 && lum < 0.44 && r - b < 60) {
          const k = Math.min(1.45, Math.max(0.5, lum / 0.24))
          d[i] = Math.min(255, hr * k)
          d[i + 1] = Math.min(255, hg * k)
          d[i + 2] = Math.min(255, hb * k)
        }
      }
    }
    ctx.putImageData(id, 0, 0)
    }
  }

  // 2. Crisp Pixel-Art Overlays per cell (Expressions, Hair accents, Hats, Glasses, Long Bottoms, Backpack)
  const hairHex = rgbStr(hairColors[ward.hairColor] || hairColors[0])
  const bottomHex = rgbStr(ward.tint[2])
  const accentHex = rgbStr(ward.tint[1])
  const p = 6 // pixel block unit matching sprite resolution

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const ox = col * cw
      const oy = row * ch
      const cx = ox + Math.floor(cw * 0.5)
      const isFront = row === 0
      const isLeft = rows === 8 ? row === 2 : row === 1
      const isRight = rows === 8 ? row === 6 : row === 2
      const isBack = rows === 8 ? row === 4 : row === 3

      // A. Facial Expressions on front row (visibly changes eyes/brows/blush/mouth!)
      if (isFront && ward.expr !== 0) {
        const faceY = oy + Math.floor(ch * 0.355)
        const eyeY = oy + Math.floor(ch * 0.305)
        if (ward.expr === 1) {
          // Tenang (Neutral calm flat mouth)
          ctx.fillStyle = '#5c2d1e'
          ctx.fillRect(cx - p, faceY + p, p * 2, Math.floor(p * 0.6))
        } else if (ward.expr === 2) {
          // Penasaran (Curious raised brow + small o)
          ctx.fillStyle = '#301a14'
          ctx.fillRect(cx - p * 4, eyeY - p * 2, p * 2, Math.floor(p * 0.7))
          ctx.fillRect(cx + p * 2, eyeY - p * 3, p * 2, Math.floor(p * 0.7))
          ctx.fillStyle = '#7a3324'
          ctx.fillRect(cx - Math.floor(p * 0.5), faceY + p, p, p)
        } else if (ward.expr === 3) {
          // Malu-malu (Shy rosy blush cheeks + tiny smile)
          ctx.fillStyle = 'rgba(238, 102, 128, 0.78)'
          ctx.fillRect(cx - p * 5, faceY - Math.floor(p * 0.4), p * 2, p)
          ctx.fillRect(cx + p * 3, faceY - Math.floor(p * 0.4), p * 2, p)
        } else if (ward.expr === 4) {
          // Fokus (Focused angled eyebrows)
          ctx.fillStyle = '#2b1610'
          ctx.fillRect(cx - p * 4, eyeY - p * 2, p * 2, p)
          ctx.fillRect(cx + p * 2, eyeY - p * 2, p * 2, p)
          ctx.fillRect(cx - p, faceY + p, p * 2, Math.floor(p * 0.65))
        } else if (ward.expr === 5) {
          // Terkejut (Cute small surprised 'o' mouth + slightly raised brows)
          ctx.fillStyle = '#2d1812'
          ctx.fillRect(cx - p * 4, eyeY - p * 2.4, p * 2, Math.floor(p * 0.65))
          ctx.fillRect(cx + p * 2, eyeY - p * 2.4, p * 2, Math.floor(p * 0.65))
          ctx.fillStyle = '#5c261c'
          ctx.beginPath()
          ctx.arc(cx, faceY + Math.floor(p * 1.1), Math.floor(p * 0.72), 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#d97b70'
          ctx.beginPath()
          ctx.arc(cx, faceY + Math.floor(p * 1.25), Math.floor(p * 0.36), 0, Math.PI * 2)
          ctx.fill()
        } else if (ward.expr === 6) {
          // Sendu (Wistful slanted brows + small frown)
          ctx.fillStyle = '#5c2d1e'
          ctx.fillRect(cx - p, faceY + p * 1.4, p * 2, Math.floor(p * 0.6))
          ctx.fillStyle = '#3b241c'
          ctx.fillRect(cx - p * 4, eyeY - p * 2.2, p * 2, Math.floor(p * 0.7))
          ctx.fillRect(cx + p * 2, eyeY - p * 2.2, p * 2, Math.floor(p * 0.7))
        } else if (ward.expr === 7) {
          // Senyum lebar (Big beaming white-tooth grin + rosy cheeks!)
          ctx.fillStyle = 'rgba(242, 118, 118, 0.6)'
          ctx.fillRect(cx - p * 5, faceY - Math.floor(p * 0.5), p * 2, p)
          ctx.fillRect(cx + p * 3, faceY - Math.floor(p * 0.5), p * 2, p)
          ctx.fillStyle = '#7a251c'
          ctx.fillRect(cx - p * 2, faceY, p * 4, p * 2)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(cx - p * 1.5, faceY + 2, p * 3, Math.floor(p * 0.9))
        } else if (ward.expr === 8) {
          // Kedip ceria (Cheerful wink + bright smile!)
          ctx.fillStyle = rgbStr(complexions[ward.skin] || complexions[0])
          ctx.fillRect(cx + p * 1.2, eyeY - p, p * 3.2, p * 2.8)
          ctx.fillStyle = '#2d1812'
          ctx.fillRect(cx + p * 1.5, eyeY + Math.floor(p * 0.4), p * 2.5, Math.floor(p * 0.8))
          ctx.fillStyle = '#a63428'
          ctx.fillRect(cx - p, faceY + Math.floor(p * 0.4), p * 2, p)
        }
      }

      // B. Hair style silhouette accents (Pigtails, High Bun, Ponytail) when not wearing hijab
      if ((ward.hat < 4 || ward.hat > 6) && ward.hood !== 1) {
        const topY = oy + Math.floor(ch * 0.14)
        ctx.fillStyle = hairHex
        ctx.strokeStyle = '#1e1210'
        ctx.lineWidth = 3
        if (ward.hair === 2 && (isFront || isBack)) {
          // Kuncir dua (Pigtails)
          for (const s of [-1, 1]) {
            ctx.fillRect(cx + s * p * 7.5 - p * 1.5, topY + p * 5, p * 3, p * 7)
            ctx.fillStyle = accentHex
            ctx.fillRect(cx + s * p * 7 - p, topY + p * 4.5, p * 2, p)
            ctx.fillStyle = hairHex
          }
        } else if (ward.hair === 3) {
          // Cepol tinggi (High bun on top of head)
          ctx.beginPath()
          ctx.arc(cx, topY - p, p * 2.6, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        } else if (ward.hair === 6 && (isLeft || isRight || isBack)) {
          // Kuncir kuda (Ponytail behind head)
          const dir = isLeft ? 1 : isRight ? -1 : 0
          ctx.fillRect(cx + dir * p * 6 - p * 1.5, topY + p * 4, p * 3.2, p * 8)
        }
      }

      // C. Glasses (Round, Brass, Cat-eye) on Front / Side rows
      if (ward.glasses > 0 && !isBack) {
        const gy = oy + Math.floor(ch * 0.305)
        ctx.strokeStyle = ward.glasses === 2 ? '#c9932c' : ward.glasses === 3 ? '#9e2a4b' : '#242028'
        ctx.lineWidth = 3.5
        if (isFront) {
          ctx.strokeRect(cx - p * 4.6, gy - p * 0.8, p * 3.4, p * 2.5)
          ctx.strokeRect(cx + p * 1.2, gy - p * 0.8, p * 3.4, p * 2.5)
          ctx.beginPath()
          ctx.moveTo(cx - p * 1.2, gy + p * 0.3)
          ctx.lineTo(cx + p * 1.2, gy + p * 0.3)
          ctx.stroke()
        } else if (isLeft || isRight) {
          const sx = isLeft ? cx - p * 4.2 : cx + p * 1.2
          ctx.strokeRect(sx, gy - p * 0.8, p * 3.0, p * 2.5)
        }
      }

      // D. Headwear (Red Cap, Blue Cap, Peci, Hair Ribbon, Jasmine Crown)
      if (ward.hat > 0 && (ward.hat < 4 || ward.hat > 6) && ward.hood !== 1) {
        const hy = oy + Math.floor(ch * 0.13)
        if (ward.hat === 1 || ward.hat === 2) {
          // Topi merah / biru
          const capCol = ward.hat === 1 ? '#c9382b' : '#2a5ea8'
          ctx.fillStyle = capCol
          ctx.fillRect(cx - p * 6.5, hy, p * 13, p * 3.5)
          ctx.fillStyle = '#1c1210'
          ctx.fillRect(cx - p * 7.2, hy + p * 3, p * 14.4, p * 0.9)
          ctx.fillStyle = capCol
          const brimX = isLeft ? cx - p * 8.5 : isRight ? cx - p * 1.5 : cx - p * 5
          ctx.fillRect(brimX, hy + p * 2.8, p * 10, p * 1.2)
        } else if (ward.hat === 3) {
          // Peci hitam tradisional
          ctx.fillStyle = '#1f1d24'
          ctx.fillRect(cx - p * 5.8, hy - p * 0.5, p * 11.6, p * 4.2)
          ctx.fillStyle = '#474352'
          ctx.fillRect(cx - p * 5.2, hy, p * 10.4, p * 0.8)
        } else if (ward.hat === 7) {
          // Pita rambut
          ctx.fillStyle = '#e0486c'
          ctx.fillRect(cx - p * 4.2, hy + p * 0.5, p * 3.4, p * 2.2)
          ctx.fillRect(cx + p * 0.8, hy + p * 0.5, p * 3.4, p * 2.2)
          ctx.fillStyle = '#ff9bb3'
          ctx.fillRect(cx - p * 0.8, hy + p * 0.9, p * 1.6, p * 1.4)
        } else if (ward.hat === 8) {
          // Bando melati
          ctx.fillStyle = '#fffdf5'
          for (let k = -4; k <= 4; k += 2) {
            ctx.beginPath()
            ctx.arc(cx + k * p * 1.2, hy + p * 2.2, p * 1.05, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = '#5da843'
          ctx.fillRect(cx - p * 5, hy + p * 2.8, p * 10, p * 0.7)
        }
      }

      // E. Long Pants / Long Skirt extension (when bottom === 2 or 4)
      if (ward.bottom === 2 || ward.bottom === 4) {
        const by = oy + Math.floor(ch * 0.76)
        ctx.fillStyle = bottomHex
        if (ward.bottom === 4) {
          ctx.fillRect(cx - p * 4.5, by, p * 9, p * 4.5)
        } else {
          ctx.fillRect(cx - p * 3.8, by, p * 2.8, p * 4.5)
          ctx.fillRect(cx + p * 1.0, by, p * 2.8, p * 4.5)
        }
      }

      // F. Mini Backpack (when bag === 2, visible on Back & Side rows)
      if (ward.bag === 2 && (isBack || isLeft || isRight)) {
        const by = oy + Math.floor(ch * 0.52)
        const bx = isBack ? cx - p * 3.8 : isLeft ? cx + p * 2.2 : cx - p * 5.2
        ctx.fillStyle = '#a85a32'
        ctx.fillRect(bx, by, isBack ? p * 7.6 : p * 3.2, p * 6.5)
        ctx.fillStyle = accentHex
        ctx.fillRect(bx + 4, by + p * 3, (isBack ? p * 7.6 : p * 3.2) - 8, p * 2)
      }
    }
  }

  return cv
}

// Clean pixel-art speech/emote bubbles (ZERO pink hearts on NPCs!)
const EMOTE_META = {
  happy: { bg: '#fff8e2', border: '#c47a2c', glyph: '☺', color: '#d96b1f' },
  greet: { bg: '#fff5d6', border: '#d48224', glyph: '★', color: '#e68a19' },
  talk: { bg: '#f4fbff', border: '#2e7d9b', glyph: '•••', color: '#1c6582' },
  curious: { bg: '#f4f0ff', border: '#6e56b8', glyph: '?', color: '#583fa6' },
  shy: { bg: '#f4fbff', border: '#2e7d9b', glyph: '•••', color: '#1c6582' },
  surprised: { bg: '#fff2e8', border: '#d94c26', glyph: '!', color: '#cf3815' },
  cool: { bg: '#eefaf7', border: '#138c87', glyph: '✦', color: '#0e736e' },
  ride: { bg: '#fff8e6', border: '#c97b22', glyph: '♪', color: '#cc6f14' },
  sit: { bg: '#f8f2ea', border: '#8c5d3c', glyph: '◡̈', color: '#754829' },
  sad: { bg: '#eef4fa', border: '#4f7399', glyph: '…', color: '#3b5c80' },
}

function getEmoteTexture(kind) {
  const key = EMOTE_META[kind] ? kind : 'talk'
  if (emoteTextures.has(key)) return emoteTextures.get(key)
  if (typeof document === 'undefined') {
    const dummy = new T.Texture()
    emoteTextures.set(key, dummy)
    return dummy
  }
  const meta = EMOTE_META[key]
  const cv = document.createElement('canvas')
  cv.width = 96
  cv.height = 96
  const ctx = cv.getContext('2d')
  ctx.clearRect(0, 0, 96, 96)

  ctx.fillStyle = meta.bg
  ctx.strokeStyle = meta.border
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.roundRect(12, 10, 72, 58, 18)
  ctx.fill()
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(40, 66)
  ctx.lineTo(48, 82)
  ctx.lineTo(56, 66)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = meta.bg
  ctx.fillRect(39, 61, 18, 8)

  ctx.fillStyle = meta.color
  ctx.font = '900 34px Nunito, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(meta.glyph, 48, 40)

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearFilter
  emoteTextures.set(key, tex)
  return tex
}

const NPC_MAP = [
  { key: 'npc-bima', adult: false, expr: 'talk' }, // 0: Bima
  { key: 'npc-busari', adult: true, expr: 'talk' }, // 1: Bu Sari
  { key: 'npc-rani', adult: false, expr: 'talk' }, // 2: Rani
  { key: 'npc-pakjaya', adult: true, expr: 'talk' }, // 3: Pak Jaya
  { key: 'npc-bulina', adult: true, expr: 'talk' }, // 4: Bu Lina
  { key: 'npc-maseko', adult: true, expr: 'talk' }, // 5: Mas Eko
  { key: 'npc-bagas', adult: false, expr: 'talk' }, // 6: Bagas
  { key: 'npc-nisa', adult: false, expr: 'talk' }, // 7: Nisa
  { key: 'npc-bangudin', adult: true, expr: 'talk' }, // 8: Bang Udin
  { key: 'npc-mbakani', adult: true, expr: 'talk' }, // 9: Mbak Ani
  { key: 'npc-fajar', adult: false, expr: 'talk' }, // 10: Fajar (gimbot)
  { key: 'npc-tari', adult: false, expr: 'talk' }, // 11: Tari (air)
  { key: 'npc-hendra', adult: true, expr: 'talk' }, // 12: Pak Hendra (domino)
  { key: 'npc-bambang', adult: true, expr: 'talk' }, // 13: Om Bambang (remi)
  { key: 'npc-dedi', adult: true, expr: 'talk' }, // 14: Kang Dedi (karambol)
  { key: 'npc-ilham', adult: false, expr: 'talk' }, // 15: Ilham (gasing)
  { key: 'npc-putri', adult: false, expr: 'talk' }, // 16: Putri (tutup)
  { key: 'npc-raka', adult: false, expr: 'talk' }, // 17: Raka (beyblade)
  { key: 'npc-asep', adult: true, expr: 'talk' }, // 18: Mang Asep (botol)
  { key: 'npc-maya', adult: true, expr: 'talk' }, // 19: Teh Maya (gelang)
  { key: 'npc-reza', adult: true, expr: 'talk' }, // 20: Bang Reza (wadah)
  { key: 'npc-sinta', adult: true, expr: 'talk' }, // 21: Kak Sinta (bebek)
  { key: 'npc-adi', adult: false, expr: 'talk' }, // 22: Adi (buaya)
  { key: 'npc-yoga', adult: true, expr: 'talk' }, // 23: Mas Yoga (billiard)
]

export const NPC_SHEETS = NPC_MAP.map((n) => n.key)

export function hd2dActor(scene, look = -1, config) {
  const player = look === -1
  const ward = appearance(config)

  let baseKey = 'hero-boy'
  let adult = false
  let isGirl = false

  if (player) {
    const hijab = ward.hat >= 4 && ward.hat <= 6
    const hoodUp = ward.hood === 1
    isGirl = ward.gender === 1
    baseKey = hijab ? 'hero-hijab' : hoodUp ? 'hero-hoodup' : isGirl ? 'hero-girl' : 'hero-boy'
  } else {
    const info = NPC_MAP[look] || NPC_MAP[0]
    baseKey = info.key
    adult = info.adult
  }

  const actorTex = new Map()
  const ensureTex = (k) => {
    let t = actorTex.get(k)
    if (!t) {
      if (player && k === baseKey) {
        const cols = colsForKey(k)
        const rows = rowsForKey(k)
        const srcImg = sheetImages.get(k) || makeFallbackCanvas(cols, rows)
        const composed = composeHeroSheet(srcImg, ward, cols, rows)
        t = new T.Texture(composed)
        configureTex(t, cols, rows)
      } else {
        t = getSheetTexture(k)
      }
      actorTex.set(k, t)
    }
    return t
  }

  let activeKey = baseKey
  let tex = ensureTex(baseKey)

  const root = group(scene)
  // Slender petite feminine proportions for Girl avatar!
  const scaleH = player ? (isGirl ? 1.82 : 1.88) : adult ? 2.1 : 1.78
  const baseAspect = isGirl ? 242 / 288 : 256 / 288
  const scaleW = scaleH * baseAspect

  const shade = shadow(root, 0, 0, player ? (isGirl ? 0.78 : 0.88) : adult ? 0.98 : 0.84, 0.56, 0.022)

  const geo = new T.PlaneGeometry(scaleW, scaleH)
  const mat = new T.MeshLambertMaterial({
    map: tex,
    emissiveMap: tex,
    color: 0xffffff,
    alphaTest: 0.56,
    side: T.DoubleSide,
    emissive: new T.Color(0xffffff),
    emissiveIntensity: 0.22,
  })
  const depthMat = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: tex,
    alphaTest: 0.56,
  })
  const sprite = new T.Mesh(geo, mat)
  sprite.position.y = scaleH * 0.5 - 0.04
  sprite.castShadow = true
  sprite.receiveShadow = false
  sprite.customDepthMaterial = depthMat
  root.add(sprite)

  // Floating HD-2D chat/expression bubble
  const emoteMat = new T.MeshBasicMaterial({
    map: getEmoteTexture('talk'),
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    opacity: 0,
  })
  const emoteMesh = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), emoteMat)
  emoteMesh.position.y = scaleH + 0.22
  emoteMesh.visible = false
  emoteMesh.renderOrder = 6
  root.add(emoteMesh)

  let wave = 0
  let walkCycle = 0
  let curCol = 1
  let curRow = 0
  let curEmote = 'talk'
  let emoteVis = 0
  let curSx = 1
  let curSy = 1
  let curLean = 0

  function switchSheet(nextKey) {
    if (nextKey === activeKey) return
    activeKey = nextKey
    tex = ensureTex(nextKey)
    mat.map = tex
    mat.emissiveMap = tex
    mat.needsUpdate = true
    depthMat.map = tex
    depthMat.needsUpdate = true
    curCol = -1
    curRow = -1
  }

  function setFrame(col, row) {
    if (col === curCol && row === curRow) return
    curCol = col
    curRow = row
    const cols = colsForKey(activeKey)
    const rows = rowsForKey(activeKey)
    tex.offset.set(col / cols, (rows - 1 - row) / rows)
  }

  const WALK_SEQ = [0, 1, 2, 1]
  const HERO_WALK_SEQ = [1, 2, 3, 4, 5, 3]

  function animate(t, dt, speed, yaw, state = {}) {
    if (Number.isFinite(yaw)) {
      const da = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y))
      root.rotation.y += da * Math.min(1, dt * 14)
    }

    const ridingBike = player && !!state.bike
    const ridingMotor = player && !!state.motor
    const riding = ridingBike || ridingMotor
    const sitting = player && !!state.sit && !riding
    const carryingCat = player && !!state.cat && !riding && !sitting
    root.userData.riding = riding

    const camAz = Number.isFinite(state.camAz) ? state.camAz : 0
    sprite.rotation.y = camAz - root.rotation.y
    emoteMesh.rotation.y = sprite.rotation.y

    const rel = Math.atan2(Math.sin(root.rotation.y - camAz), Math.cos(root.rotation.y - camAz))
    const absRel = Math.abs(rel)

    let targetKey = baseKey
    if (ridingMotor) targetKey = 'hero-motor'
    else if (ridingBike) targetKey = 'hero-bike'
    else if (carryingCat) targetKey = 'hero-cat'

    const activeRows = rowsForKey(targetKey)
    let row = 0
    if (activeRows === 8) {
      // Smooth 24-frame 8-direction rotation: 0:F, 1:FL, 2:L, 3:BL, 4:B, 5:BR, 6:R, 7:FR
      row = ((Math.round((-rel / (Math.PI * 2)) * 8) % 8) + 8) % 8
    } else {
      if (absRel <= Math.PI * 0.28) row = 0
      else if (absRel >= Math.PI * 0.72) row = 3
      else row = rel < 0 ? 1 : 2
    }

    switchSheet(targetKey)

    const nightAmt = Number.isFinite(state.night) ? state.night : 0
    mat.emissiveIntensity = 0.22 - nightAmt * 0.05

    if (wave > 0) wave = Math.max(0, wave - dt)

    const activeCols = colsForKey(targetKey)
    const idleCol = activeCols === HERO_COLS ? 0 : 1
    const moving = speed > 0.14
    let col = idleCol
    let hopY = 0
    let sx = riding ? 1.24 : 1
    let sy = riding ? 1.06 : 1

    // Disney 12 Principles: Squash & Stretch, Arcs, Follow-Through, Overlapping Action, Slow-In/Slow-Out
    let targetLean = 0

    if (sitting) {
      col = idleCol
      const br = Math.sin(t * 2.1)
      sx *= 1 - br * 0.008
      sy *= 0.96 + br * 0.012
    } else if (moving) {
      if (activeCols === HERO_COLS) {
        const rate = ridingMotor ? 13.0 : ridingBike ? 11.5 : Math.min(14.5, 7.6 + speed * 2.1)
        walkCycle += dt * rate
        col = HERO_WALK_SEQ[Math.floor(walkCycle) % 6]
        const phase = (walkCycle / 6) * Math.PI * 2
        // Subtle secondary bounce complementing the baked 6-frame Disney squash/stretch poses
        hopY = Math.abs(Math.sin(phase)) * (ridingMotor ? 0.018 : ridingBike ? 0.024 : 0.042)
        const sq = Math.cos(phase * 2)
        sx *= 1 + sq * (riding ? 0.014 : 0.022)
        sy *= 1 - sq * (riding ? 0.012 : 0.020)
      } else {
        const rate = Math.min(11.5, 5.6 + speed * 1.48)
        walkCycle += dt * rate
        col = WALK_SEQ[Math.floor(walkCycle) % 4]
        const stride = Math.sin(walkCycle * Math.PI * 0.5)
        hopY = Math.abs(stride) * 0.052
        const sq = Math.cos(walkCycle * Math.PI)
        sx *= 1 + sq * 0.028
        sy *= 1 - sq * 0.026
      }
      const facingLeft = activeRows === 8 ? (row >= 1 && row <= 3) : row === 1
      const facingRight = activeRows === 8 ? (row >= 5 && row <= 7) : row === 2
      targetLean = facingLeft ? 0.042 : facingRight ? -0.042 : Math.sin(walkCycle * Math.PI * 0.5) * 0.026
    } else if (wave > 0 || state.talk) {
      col = idleCol
      const bounce = Math.sin(t * 7.2)
      hopY = Math.abs(bounce) * 0.052
      sx *= 1 - Math.abs(bounce) * 0.026
      sy *= 1 + Math.abs(bounce) * 0.032
      targetLean = bounce * 0.032
    } else {
      col = idleCol
      // Organic slow-in/slow-out breathing with volume preservation
      const br = Math.sin(t * 2.2 + (look + 2))
      sx *= 1 - br * 0.008
      sy *= 1 + br * 0.014
    }

    // Smooth spring-like damping (Slow-In / Slow-Out)
    const damp = Math.min(1, dt * 16)
    curSx += (sx - curSx) * damp
    curSy += (sy - curSy) * damp
    curLean += (targetLean - curLean) * Math.min(1, dt * 12)

    const yOff = sitting ? 0.15 : ridingMotor ? 0.04 : ridingBike ? 0.04 : 0
    // Keep feet planted while squashing/stretching around bottom pivot
    const squashOffset = (curSy - 1) * scaleH * 0.45
    sprite.position.y = scaleH * 0.5 - 0.04 + hopY + yOff + squashOffset
    sprite.scale.set(curSx, curSy, 1)
    sprite.rotation.z = curLean
    const shScale = Math.max(0.45, 1 - hopY * 1.15)
    shade.scale.set((riding ? 1.35 : 1) * shScale, 1, (riding ? 1.35 : 1) * shScale)
    setFrame(col, row)

    let wantEmote = null
    if (!player) {
      if (state.talk || state.mood === 'talk') wantEmote = 'talk'
      else if (wave > 0) wantEmote = 'talk'
    } else {
      if (wave > 0) wantEmote = 'greet'
      else if (riding && moving) wantEmote = 'ride'
      else if (sitting) wantEmote = 'sit'
    }

    if (wantEmote && wantEmote !== curEmote) {
      curEmote = wantEmote
      emoteMat.map = getEmoteTexture(curEmote)
      emoteMat.needsUpdate = true
    }
    const targetVis = wantEmote ? 1 : 0
    emoteVis += (targetVis - emoteVis) * Math.min(1, dt * 10)
    emoteMesh.visible = emoteVis > 0.03
    if (emoteMesh.visible) {
      emoteMat.opacity = emoteVis * 0.95
      const pop = 0.75 + 0.25 * emoteVis
      emoteMesh.scale.setScalar(pop)
      emoteMesh.position.y = scaleH + 0.18 + yOff + Math.sin(t * 4.5 + look) * 0.045
    }
  }

  return {
    root,
    joints: {},
    greet() {
      wave = 0.85
    },
    animate,
    dispose() {
      geo.dispose()
      mat.dispose()
      depthMat.dispose()
      emoteMesh.geometry.dispose()
      emoteMat.dispose()
      for (const t of actorTex.values()) t.dispose()
    },
  }
}
