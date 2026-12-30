import * as T from 'three'
import { group, shadow } from './art.js'

const PROP_KEYS = [
  'cat-orange',
  'cat-calico',
  'cat-tuxedo',
  'cat-grey',
]

const propImages = new Map()
const propTextures = new Map()
const livePropTextures = new Map()

function fallbackCanvas(w = 256, h = 256) {
  if (typeof document === 'undefined') return { width: w, height: h }
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  return cv
}

function makePropTex(img, isStrip = false) {
  const tex = new T.Texture(img)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 4
  tex.generateMipmaps = true
  if (isStrip) {
    tex.repeat.set(0.25, 1)
    tex.offset.set(0, 0)
  }
  tex.needsUpdate = true
  return tex
}

async function loadOneProp(key) {
  if (propImages.has(key)) return
  const isStrip = key.startsWith('comp-')
  if (typeof Image === 'undefined') {
    propImages.set(key, fallbackCanvas(isStrip ? 1024 : 440, isStrip ? 256 : 440))
    return
  }
  const img = new Image()
  img.decoding = 'async'
  img.src = '/sprites/props/' + key + '.webp'
  try {
    await img.decode()
    propImages.set(key, img)
    const existing = propTextures.get(key)
    if (existing) {
      existing.source = new T.Source(img)
      existing.needsUpdate = true
    }
    const clones = livePropTextures.get(key)
    if (clones) {
      for (const t of clones) {
        t.source = new T.Source(img)
        t.needsUpdate = true
      }
    }
  } catch {
    propImages.set(key, fallbackCanvas(isStrip ? 1024 : 440, isStrip ? 256 : 440))
  }
}

export async function loadPixelProps() {
  // Preload all 4 cat sprite sheets (~230 KB total) before world creation so every village cat renders immediately
  await Promise.all(PROP_KEYS.map(loadOneProp))
}

export function getPropTexture(key, clone = false) {
  const isStrip = key.startsWith('comp-')
  let base = propTextures.get(key)
  if (!base) {
    const img = propImages.get(key) || fallbackCanvas(isStrip ? 1024 : 440, isStrip ? 256 : 440)
    base = makePropTex(img, isStrip)
    propTextures.set(key, base)
  }
  if (!clone) return base
  const t = makePropTex(base.image, isStrip)
  if (!livePropTextures.has(key)) livePropTextures.set(key, [])
  livePropTextures.get(key).push(t)
  return t
}

// 4-direction rotating sprite for companions (bike, motor, cats)
export function pixelCompanionSprite(parent, key, scaleW, scaleH, shadeW, shadeD, walkKey = null, tintHex = 0xffffff) {
  const root = group(parent)
  const idleTex = getPropTexture(key, true)
  const walkTex = walkKey ? getPropTexture(walkKey, true) : null
  const tint = new T.Color(tintHex)
  const mat = new T.MeshLambertMaterial({
    color: tint,
    map: idleTex,
    emissiveMap: idleTex,
    emissive: tint,
    emissiveIntensity: 0.32,
    alphaTest: 0.42,
    side: T.DoubleSide,
  })
  const depthMat = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: tex,
    alphaTest: 0.42,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(scaleW, scaleH), mat)
  mesh.position.y = scaleH * 0.5 - 0.03
  mesh.castShadow = true
  mesh.customDepthMaterial = depthMat
  root.add(mesh)
  const shade = shadow(root, 0, 0, shadeW, shadeD, 0.022)
  let curCol = -1
  let usingWalk = false
  return {
    root,
    shade,
    updateView(camAz, night = 0, walkFrame = -1, flipX = false) {
      mesh.rotation.y = camAz - root.rotation.y
      const wantWalk = !!(walkTex && walkFrame >= 0)
      if (wantWalk !== usingWalk) {
        usingWalk = wantWalk
        const nextMap = usingWalk ? walkTex : idleTex
        mat.map = nextMap
        mat.emissiveMap = nextMap
        mat.needsUpdate = true
        curCol = -1
      }
      if (usingWalk) {
        const col = Math.floor(walkFrame) % 4
        if (col !== curCol) {
          curCol = col
          walkTex.offset.set(col * 0.25, 0)
        }
        mesh.scale.x = flipX ? -1.16 : 1.16
        mesh.scale.y = 1.02
      } else {
        mesh.scale.set(1, 1, 1)
        const rel = Math.atan2(Math.sin(root.rotation.y - camAz), Math.cos(root.rotation.y - camAz))
        const absRel = Math.abs(rel)
        let col = 0 // 0=Front, 1=Left, 2=Right, 3=Back
        if (absRel <= Math.PI * 0.28) col = 0
        else if (absRel >= Math.PI * 0.72) col = 3
        else col = rel < 0 ? 1 : 2
        if (col !== curCol) {
          curCol = col
          idleTex.offset.set(col * 0.25, 0)
        }
      }
      mat.emissiveIntensity = 0.32 - night * 0.06
    },
  }
}


