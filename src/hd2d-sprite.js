import * as T from 'three'
import { group, shadow } from './art.js'
import { appearance, outfits, complexions, hairColors } from './wardrobe.js'

const COLS = 3 // NPCs: 0: left step, 1: idle, 2: right step
const HERO_COLS = 6 // Heroes (48-frame): 0: idle, 1: L-contact, 2: L-down/squash, 3: high push-off, 4: R-contact, 5: R-down/squash
const ROWS = 4 // NPCs: 0: front (S), 1: left (W), 2: right (E), 3: back (N)
const HERO_ROWS = 8 // Heroes (48-frame): 0:F, 1:FL, 2:L, 3:BL, 4:B, 5:BR, 6:R, 7:FR
const colsForKey = (k) => (k && k.startsWith('hero-') ? HERO_COLS : COLS)
const rowsForKey = (k) => (k && k.startsWith('hero-') ? HERO_ROWS : ROWS)

const HERO_KEYS = ['hero-boy', 'hero-girl', 'hero-hijab', 'hero-hoodup', 'hero-cat', 'hero-girl-cat', 'hero-hijab-cat', 'hero-hoodup-cat']

const SHEET_KEYS = [
  ...HERO_KEYS,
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
const sheetLoading = new Map()
const baseTextures = new Map()
const liveTextures = new Map()
const pendingCompositors = new Map()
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
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 8
  tex.generateMipmaps = true
  tex.repeat.set(1 / cols, 1 / rows)
  const idleCol = cols === HERO_COLS ? 0 : 1
  tex.offset.set(idleCol / cols, (rows - 1) / rows)
  tex.needsUpdate = true
  return tex
}

async function loadOneSprite(key) {
  if (sheetImages.has(key)) return sheetImages.get(key)
  if (sheetLoading.has(key)) return sheetLoading.get(key)
  const p = (async () => {
    if (typeof Image === 'undefined') {
      const fb = makeFallbackCanvas(colsForKey(key), rowsForKey(key))
      sheetImages.set(key, fb)
      return fb
    }
    const img = new Image()
    img.decoding = 'async'
    img.src = '/sprites/' + key + '.webp'
    try {
      await img.decode()
      sheetImages.set(key, img)
      const existing = baseTextures.get(key)
      if (existing) {
        existing.source = new T.Source(img)
        existing.needsUpdate = true
      }
      const clones = liveTextures.get(key)
      if (clones) {
        for (const t of clones) {
          t.source = new T.Source(img)
          t.needsUpdate = true
        }
      }
      const cbs = pendingCompositors.get(key)
      if (cbs) {
        pendingCompositors.delete(key)
        for (const fn of cbs) fn(img)
      }
      return img
    } catch {
      const fb = makeFallbackCanvas(colsForKey(key), rowsForKey(key))
      sheetImages.set(key, fb)
      return fb
    } finally {
      sheetLoading.delete(key)
    }
  })()
  sheetLoading.set(key, p)
  return p
}

export async function loadSprites() {
  const priority = ['hero-boy']
  const rest = SHEET_KEYS.filter((k) => !priority.includes(k))
  await Promise.all(priority.map(loadOneSprite))
  // Stream all other hero models first, then NPCs in background
  Promise.all(rest.map(loadOneSprite))
}

export async function ensureAllHeroesLoaded() {
  await Promise.all(HERO_KEYS.map(loadOneSprite))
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
  const tex = new T.Texture(base.image)
  configureTex(tex, cols, rows)
  if (!liveTextures.has(key)) liveTextures.set(key, [])
  liveTextures.get(key).push(tex)
  return tex
}

function hexToRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]
}

function rgbToHsl(r, g, b) {
  const rf = r / 255, gf = g / 255, bf = b / 255
  const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf)
  const l = (max + min) * 0.5
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rf) h = (gf - bf) / d + (gf < bf ? 6 : 0)
  else if (max === gf) h = (bf - rf) / d + 2
  else h = (rf - gf) / d + 4
  return [h * 60, s, l]
}

function tintPixel(d, i, tr, tg, tb, lum, refLum, minK = 0.42, maxK = 1.38) {
  const k = Math.min(maxK, Math.max(minK, lum / refLum))
  d[i] = Math.min(255, Math.round(tr * k))
  d[i + 1] = Math.min(255, Math.round(tg * k))
  d[i + 2] = Math.min(255, Math.round(tb * k))
}

