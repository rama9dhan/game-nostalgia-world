import * as T from 'three'
import { group, shadow } from './art.js'
import { appearance, outfits } from './wardrobe.js'

const COLS = 3 // 0: left step, 1: idle, 2: right step
const ROWS = 4 // 0: front (S), 1: left (W), 2: right (E), 3: back (N)

const SHEET_KEYS = [
  'hero-boy',
  'hero-boy-diag',
  'hero-girl',
  'hero-hijab',
  'hero-bike',
  'hero-motor',
  'hero-sit',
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
]

// Shared loaded sprite sheet images (preloaded via loadSprites() during loadArt())
const sheetImages = new Map()
const baseTextures = new Map()
const emoteTextures = new Map()

function makeFallbackCanvas() {
  if (typeof document === 'undefined') return { width: 768, height: 1152 }
  const cv = document.createElement('canvas')
  cv.width = 768
  cv.height = 1152
  return cv
}

function configureTex(tex) {
  tex.colorSpace = T.SRGBColorSpace
  // LinearFilter on high-res 256x288/288x288 cells keeps sprites crisp and eliminates blocky pixelation
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearFilter
  tex.anisotropy = 4
  tex.generateMipmaps = false
  tex.repeat.set(1 / COLS, 1 / ROWS)
  tex.offset.set(1 / COLS, (ROWS - 1) / ROWS)
  tex.needsUpdate = true
  return tex
}

export async function loadSprites() {
  await Promise.all(
    SHEET_KEYS.map(async (key) => {
      if (sheetImages.has(key)) return
      if (typeof Image === 'undefined') {
        sheetImages.set(key, makeFallbackCanvas())
        return
      }
      const img = new Image()
      img.src = '/sprites/' + key + '.webp'
      try {
        await img.decode()
        sheetImages.set(key, img)
        const existing = baseTextures.get(key)
        if (existing) {
          existing.image = img
          existing.needsUpdate = true
        }
      } catch {
        sheetImages.set(key, makeFallbackCanvas())
      }
    }),
  )
}

function getSheetTexture(key) {
  let base = baseTextures.get(key)
  if (!base) {
    const img = sheetImages.get(key) || makeFallbackCanvas()
    base = new T.Texture(img)
    configureTex(base)
    baseTextures.set(key, base)
  }
  const tex = base.clone()
  tex.image = base.image
  configureTex(tex)
  return tex
}

// Cute HD-2D floating pixel-art expression emote bubbles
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
  const key = EMOTE_META[kind] ? kind : 'happy'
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

  // Rounded speech bubble with small tail
  ctx.fillStyle = meta.bg
  ctx.strokeStyle = meta.border
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.roundRect(12, 10, 72, 58, 18)
  ctx.fill()
  ctx.stroke()

  // Speech tail
  ctx.beginPath()
  ctx.moveTo(40, 66)
  ctx.lineTo(48, 82)
  ctx.lineTo(56, 66)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // Cover inner stroke seam
  ctx.fillStyle = meta.bg
  ctx.fillRect(39, 61, 18, 8)

  // Emote glyph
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

// 1-to-1 unique sprite sheet for every single Kampung Melati resident (indices 0..9)
const NPC_MAP = [
  { key: 'npc-bima', adult: false, expr: 'happy' }, // 0: Bima (kelereng)
  { key: 'npc-busari', adult: true, expr: 'happy' }, // 1: Bu Sari (warung)
  { key: 'npc-rani', adult: false, expr: 'greet' }, // 2: Rani (karung)
  { key: 'npc-pakjaya', adult: true, expr: 'cool' }, // 3: Pak Jaya (pos ronda)
  { key: 'npc-bulina', adult: true, expr: 'happy' }, // 4: Bu Lina (SD Tunas Jaya)
  { key: 'npc-maseko', adult: true, expr: 'cool' }, // 5: Mas Eko (bengkel)
  { key: 'npc-bagas', adult: false, expr: 'greet' }, // 6: Bagas (layangan)
  { key: 'npc-nisa', adult: false, expr: 'talk' }, // 7: Nisa (ular tangga)
  { key: 'npc-bangudin', adult: true, expr: 'happy' }, // 8: Bang Udin (pasar malam)
  { key: 'npc-mbakani', adult: true, expr: 'greet' }, // 9: Mbak Ani (arena ceria)
]

const HERO_EXPR_EMOTE = ['happy', 'cool', 'curious', 'shy', 'greet', 'surprised']