// True 4-direction (3 cols x 4 rows) walking sprite for Cozy Nintendo 3D cats (Front, Left, Right, Back)!
export function cat4DirSprite(parent, key, scaleW = 0.86, scaleH = 0.86, shadeW = 0.56, shadeD = 0.48) {
  const root = group(parent)
  const tex = getPropTexture(key, true)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 8
  tex.generateMipmaps = true
  tex.repeat.set(1 / 3, 1 / 4)
  tex.offset.set(1 / 3, 3 / 4)
  const mat = new T.MeshLambertMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new T.Color(0xffffff),
    emissiveIntensity: 0.30,
    transparent: true,
    alphaTest: 0.20,
    side: T.DoubleSide,
  })
  const geo = new T.PlaneGeometry(scaleW, scaleH)
  geo.translate(0, scaleH * 0.5, 0)
  const mesh = new T.Mesh(geo, mat)
  mesh.position.y = -0.02
  mesh.rotation.order = 'YXZ'
  mesh.castShadow = true
  root.add(mesh)
  const shade = shadow(root, 0, 0, shadeW, shadeD, 0.022)
  const WALK_SEQ = [0, 1, 2, 1]
  let curCol = -1, curRow = -1
  return {
    root,
    shade,
    updateView(camAz, night = 0, walkFrame = -1, camPitch = 0.28) {
      const pitch = Number.isFinite(camPitch) ? Math.max(0, Math.min(1.38, camPitch)) : 0.28
      mesh.rotation.y = camAz - root.rotation.y
      // Feet-anchored spherical pitch tilt so the following cat stays plump & 3D even from top-down view!
      mesh.rotation.x = -Math.min(pitch * 0.72, 0.94)
      // Determine true 4-direction row relative to camera (Row 0: Front, Row 1: Left, Row 2: Right, Row 3: Back)
      const rel = Math.atan2(Math.sin(root.rotation.y - camAz), Math.cos(root.rotation.y - camAz))
      const absRel = Math.abs(rel)
      let row = 0
      if (absRel <= Math.PI * 0.28) row = 0
      else if (absRel >= Math.PI * 0.72) row = 3
      else row = rel < 0 ? 1 : 2
      const col = walkFrame >= 0 ? WALK_SEQ[Math.floor(walkFrame) % 4] : 1
      if (col !== curCol || row !== curRow) {
        curCol = col
        curRow = row
        tex.offset.set(col / 3, (3 - row) / 4)
      }
      // Subtle 3D volume compensation + lively walk squash/lean
      const pitchComp = 1 + Math.sin(pitch) * 0.16
      const bob = walkFrame >= 0 ? Math.sin(walkFrame * 2.2) * 0.05 : 0
      mesh.scale.set(1 - bob * 0.5, (1 + bob) * pitchComp, 1)
      mesh.rotation.z = walkFrame >= 0 ? Math.sin(walkFrame * 1.1) * 0.055 : 0
      mat.emissiveIntensity = 0.30 - night * 0.06
    },
  }
}