// Cozy-3D Avatar Compositor: HSL-accurate palette remap (Skin, Hair, Outfit Primary/Accent/Bottoms, Hijab)
// + smooth, anti-aliased 3D-shaded Glasses & Headwear across all 8 directions!
function composeHeroSheet(baseImg, ward, sheetKey, cols = HERO_COLS, rows = HERO_ROWS) {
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
  const isHijabModel = sheetKey.startsWith('hero-hijab')
  const isHoodModel = sheetKey.startsWith('hero-hoodup')
  const isCatModel = sheetKey.endsWith('-cat')
  const isGirlModel = sheetKey.startsWith('hero-girl')
  const hijabTint = isHijabModel
    ? ward.hat === 5
      ? 0xf2e4c8
      : ward.hat === 6
        ? 0x2a3b5c
        : ward.tint[0]
    : null

  // 1. HSL-aware luminance-preserving palette remap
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
          if (lum < 0.085) continue // keep deep eyes & crisp dark shading intact

          const [h, s, l] = rgbToHsl(r, g, b)
          const cxNorm = (x % cw) / cw

          // A. Primary Outfit (Teal hoodie/top on all 5 hero sheets)
          if (primaryChanged && h >= 145 && h <= 205 && s >= 0.14 && l >= 0.18 && l <= 0.78 && cy > 0.36 && cy < 0.80) {
            tintPixel(d, i, pr, pg, pb, lum, 0.44, 0.42, 1.4)
            continue
          }

          // B. Yellow Accent / Hood Trim / Full Hood (on hero-hoodup, hood spans cy 0.06..0.46)
          const accentMinY = isHoodModel ? 0.06 : 0.33
          if (
            accentChanged &&
            h >= 33 &&
            h <= 64 &&
            s >= 0.30 &&
            l >= 0.28 &&
            l <= 0.88 &&
            cy > accentMinY &&
            cy < 0.62 &&
            !(isCatModel && cy > 0.42 && cxNorm > 0.30 && cxNorm < 0.70)
          ) {
            tintPixel(d, i, ar, ag, ab, lum, 0.66, 0.48, 1.32)
            continue
          }

          // C. Bottoms (Navy shorts / pleated skirt)
          if (bottomChanged && h >= 198 && h <= 260 && s >= 0.08 && l >= 0.10 && l <= 0.46 && cy > 0.57 && cy < 0.86) {
            tintPixel(d, i, br, bg, bb, lum, 0.27, 0.42, 1.45)
            continue
          }

          // D. Hijab cloth remap (hero-hijab head & neck wrap, preserving face oval)
          if (hijabTint !== null && cy >= 0.06 && cy <= 0.52) {
            const inFace = cy > 0.22 && cy < 0.43 && cxNorm > 0.34 && cxNorm < 0.66 && h >= 8 && h <= 30 && s > 0.28 && l > 0.42
            if (!inFace && ((h >= 24 && h <= 58 && l > 0.38 && s < 0.50) || (s < 0.22 && l > 0.44) || (h >= 150 && h <= 230 && l > 0.24))) {
              tintPixel(d, i, jr, jg, jb, lum, 0.64, 0.48, 1.28)
              continue
            }
          }

          // E. Warm Skin Tone (face, ears, hands, legs — never touching orange cat fur!)
          const onCatFur = isCatModel && cy > 0.41 && cy < 0.69 && cxNorm > 0.28 && cxNorm < 0.72 && h > 23 && s > 0.52
          if (skinChanged && !onCatFur && h >= 8 && h <= 34 && s >= 0.22 && s <= 0.78 && l >= 0.44 && l <= 0.88 && cy > 0.18 && cy < 0.88) {
            tintPixel(d, i, sr, sg, sb, lum, 0.66, 0.55, 1.24)
            continue
          }

          // F. Hair Color (warm brown hair on boy, girl, hoodup, cat; never touching dark eye pupils)
          const hairMaxY = isGirlModel ? 0.56 : 0.45
          if (hairColChanged && !isHijabModel && cy >= 0.06 && cy <= hairMaxY) {
            const isEyeZone = cy > 0.27 && cy < 0.37 && cxNorm > 0.35 && cxNorm < 0.65 && l < 0.16 && s < 0.22
            if (!isEyeZone && h >= 0 && h <= 42 && s >= 0.10 && s <= 0.66 && l >= 0.095 && l <= 0.37) {
              tintPixel(d, i, hr, hg, hb, lum, 0.22, 0.45, 1.55)
            }
          }
        }
      }
      ctx.putImageData(id, 0, 0)
    }
  }

  // 2. Smooth 3D-shaded Accessories per cell (Glasses & Headwear — zero flat black blobs!)
  const needGlasses = ward.glasses > 0
  const needHat = ward.hat > 0 && (ward.hat < 4 || ward.hat > 6) && !isHoodModel && !isHijabModel
  if (!needGlasses && !needHat) return cv

  const u = cw / 32 // ~6px scale unit for 192x216 cell
  for (let row = 0; row < rows; row++) {
    // 8-direction angles: 0:F, 1:FL, 2:L, 3:BL, 4:B, 5:BR, 6:R, 7:FR
    const isFront = row === 0
    const isFL = rows === 8 && row === 1
    const isFR = rows === 8 && row === 7
    const isLeft = rows === 8 ? row === 2 : row === 1
    const isRight = rows === 8 ? row === 6 : row === 2
    const isBack = rows === 8 ? row === 4 : row === 3
    const isBL = rows === 8 && row === 3
    const isBR = rows === 8 && row === 5

    for (let col = 0; col < cols; col++) {
      const ox = col * cw
      const oy = row * ch
      const cx = ox + cw * 0.5
      // Subtle bounce alignment on walk frames
      const bounceY = col === 2 || col === 5 ? 2 : col === 3 ? -2 : 0

      // A. Smooth Shaded Glasses (Round, Brass, Cat-eye) calibrated per model across 8 directions
      if (needGlasses && !isBack && !isBL && !isBR) {
        const eyeRatio = isHijabModel ? 0.328 : isGirlModel ? 0.346 : 0.342
        const gy = oy + ch * eyeRatio + bounceY
        const frameCol = ward.glasses === 2 ? '#b87d20' : ward.glasses === 3 ? '#8e2242' : '#26212b'
        const hiCol = ward.glasses === 2 ? '#f7d882' : ward.glasses === 3 ? '#df698c' : '#6c6475'
        const isCat = ward.glasses === 3
        ctx.save()
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        const drawLens = (lx, ly, rx, ry, catTilt = 0) => {
          ctx.fillStyle = 'rgba(235, 248, 255, 0.22)'
          ctx.beginPath()
          ctx.ellipse(lx, ly, rx, ry, catTilt, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = frameCol
          ctx.lineWidth = u * 0.44
          ctx.stroke()
          ctx.strokeStyle = 'rgba(255,255,255,0.62)'
          ctx.lineWidth = u * 0.2
          ctx.beginPath()
          ctx.arc(lx - rx * 0.28, ly - ry * 0.24, Math.min(rx, ry) * 0.34, Math.PI * 1.05, Math.PI * 1.55)
          ctx.stroke()
          ctx.strokeStyle = hiCol
          ctx.lineWidth = u * 0.14
          ctx.beginPath()
          ctx.ellipse(lx, ly - u * 0.06, rx * 0.94, ry * 0.94, catTilt, Math.PI * 1.15, Math.PI * 1.85)
          ctx.stroke()
        }

        if (isFront) {
          const rx = isCat ? u * 1.62 : u * 1.52
          const ry = isCat ? u * 1.24 : u * 1.38
          const tilt = isCat ? 0.14 : 0
          const sep = u * 2.15
          drawLens(cx - sep, gy, rx, ry, -tilt)
          drawLens(cx + sep, gy, rx, ry, tilt)
          ctx.strokeStyle = frameCol
          ctx.lineWidth = u * 0.4
          ctx.beginPath()
          ctx.moveTo(cx - (sep - rx * 0.92), gy - u * 0.12)
          ctx.quadraticCurveTo(cx, gy - u * 0.34, cx + (sep - rx * 0.92), gy - u * 0.12)
          ctx.stroke()
        } else if (isFL || isFR) {
          const dir = isFL ? -1 : 1
          const nearX = cx + dir * u * 1.55
          const farX = cx - dir * u * 1.95
          const nearRx = isCat ? u * 1.48 : u * 1.42
          const farRx = isCat ? u * 1.18 : u * 1.15
          const ry = isCat ? u * 1.22 : u * 1.36
          drawLens(farX, gy, farRx, ry, isCat ? -dir * 0.12 : 0)
          drawLens(nearX, gy, nearRx, ry, isCat ? dir * 0.12 : 0)
          ctx.strokeStyle = frameCol
          ctx.lineWidth = u * 0.38
          ctx.beginPath()
          ctx.moveTo(farX + dir * farRx * 0.92, gy - u * 0.1)
          ctx.lineTo(nearX - dir * nearRx * 0.92, gy - u * 0.1)
          ctx.stroke()
          // Short temple arm on near side
          ctx.beginPath()
          ctx.moveTo(nearX + dir * nearRx * 0.88, gy - u * 0.1)
          ctx.lineTo(nearX + dir * (nearRx + u * 0.95), gy - u * 0.18)
          ctx.stroke()
        } else if (isLeft || isRight) {
          const dir = isLeft ? -1 : 1
          const lx = cx + dir * u * 2.25
          const rx = u * 0.95
          const ry = isCat ? u * 1.22 : u * 1.34
          drawLens(lx, gy, rx, ry, 0)
          ctx.strokeStyle = frameCol
          ctx.lineWidth = u * 0.4
          ctx.beginPath()
          ctx.moveTo(lx - dir * rx * 0.85, gy - u * 0.1)
          ctx.lineTo(cx - dir * u * 1.15, gy - u * 0.22)
          ctx.stroke()
        }
        ctx.restore()
      }

      // B. Smooth 3D-shaded Headwear (Topi Merah, Topi Biru, Peci, Pita Rambut, Bando Melati)
      if (needHat) {
        const hy = oy + ch * 0.165 + bounceY
        ctx.save()
        if (ward.hat === 1 || ward.hat === 2) {
          // Cozy curved baseball cap with soft shading & directional brim
          const topCol = ward.hat === 1 ? '#e04838' : '#3a75c4'
          const midCol = ward.hat === 1 ? '#b82c20' : '#245294'
          const darkCol = ward.hat === 1 ? '#7d1b13' : '#163563'
          const grad = ctx.createRadialGradient(cx - u * 1.5, hy - u * 1.2, u * 0.6, cx, hy + u * 0.6, u * 7)
          grad.addColorStop(0, topCol)
          grad.addColorStop(0.65, midCol)
          grad.addColorStop(1, darkCol)
          // Dome
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.ellipse(cx, hy + u * 0.9, u * 5.6, u * 3.1, 0, Math.PI, Math.PI * 2)
          ctx.closePath()
          ctx.fill()
          // Top button
          ctx.fillStyle = topCol
          ctx.beginPath()
          ctx.arc(cx, hy - u * 2.1, u * 0.55, 0, Math.PI * 2)
          ctx.fill()
          // Directional brim
          let brimShift = 0
          if (isLeft || isFL) brimShift = -u * 2.4
          else if (isRight || isFR) brimShift = u * 2.4
          else if (isBL) brimShift = -u * 1.6
          else if (isBR) brimShift = u * 1.6
          if (!isBack) {
            ctx.fillStyle = darkCol
            ctx.beginPath()
            ctx.ellipse(cx + brimShift, hy + u * 1.15, u * 5.2, u * 1.05, 0, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = midCol
            ctx.beginPath()
            ctx.ellipse(cx + brimShift, hy + u * 0.95, u * 5.0, u * 0.85, 0, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillStyle = darkCol
            ctx.beginPath()
            ctx.roundRect(cx - u * 5.5, hy + u * 0.45, u * 11, u * 0.95, u * 0.45)
            ctx.fill()
          }
        } else if (ward.hat === 3) {
          // Traditional soft velvet Peci Hitam
          const grad = ctx.createLinearGradient(cx - u * 5, hy, cx + u * 5, hy)
          grad.addColorStop(0, '#16151c')
          grad.addColorStop(0.38, '#363342')
          grad.addColorStop(0.72, '#22202b')
          grad.addColorStop(1, '#121117')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.roundRect(cx - u * 5.1, hy - u * 1.8, u * 10.2, u * 3.2, [u * 1.1, u * 1.1, u * 0.5, u * 0.5])
          ctx.fill()
          // Subtle velvet sheen line
          ctx.strokeStyle = 'rgba(255,255,255,0.16)'
          ctx.lineWidth = u * 0.28
          ctx.beginPath()
          ctx.moveTo(cx - u * 4.2, hy - u * 1.1)
          ctx.lineTo(cx + u * 4.2, hy - u * 1.1)
          ctx.stroke()
        } else if (ward.hat === 7) {
          // Cute shaded hair bow (Pita rambut)
          const bx = isLeft ? cx - u * 1.2 : isRight ? cx + u * 1.2 : cx
          const by = hy + u * 0.2
          ctx.fillStyle = '#d93d64'
          ctx.beginPath()
          ctx.ellipse(bx - u * 2.1, by, u * 2.0, u * 1.2, -0.22, 0, Math.PI * 2)
          ctx.ellipse(bx + u * 2.1, by, u * 2.0, u * 1.2, 0.22, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#ff85a3'
          ctx.beginPath()
          ctx.ellipse(bx - u * 2.1, by - u * 0.25, u * 1.1, u * 0.48, -0.22, 0, Math.PI * 2)
          ctx.ellipse(bx + u * 2.1, by - u * 0.25, u * 1.1, u * 0.48, 0.22, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#b8254a'
          ctx.beginPath()
          ctx.arc(bx, by, u * 0.9, 0, Math.PI * 2)
          ctx.fill()
        } else if (ward.hat === 8) {
          // Delicate Jasmine Flower Crown (Bando melati)
          const by = hy + u * 0.95
          ctx.strokeStyle = '#4c8f36'
          ctx.lineWidth = u * 0.65
          ctx.beginPath()
          ctx.ellipse(cx, by + u * 0.35, u * 5.2, u * 1.0, 0, Math.PI * 1.05, Math.PI * 1.95)
          ctx.stroke()
          for (let k = -2; k <= 2; k++) {
            const fx = cx + k * u * 2.15
            const fy = by - Math.cos((k / 2.6) * Math.PI * 0.5) * u * 0.65
            ctx.fillStyle = '#fffdf4'
            for (let pIdx = 0; pIdx < 5; pIdx++) {
              const a = (pIdx * Math.PI * 2) / 5
              ctx.beginPath()
              ctx.arc(fx + Math.cos(a) * u * 0.48, fy + Math.sin(a) * u * 0.48, u * 0.46, 0, Math.PI * 2)
              ctx.fill()
            }
            ctx.fillStyle = '#f5c23b'
            ctx.beginPath()
            ctx.arc(fx, fy, u * 0.35, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        ctx.restore()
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

  let disposed = false
  const actorTex = new Map()
  const ensureTex = (k) => {
    let t = actorTex.get(k)
    if (!t) {
      if (player && (k === baseKey || k.endsWith('-cat'))) {
        const cols = colsForKey(k)
        const rows = rowsForKey(k)
        const loaded = sheetImages.get(k)
        const srcImg = loaded || makeFallbackCanvas(cols, rows)
        const composed = loaded ? composeHeroSheet(srcImg, ward, k, cols, rows) : srcImg
        t = new T.Texture(composed)
        configureTex(t, cols, rows)
        if (!loaded) {
          if (!pendingCompositors.has(k)) pendingCompositors.set(k, [])
          pendingCompositors.get(k).push((img) => {
            if (disposed) return
            t.source = new T.Source(composeHeroSheet(img, ward, k, cols, rows))
            t.needsUpdate = true
          })
          loadOneSprite(k)
        }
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
  const scaleH = player ? (isGirl ? 1.82 : 1.88) : adult ? 2.1 : 1.78
  const baseAspect = isGirl ? 242 / 288 : 256 / 288
  const scaleW = scaleH * baseAspect

  const shade = shadow(root, 0, 0, player ? (isGirl ? 0.78 : 0.88) : adult ? 0.98 : 0.84, 0.56, 0.022)

  const geo = new T.PlaneGeometry(scaleW, scaleH)
  geo.translate(0, scaleH * 0.5, 0)
  const mat = new T.MeshLambertMaterial({
    map: tex,
    emissiveMap: tex,
    color: 0xffffff,
    transparent: true,
    alphaTest: 0.18,
    side: T.DoubleSide,
    emissive: new T.Color(0xffffff),
    emissiveIntensity: 0.24,
  })
  const depthMat = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: tex,
    alphaTest: 0.38,
  })
  const sprite = new T.Mesh(geo, mat)
  sprite.position.y = -0.02
  sprite.rotation.order = 'YXZ'
  sprite.castShadow = true
  sprite.receiveShadow = false
  sprite.customDepthMaterial = depthMat
  root.add(sprite)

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

    const sitting = player && !!state.sit
    const carryingCat = player && !!state.cat && !sitting
    root.userData.riding = false

    const camAz = Number.isFinite(state.camAz) ? state.camAz : 0
    const camPitch = Number.isFinite(state.camPitch) ? Math.max(0, Math.min(1.38, state.camPitch)) : 0.26
    // Feet-anchored 3D spherical pitch tilt so hero (normal & carrying cat) stays full & 3D even from top-down!
    const tiltX = -Math.min(camPitch * 0.72, 0.94)
    sprite.rotation.y = camAz - root.rotation.y
    sprite.rotation.x = tiltX
    emoteMesh.rotation.order = 'YXZ'
    emoteMesh.rotation.y = sprite.rotation.y
    emoteMesh.rotation.x = tiltX * 0.5

    const rel = Math.atan2(Math.sin(root.rotation.y - camAz), Math.cos(root.rotation.y - camAz))
    const absRel = Math.abs(rel)

    const targetKey = carryingCat ? (baseKey === 'hero-boy' ? 'hero-cat' : baseKey + '-cat') : baseKey

    const activeRows = rowsForKey(targetKey)
    let row = 0
    if (activeRows === 8) {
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
    let sx = 1
    let sy = 1
    let targetLean = 0

    if (sitting) {
      col = idleCol
      const br = Math.sin(t * 2.1)
      sx *= 1 - br * 0.008
      sy *= 0.96 + br * 0.012
    } else if (moving) {
      if (activeCols === HERO_COLS) {
        const rate = Math.min(14.5, 7.6 + speed * 2.1)
        walkCycle += dt * rate
        col = HERO_WALK_SEQ[Math.floor(walkCycle) % 6]
        const phase = (walkCycle / 6) * Math.PI * 2
        hopY = Math.abs(Math.sin(phase)) * 0.042
        const sq = Math.cos(phase * 2)
        sx *= 1 + sq * 0.022
        sy *= 1 - sq * 0.020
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
      const br = Math.sin(t * 2.2 + (look + 2))
      sx *= 1 - br * 0.008
      sy *= 1 + br * 0.014
    }

    const damp = Math.min(1, dt * 16)
    curSx += (sx - curSx) * damp
    curSy += (sy - curSy) * damp
    curLean += (targetLean - curLean) * Math.min(1, dt * 12)

    const yOff = sitting ? 0.15 : 0
    const squashOffset = (curSy - 1) * scaleH * 0.45
    sprite.position.y = -0.02 + hopY + yOff + squashOffset
    const pitchComp = 1 + Math.sin(camPitch) * 0.16; sprite.scale.set(curSx, curSy * pitchComp, 1)
    sprite.rotation.z = curLean
    const shScale = Math.max(0.45, 1 - hopY * 1.15)
    shade.scale.set(shScale, 1, shScale)
    setFrame(col, row)

    let wantEmote = null
    if (!player) {
      if (state.talk || state.mood === 'talk') wantEmote = 'talk'
      else if (wave > 0) wantEmote = 'talk'
    } else {
      if (wave > 0) wantEmote = 'greet'
      else if (sitting && !state.driving) wantEmote = 'sit'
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
      disposed = true
      shade.geometry.dispose()
      geo.dispose()
      mat.dispose()
      depthMat.dispose()
      emoteMesh.geometry.dispose()
      emoteMat.dispose()
      for (const t of actorTex.values()) t.dispose()
    },
  }
}