export const NPC_SHEETS = NPC_MAP.map((n) => n.key)

export function hd2dActor(scene, look = -1, config) {
  const player = look === -1
  const ward = appearance(config)

  let baseKey = 'hero-boy'
  let adult = false
  let tintHex = 0xffffff
  let defaultExpr = 'happy'

  if (player) {
    const hijab = ward.hat >= 4 && ward.hat <= 6
    baseKey = hijab ? 'hero-hijab' : ward.gender === 1 ? 'hero-girl' : 'hero-boy'
    defaultExpr = HERO_EXPR_EMOTE[ward.expr] || 'happy'
    const isDefault = ward.suit === 0 && ward.tint.join(',') === outfits[0].join(',')
    if (!isDefault) {
      const c = new T.Color(ward.tint[0])
      tintHex = new T.Color(0xffffff).lerp(c, 0.22).getHex()
    }
  } else {
    const info = NPC_MAP[look] || NPC_MAP[0]
    baseKey = info.key
    adult = info.adult
    defaultExpr = info.expr
  }

  // Per-actor texture cache for fast mode/angle switching without recreating GPU textures
  const actorTex = new Map()
  const ensureTex = (k) => {
    let t = actorTex.get(k)
    if (!t) {
      t = getSheetTexture(k)
      actorTex.set(k, t)
    }
    return t
  }

  let activeKey = baseKey
  let tex = ensureTex(baseKey)

  const root = group(scene)
  const scaleH = player ? 1.88 : adult ? 2.1 : 1.78
  const baseAspect = 256 / 288 // matches high-res 256x288 cell aspect ratio
  const scaleW = scaleH * baseAspect

  // Soft grounded contact shadow
  const shade = shadow(root, 0, 0, player ? 0.88 : adult ? 0.98 : 0.84, 0.58, 0.022)

  const geo = new T.PlaneGeometry(scaleW, scaleH)
  const mat = new T.MeshLambertMaterial({
    map: tex,
    emissiveMap: tex,
    color: tintHex,
    alphaTest: 0.42,
    side: T.DoubleSide,
    emissive: new T.Color(0xffffff),
    emissiveIntensity: 0.44,
  })
  const depthMat = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: tex,
    alphaTest: 0.42,
  })
  const sprite = new T.Mesh(geo, mat)
  sprite.position.y = scaleH * 0.5 - 0.04
  sprite.castShadow = true
  sprite.receiveShadow = false
  sprite.customDepthMaterial = depthMat
  root.add(sprite)

  // Floating HD-2D expression emote badge above character's head
  const emoteMat = new T.MeshBasicMaterial({
    map: getEmoteTexture(defaultExpr),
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
  let curEmote = defaultExpr
  let emoteVis = 0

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
    tex.offset.set(col / COLS, (ROWS - 1 - row) / ROWS)
  }

  // 4-step RPG walk sequence: left step -> neutral -> right step -> neutral
  const WALK_SEQ = [0, 1, 2, 1]

  function animate(t, dt, speed, yaw, state = {}) {
    if (Number.isFinite(yaw)) {
      const da = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y))
      root.rotation.y += da * Math.min(1, dt * 14)
    }

    const ridingBike = player && !!state.bike
    const ridingMotor = player && !!state.motor
    const riding = ridingBike || ridingMotor
    const sitting = player && !!state.sit && !riding
    root.userData.riding = riding

    // Keep billboard facing camera around Y while preserving root.rotation.y for world/companions
    const camAz = Number.isFinite(state.camAz) ? state.camAz : 0
    sprite.rotation.y = camAz - root.rotation.y
    emoteMesh.rotation.y = sprite.rotation.y

    // Camera-relative angle in [-PI, PI]
    const rel = Math.atan2(Math.sin(root.rotation.y - camAz), Math.cos(root.rotation.y - camAz))
    const absRel = Math.abs(rel)

    // Choose sprite sheet & facing row (8-direction outer view for Hero Boy on foot!)
    let targetKey = baseKey
    let row = 0
    if (ridingMotor) {
      targetKey = 'hero-motor'
      if (absRel <= Math.PI * 0.28) row = 0
      else if (absRel >= Math.PI * 0.72) row = 3
      else row = rel < 0 ? 1 : 2
    } else if (ridingBike) {
      targetKey = 'hero-bike'
      if (absRel <= Math.PI * 0.28) row = 0
      else if (absRel >= Math.PI * 0.72) row = 3
      else row = rel < 0 ? 1 : 2
    } else if (sitting) {
      targetKey = 'hero-sit'
      if (absRel <= Math.PI * 0.28) row = 0
      else if (absRel >= Math.PI * 0.72) row = 3
      else row = rel < 0 ? 1 : 2
    } else if (player && baseKey === 'hero-boy') {
      // Smooth 8-direction rotation combining cardinal + diagonal 3/4 outer-view sheets
      const deg = (rel * 180) / Math.PI
      if (Math.abs(deg) <= 22.5) {
        targetKey = 'hero-boy'
        row = 0 // Front (S)
      } else if (Math.abs(deg) >= 157.5) {
        targetKey = 'hero-boy'
        row = 3 // Back (N)
      } else if (deg > 22.5 && deg < 67.5) {
        targetKey = 'hero-boy-diag'
        row = 1 // Front-Right (SE)
      } else if (deg >= 67.5 && deg <= 112.5) {
        targetKey = 'hero-boy'
        row = 2 // Right (E)
      } else if (deg > 112.5 && deg < 157.5) {
        targetKey = 'hero-boy-diag'
        row = 3 // Back-Right (NE)
      } else if (deg < -22.5 && deg > -67.5) {
        targetKey = 'hero-boy-diag'
        row = 0 // Front-Left (SW)
      } else if (deg <= -67.5 && deg >= -112.5) {
        targetKey = 'hero-boy'
        row = 1 // Left (W)
      } else {
        targetKey = 'hero-boy-diag'
        row = 2 // Back-Left (NW)
      }
    } else {
      if (absRel <= Math.PI * 0.28) row = 0
      else if (absRel >= Math.PI * 0.72) row = 3
      else row = rel < 0 ? 1 : 2
    }

    switchSheet(targetKey)

    // Keep characters bright and crisp day or night (boost self-illumination gently at night)
    const nightAmt = Number.isFinite(state.night) ? state.night : 0
    mat.emissiveIntensity = 0.44 + nightAmt * 0.18

    if (wave > 0) wave = Math.max(0, wave - dt)

    const moving = speed > 0.14
    let col = 1
    let hopY = 0
    let sx = riding ? 1.24 : 1 // Wider 288x288 aspect for bike & motor sheets
    let sy = riding ? 1.06 : 1

    if (sitting) {
      col = 1
      sy = 0.96 + Math.sin(t * 2.1) * 0.01
    } else if (moving) {
      const rate = ridingMotor ? 11.5 : ridingBike ? 10 : Math.min(11, 5.5 + speed * 1.45)
      walkCycle += dt * rate
      col = WALK_SEQ[Math.floor(walkCycle) % 4]
      hopY = Math.abs(Math.sin(walkCycle * Math.PI * 0.5)) * (ridingMotor ? 0.018 : ridingBike ? 0.025 : 0.045)
      sx *= 1 + Math.sin(walkCycle * Math.PI) * 0.016
      sy *= 1 - Math.sin(walkCycle * Math.PI) * 0.014
    } else if (wave > 0 || state.talk) {
      col = 1
      hopY = Math.abs(Math.sin(t * 7.2)) * 0.05
      sy *= 1 + Math.sin(t * 7.2) * 0.022
    } else {
      col = 1
      sy *= 1 + Math.sin(t * 2.2 + (look + 2)) * 0.011
    }

    // Clean vertical placement (seated hero rests on top of cushion with zero chair clipping)
    const yOff = sitting ? 0.15 : ridingMotor ? 0.04 : ridingBike ? 0.04 : 0
    sprite.position.y = scaleH * 0.5 - 0.04 + hopY + yOff
    sprite.scale.set(sx, sy, 1)
    shade.scale.set(
      (riding ? 1.35 : 1) * (1 - hopY * 1.2),
      1,
      (riding ? 1.35 : 1) * (1 - hopY * 1.2),
    )
    setFrame(col, row)

    // Expression emote badge state machine (gives every Hero & NPC lively visible expressions)
    let wantEmote = null
    if (state.talk) wantEmote = 'talk'
    else if (wave > 0) wantEmote = 'greet'
    else if (state.mood) wantEmote = state.mood
    else if (riding && moving) wantEmote = 'ride'
    else if (sitting) wantEmote = 'sit'
    else if (player && ward.expr > 0 && !moving && Math.sin(t * 0.65) > 0.72) wantEmote = defaultExpr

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