// Builds the 100% pure pixel-art sprite diorama across all of Pulau Nostalgia (zero 3D geometric buildings/trees/props!)
export function buildPixelWorld(scene) {
  const root = group(scene)
  const billboards = []
  const mats = new Map()

  function getMat(key) {
    let m = mats.get(key)
    if (!m) {
      const tex = getPropTexture(key, false)
      m = new T.MeshLambertMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new T.Color(0xffffff),
        emissiveIntensity: 0.36,
        alphaTest: 0.42,
        side: T.DoubleSide,
      })
      mats.set(key, m)
    }
    return m
  }

  function place(key, x, z, w, h, sway = 0, shadeScale = 0.75) {
    const tex = getPropTexture(key, false)
    const mat = getMat(key)
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat)
    mesh.position.set(x, h * 0.5 - 0.04, z)
    mesh.castShadow = true
    mesh.receiveShadow = false
    root.add(mesh)
    if (shadeScale > 0) shadow(root, x, z, w * shadeScale, w * shadeScale * 0.52, 0.02)
    billboards.push({ mesh, baseX: x, baseY: h * 0.5 - 0.04, sway, phase: x * 0.37 + z * 0.29 })
  }

  // 1. ALL VILLAGE BUILDINGS & LANDMARKS (100% crisp pixel-art sprites at exact Pulau Nostalgia coordinates!)
  const buildings = [
    ['bldg-rumah', 0, -4.0, 7.2, 6.3], // Rumahku
    ['bldg-posronda', -14, -3.6, 6.2, 6.0], // Pos Ronda
    ['bldg-warung', 14, -4.0, 7.2, 6.4], // Warung Nostalgia
    ['bldg-school', -14, 11.2, 7.8, 6.3], // SD Nostalgia
    ['bldg-toko', 14, 11.2, 6.8, 6.4], // Toko Mainan / Bengkel
    // Background village houses framing the east & west edges
    ['bldg-rumah', -26, -4.2, 7.0, 6.1],
    ['bldg-rumah', 26, -4.2, 7.0, 6.1],
    ['bldg-warung', 35, -4.0, 6.8, 6.0],
    ['bldg-rumah', -26, 11.4, 6.8, 6.0],
    // Pasar Malam Carnival Game Booths (z = 25.4)
    ['bldg-booth', -4.5, 25.4, 3.6, 3.4],
    ['bldg-booth', -1.5, 25.4, 3.6, 3.4],
    ['bldg-booth', 1.5, 25.4, 3.6, 3.4],
    ['bldg-booth', 4.5, 25.4, 3.6, 3.4],
    // Arena Ceria Carnival Booths (z = 25.4)
    ['bldg-booth', 9.5, 25.4, 3.7, 3.5],
    ['bldg-booth', 13.5, 25.4, 3.7, 3.5],
    ['bldg-booth', 17.5, 25.4, 3.7, 3.5],
    // Kuliner Food Carts (Martabak, Sate Ayam, Es Campur)
    ['bldg-gerobak', -4.1, 22.8, 3.2, 3.3],
    ['bldg-gerobak', 0.0, 22.8, 3.2, 3.3],
    ['bldg-gerobak', 4.1, 22.8, 3.2, 3.3],
  ]
  for (const [k, x, z, w, h] of buildings) place(k, x, z, w, h, 0, 0.72)

  // 2. LUSH PIXEL-ART MANGO/BANYAN TREES & COCONUT PALMS (framing every lane & horizon!)
  const mangoTrees = [
    [-7.5, -5.2, 5.4, 5.3],
    [7.5, -5.2, 5.4, 5.3],
    [-20.5, -4.8, 5.6, 5.5],
    [20.5, -4.8, 5.6, 5.5],
    [-8.0, 10.6, 5.2, 5.1],
    [8.2, 10.6, 5.2, 5.1],
    [-21.5, 11.0, 5.5, 5.4],
    [-8.5, 20.8, 5.4, 5.3],
    [22.5, 24.5, 5.6, 5.5],
    [-11.5, 26.5, 5.4, 5.3],
    [30.5, 4.5, 5.2, 5.1],
    [22.0, 15.5, 5.0, 4.9],
  ]
  for (const [x, z, w, h] of mangoTrees) place('tree-mango', x, z, w, h, 0.03, 0.65)

  const palmTrees = [
    [-4.8, -6.5, 5.2, 5.8],
    [5.2, -6.4, 5.2, 5.8],
    [19.2, -6.0, 5.4, 6.0],
    [-19.2, -6.0, 5.4, 6.0],
    [-5.5, 12.2, 5.2, 5.8],
    [5.8, 12.2, 5.2, 5.8],
    [20.2, 11.8, 5.5, 6.1],
    [26.5, 12.5, 5.4, 6.0],
    [34.0, 14.0, 5.5, 6.1],
    [28.5, 22.0, 5.4, 6.0],
    [-9.5, 31.8, 5.2, 5.8],
    [21.8, 31.5, 5.2, 5.8],
  ]
  for (const [x, z, w, h] of palmTrees) place('tree-palm', x, z, w, h, 0.045, 0.48)

  // 3. PIXEL-ART FLOWER BUSHES, BAMBOO FENCES & STREET LAMP BENCHES
  const bushes = [
    [-4.8, 0.8], [-1.2, 0.9], [4.9, 0.8], [9.4, 0.9], [18.6, 0.9], [-9.2, 0.9], [-18.4, 0.9],
    [-5.8, 7.6], [-1.8, 7.6], [4.5, 7.6], [8.8, 7.6], [18.2, 7.6], [-10.0, 7.6], [-18.0, 7.6],
    [-6.2, 16.5], [6.4, 16.5], [18.5, 16.5], [-19.5, 16.5],
    [23.0, 9.5], [27.0, 9.5], [32.0, 9.5],
    [-7.5, 29.8], [20.5, 29.8],
  ]
  for (const [x, z] of bushes) place('bush-flower', x, z, 1.55, 1.45, 0.025, 0.65)

  const fences = [
    [-3.6, -0.3], [3.6, -0.3], [10.4, -0.3], [-10.4, -0.3],
    [-10.2, 13.4], [-17.8, 13.4], [10.2, 13.4], [17.8, 13.4],
  ]
  for (const [x, z] of fences) place('fence-bamboo', x, z, 2.35, 1.45, 0, 0.5)

  const lamps = [
    [-14, -0.94], [0, -0.94], [14, -0.94], [-14, 12.03], [14, 12.03],
    [7.2, 24.8], [19.8, 24.8],
  ]
  for (const [x, z] of lamps) place('prop-lamp-bench', x, z, 2.45, 2.75, 0, 0.55)

  return {
    root,
    update(camAz, t, night = 0) {
      for (const b of billboards) {
        b.mesh.rotation.y = camAz
        if (b.sway) {
          b.mesh.rotation.z = Math.sin(t * 1.65 + b.phase) * b.sway
        }
      }
      const em = 0.34 + night * 0.24
      for (const m of mats.values()) m.emissiveIntensity = em
    },
  }
}
