import * as T from 'three'
import { group, shadow } from './art.js'
import { appearance, outfits } from './wardrobe.js'

const COLS = 3 // 0: left step, 1: idle, 2: right step
const ROWS = 4 // 0: front (S), 1: left (W), 2: right (E), 3: back (N)

const SHEET_KEYS = [
  'hero-boy',
  'hero-girl',
  'hero-hijab',
  'npc-pakjaya',
  'npc-busari',
  'npc-kid-boy',
  'npc-kid-girl',
  'npc-man',
]

// Shared loaded sprite sheet images (preloaded via loadSprites() during loadArt())
const sheetImages = new Map()
const baseTextures = new Map()

function makeFallbackCanvas() {
  const cv = document.createElement('canvas')
  cv.width = 384
  cv.height = 640
  return cv
}

function configureTex(tex) {
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.NearestFilter
  tex.minFilter = T.LinearFilter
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
      if (typeof Image === 'undefined') { sheetImages.set(key, makeFallbackCanvas()); return }
      const img = new Image()
      img.src = '/sprites/' + key + '.png'
      try {
        await img.decode()
        sheetImages.set(key, img)
        // Update any texture created before decode finished
        const existing = baseTextures.get(key)
        if (existing) {
          existing.image = img
          existing.needsUpdate = true
        }
      } catch {
        // Safe fallback for headless/Node stub tests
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
  // Clone lightweight texture handle so each actor has independent UV offset without duplicating GPU image
  const tex = base.clone()
  tex.image = base.image
  configureTex(tex)
  return tex
}

// NPC archetype mapping for all 10 Kampung Melati residents
const NPC_MAP = [
  { key: 'npc-kid-boy', tint: 0xffffff, adult: false }, // 0: Dika
  { key: 'npc-busari', tint: 0xffffff, adult: true }, // 1: Bu Sari
  { key: 'npc-kid-girl', tint: 0xffffff, adult: false }, // 2: Rani
  { key: 'npc-pakjaya', tint: 0xffffff, adult: true }, // 3: Pak Jaya
  { key: 'npc-busari', tint: 0xffeacc, adult: true }, // 4: Bu Lina
  { key: 'npc-man', tint: 0xdcebf8, adult: true }, // 5: Mas Eko
  { key: 'npc-man', tint: 0xffffff, adult: true }, // 6: Bang Udin
  { key: 'npc-kid-girl', tint: 0xfff0d8, adult: false }, // 7: Mbak Ani
  { key: 'npc-kid-boy', tint: 0xffe4cc, adult: false }, // 8: Bagas
  { key: 'hero-hijab', tint: 0xf4e4f8, adult: true }, // 9: Nisa
]

export function hd2dActor(scene, look = -1, config) {
  const player = look === -1
  const ward = appearance(config)

  let key = 'hero-boy'
  let adult = false
  let tintHex = 0xffffff

  if (player) {
    const hijab = ward.hat >= 4 && ward.hat <= 6
    key = hijab ? 'hero-hijab' : ward.gender === 1 ? 'hero-girl' : 'hero-boy'
    // Keep pure untouched Octopath colors for default Hoodie Surya; gently tint when user picks alternate outfit palette
    const isDefault = ward.suit === 0 && ward.tint.join(',') === outfits[0].join(',')
    if (!isDefault) {
      const c = new T.Color(ward.tint[0])
      tintHex = new T.Color(0xffffff).lerp(c, 0.24).getHex()
    }
  } else {
    const info = NPC_MAP[look] || NPC_MAP[0]
    key = info.key
    adult = info.adult
    tintHex = info.tint
  }

  const tex = getSheetTexture(key)
  const root = group(scene)
  const scaleH = player ? 1.88 : adult ? 2.1 : 1.76
  const scaleW = scaleH * (128 / 160) // matches 128x160 cell aspect ratio

  // Soft grounded contact shadow
  const shade = shadow(root, 0, 0, player ? 0.88 : adult ? 0.98 : 0.82, 0.58, 0.022)

  const geo = new T.PlaneGeometry(scaleW, scaleH)
  const mat = new T.MeshLambertMaterial({
    map: tex,
    color: tintHex,
    alphaTest: 0.45,
    side: T.DoubleSide,
    emissive: new T.Color(0x362418),
    emissiveIntensity: 0.34,
  })
  const depthMat = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: tex,
    alphaTest: 0.45,
  })
  const sprite = new T.Mesh(geo, mat)
  sprite.position.y = scaleH * 0.5 - 0.04
  sprite.castShadow = true
  sprite.receiveShadow = false
  sprite.customDepthMaterial = depthMat
  root.add(sprite)

  let wave = 0
  let walkCycle = 0
  let curCol = 1
  let curRow = 0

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

    // Keep billboard facing camera around Y while preserving root.rotation.y for world/companions
    const camAz = Number.isFinite(state.camAz) ? state.camAz : 0
    sprite.rotation.y = camAz - root.rotation.y

    // Determine camera-relative facing row (0=Front/S, 1=Left/W, 2=Right/E, 3=Back/N)
    const rel = Math.atan2(Math.sin(root.rotation.y - camAz), Math.cos(root.rotation.y - camAz))
    const absRel = Math.abs(rel)
    let row = 0
    if (absRel <= Math.PI * 0.28) row = 0 // Facing camera (Front/Down)
    else if (absRel >= Math.PI * 0.72) row = 3 // Facing away (Back/Up)
    else row = rel < 0 ? 1 : 2 // Left or Right profile

    if (wave > 0) wave = Math.max(0, wave - dt)

    const moving = speed > 0.14
    let col = 1
    let hopY = 0
    let sx = 1
    let sy = 1

    if (moving) {
      walkCycle += dt * (state.bike ? 10 : Math.min(11, 5.5 + speed * 1.45))
      col = WALK_SEQ[Math.floor(walkCycle) % 4]
      hopY = Math.abs(Math.sin(walkCycle * Math.PI * 0.5)) * (state.bike ? 0.025 : 0.052)
      sx = 1 + Math.sin(walkCycle * Math.PI) * 0.02
      sy = 1 - Math.sin(walkCycle * Math.PI) * 0.018
    } else if (wave > 0 || state.talk) {
      col = 1
      hopY = Math.abs(Math.sin(t * 7.5)) * 0.055
      sy = 1 + Math.sin(t * 7.5) * 0.025
    } else {
      col = 1
      // Gentle living idle breath
      sy = 1 + Math.sin(t * 2.2 + (look + 2)) * 0.012
    }

    const sitOff = state.sit ? -0.18 : state.bike ? 0.24 : 0
    sprite.position.y = scaleH * 0.5 - 0.04 + hopY + sitOff
    sprite.scale.set(sx, sy, 1)
    shade.scale.setScalar(1 - hopY * 1.2)
    setFrame(col, row)
  }

  return {
    root,
    joints: {},
    greet() {
      wave = 0.75
    },
    animate,
    dispose() {
      geo.dispose()
      mat.dispose()
      depthMat.dispose()
      tex.dispose()
    },
  }
}
