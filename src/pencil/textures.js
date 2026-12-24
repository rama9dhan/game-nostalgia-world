import * as T from 'three'

function makeRnd(seed = 1337) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function toTex(canvas, { srgb = true, repeat = false, anisotropy = 4 } = {}) {
  const tex = new T.CanvasTexture(canvas)
  if (srgb) tex.colorSpace = T.SRGBColorSpace
  if (repeat) {
    tex.wrapS = T.RepeatWrapping
    tex.wrapT = T.RepeatWrapping
  } else {
    tex.wrapT = T.RepeatWrapping
  }
  tex.anisotropy = anisotropy
  return tex
}

// Realistic 3-lane Jakarta urban asphalt with crisp white dashed lane dividers & subtle wet sheen
export function createRoadPBR(tour) {
  const rnd = makeRnd(tour ? 701 : 420)
  const size = 1024
  const [cv, ctx] = makeCanvas(size, size)

  // Deep realistic Jakarta urban asphalt
  ctx.fillStyle = tour ? '#2b2d33' : '#2f3238'
  ctx.fillRect(0, 0, size, size)

  // Multi-lane tire-wear tracks (3 urban lanes)
  const rutGrad = ctx.createLinearGradient(0, 0, size, 0)
  rutGrad.addColorStop(0.0, 'rgba(20,20,24,0.44)')
  rutGrad.addColorStop(0.16, 'rgba(12,13,16,0.32)')
  rutGrad.addColorStop(0.33, 'rgba(62,65,72,0.12)')
  rutGrad.addColorStop(0.50, 'rgba(12,13,16,0.34)')
  rutGrad.addColorStop(0.67, 'rgba(62,65,72,0.12)')
  rutGrad.addColorStop(0.84, 'rgba(12,13,16,0.32)')
  rutGrad.addColorStop(1.0, 'rgba(20,20,24,0.44)')
  ctx.fillStyle = rutGrad
  ctx.fillRect(0, 0, size, size)

  // Fine basalt & quartz aggregate grain
  for (let i = 0; i < 34000; i++) {
    const t = rnd()
    ctx.fillStyle =
      t < 0.34
        ? 'rgba(218,216,210,0.09)'
        : t < 0.72
          ? 'rgba(10,11,15,0.20)'
          : 'rgba(98,94,90,0.09)'
    const x = rnd() * size
    const y = rnd() * size
    ctx.fillRect(x, y, 1.2 + rnd() * 2.2, 1.5 + rnd() * 4.6)
  }

  // Subtle longitudinal tarmac seams & weathered micro-cracks
  for (let i = 0; i < 380; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(8,9,12,0.22)' : 'rgba(185,182,176,0.05)'
    ctx.lineWidth = 0.8 + rnd() * 1.5
    let x = rnd() * size
    let y = rnd() * size
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let k = 0; k < 4; k++) {
      x += (rnd() - 0.5) * 5
      y += 14 + rnd() * 26
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // Solid white urban gutter lines along both curbs
  ctx.fillStyle = 'rgba(240, 240, 236, 0.86)'
  ctx.fillRect(22, 0, 14, size)
  ctx.fillRect(size - 36, 0, 14, size)

  // Crisp Indonesian white dashed 3-lane markings (at 1/3 and 2/3 width)
  ctx.fillStyle = 'rgba(242, 244, 248, 0.84)'
  for (const lx of [Math.round(size * 0.34), Math.round(size * 0.66)]) {
    for (let y = 24; y < size; y += 256) {
      ctx.fillRect(lx - 7, y, 14, 128)
    }
  }
  // Subtle tire scuff weathering across painted lines
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = 'rgba(34,36,42,0.42)'
    ctx.fillRect(rnd() * size, rnd() * size, 3 + rnd() * 7, 4 + rnd() * 14)
  }

  // Roughness & Bump maps (512x512): glossy tire paths + subtle damp urban patches
  const rSize = 512
  const [rcv, rctx] = makeCanvas(rSize, rSize)
  const [bcv, bctx] = makeCanvas(rSize, rSize)
  rctx.fillStyle = '#c2c2c2'
  rctx.fillRect(0, 0, rSize, rSize)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, rSize, rSize)

  const rg = rctx.createLinearGradient(0, 0, rSize, 0)
  rg.addColorStop(0.0, 'rgba(230,230,230,0.55)')
  rg.addColorStop(0.18, 'rgba(84,84,84,0.6)')
  rg.addColorStop(0.50, 'rgba(84,84,84,0.6)')
  rg.addColorStop(0.82, 'rgba(84,84,84,0.6)')
  rg.addColorStop(1.0, 'rgba(230,230,230,0.55)')
  rctx.fillStyle = rg
  rctx.fillRect(0, 0, rSize, rSize)

  for (let i = 0; i < 40; i++) {
    const px = [0.18, 0.5, 0.82][i % 3] * rSize + (rnd() - 0.5) * 48
    const py = rnd() * rSize
    const rw = 10 + rnd() * 20
    const rh = 38 + rnd() * 82
    const pg = rctx.createRadialGradient(px, py, 2, px, py, rh * 0.5)
    pg.addColorStop(0, 'rgba(46,46,46,0.62)')
    pg.addColorStop(1, 'rgba(160,160,160,0)')
    rctx.fillStyle = pg
    rctx.fillRect(px - rw, py - rh * 0.5, rw * 2, rh)
  }

  for (let i = 0; i < 12000; i++) {
    const v = 90 + Math.floor(rnd() * 80)
    bctx.fillStyle = `rgb(${v},${v},${v})`
    bctx.fillRect(rnd() * rSize, rnd() * rSize, 2, 2)
  }

  return {
    map: toTex(cv, { srgb: true, anisotropy: 8 }),
    roughnessMap: toTex(rcv, { srgb: false, anisotropy: 4 }),
    bumpMap: toTex(bcv, { srgb: false, anisotropy: 4 }),
  }
}

// Iconic Jakarta Black-and-White Striped Kanstin Curb
export function createCurbPBR() {
  const rnd = makeRnd(314)
  const [cv, ctx] = makeCanvas(256, 512)
  const colA = '#1c1e22'
  const colB = '#eae6dc'

  for (let k = 0; k < 2; k++) {
    ctx.fillStyle = k === 0 ? colA : colB
    ctx.fillRect(0, k * 256, 256, 256)
    ctx.fillStyle = 'rgba(12,12,16,0.42)'
    ctx.fillRect(0, k * 256, 256, 6)
    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    ctx.fillRect(0, k * 256 + 6, 256, 4)
  }
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(18,18,22,0.14)' : 'rgba(255,252,246,0.08)'
    ctx.fillRect(rnd() * 256, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 4)
  }
  for (let i = 0; i < 16; i++) {
    ctx.strokeStyle = 'rgba(20,20,24,0.32)'
    ctx.lineWidth = 4 + rnd() * 8
    ctx.beginPath()
    ctx.moveTo(rnd() * 80, rnd() * 512)
    ctx.lineTo(140 + rnd() * 110, rnd() * 512)
    ctx.stroke()
  }
  return toTex(cv, { srgb: true, repeat: true, anisotropy: 4 })
}

// Realistic Jakarta Concrete Trotoar (Pedestrian Sidewalk Tiles + Guiding Tactile Strip)
export function createSidewalkPBR(tour) {
  const rnd = makeRnd(tour ? 812 : 512)
  const size = 512
  const [cv, ctx] = makeCanvas(size, size)
  const [bcv, bctx] = makeCanvas(size, size)

  ctx.fillStyle = tour ? '#9c968b' : '#a8a6a0'
  ctx.fillRect(0, 0, size, size)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, size, size)

  // Paving stone grid
  const step = 64
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const shade = Math.floor((rnd() - 0.5) * 18)
      const base = tour ? 152 : 164
      ctx.fillStyle = `rgb(${base + shade},${base - 4 + shade},${base - 9 + shade})`
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4)
      ctx.strokeStyle = 'rgba(42,40,38,0.36)'
      ctx.lineWidth = 2
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2)
      bctx.strokeStyle = '#404040'
      bctx.lineWidth = 2
      bctx.strokeRect(x + 1, y + 1, step - 2, step - 2)
    }
  }

  // Signature Jakarta yellow tactile guiding block strip along trotoar center
  ctx.fillStyle = 'rgba(214, 172, 42, 0.72)'
  ctx.fillRect(size * 0.44, 0, 28, size)
  for (let y = 0; y < size; y += 32) {
    ctx.fillStyle = 'rgba(130, 98, 16, 0.35)'
    ctx.fillRect(size * 0.44, y, 28, 3)
  }

  // Subtle urban concrete grit & stains
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(30,28,26,0.09)' : 'rgba(255,252,245,0.07)'
    ctx.fillRect(rnd() * size, rnd() * size, 2, 2)
  }

  return {
    map: toTex(cv, { srgb: true, repeat: true, anisotropy: 4 }),
    bumpMap: toTex(bcv, { srgb: false, repeat: true, anisotropy: 2 }),
  }
}

// Indonesian Green Overhead Highway Direction Sign (Rambu Hijau Jakarta)
export function createGantrySignTex(tour, variant = 0) {
  const [cv, ctx] = makeCanvas(1024, 256)
  // Signature Indonesian highway emerald green
  ctx.fillStyle = '#0d6b3f'
  ctx.fillRect(0, 0, 1024, 256)

  // Crisp white rounded border
  ctx.strokeStyle = '#f4f7f5'
  ctx.lineWidth = 10
  ctx.strokeRect(14, 14, 996, 228)

  // Center vertical divider
  ctx.fillStyle = '#f4f7f5'
  ctx.fillRect(508, 14, 8, 228)

  const panels = tour
    ? [
        [
          { arrow: 'left', l1: 'Monas', l2: 'St. Gambir' },
          { arrow: 'up', l1: 'Merdeka Selatan', l2: 'Jl. Sabang' },
        ],
        [
          { arrow: 'left', l1: 'Masjid Istiqlal', l2: 'Pasar Baru' },
          { arrow: 'up', l1: 'Medan Merdeka', l2: 'Harmoni' },
        ],
      ][variant % 2]
    : [
        [
          { arrow: 'left', l1: 'Bundaran HI', l2: 'Jl. M.H. Thamrin' },
          { arrow: 'up', l1: 'Sudirman', l2: 'Semanggi' },
        ],
        [
          { arrow: 'left', l1: 'Tanah Abang', l2: 'Kebon Sirih' },
          { arrow: 'up', l1: 'Dukuh Atas', l2: 'St. MRT Thamrin' },
        ],
      ][variant % 2]

  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'middle'

  // Left panel
  const left = panels[0]
  ctx.save()
  ctx.fillStyle = '#ffffff'
  // Turn-left arrow icon
  ctx.beginPath()
  ctx.moveTo(92, 170)
  ctx.lineTo(114, 170)
  ctx.lineTo(114, 102)
  ctx.lineTo(74, 102)
  ctx.lineTo(74, 122)
  ctx.lineTo(38, 90)
  ctx.lineTo(74, 58)
  ctx.lineTo(74, 78)
  ctx.lineTo(126, 78)
  ctx.lineTo(126, 170)
  ctx.closePath()
  ctx.fill()
  ctx.font = '800 40px "Plus Jakarta Sans", Nunito, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(left.l1, 148, 102)
  ctx.font = '700 34px "Plus Jakarta Sans", Nunito, sans-serif'
  ctx.fillStyle = '#e4f5ec'
  ctx.fillText(left.l2, 148, 158)
  ctx.restore()

  // Right panel
  const right = panels[1]
  ctx.save()
  ctx.fillStyle = '#ffffff'
  // Straight-up arrow icon
  ctx.beginPath()
  ctx.moveTo(576, 52)
  ctx.lineTo(616, 104)
  ctx.lineTo(590, 104)
  ctx.lineTo(590, 186)
  ctx.lineTo(562, 186)
  ctx.lineTo(562, 104)
  ctx.lineTo(536, 104)
  ctx.closePath()
  ctx.fill()
  ctx.font = '800 40px "Plus Jakarta Sans", Nunito, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(right.l1, 636, 102)
  ctx.font = '700 34px "Plus Jakarta Sans", Nunito, sans-serif'
  ctx.fillStyle = '#e4f5ec'
  ctx.fillText(right.l2, 636, 158)
  ctx.restore()

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function createGuardrailPBR() {
  const rnd = makeRnd(619)
  const [cv, ctx] = makeCanvas(256, 256)
  // Concrete Jakarta flyover parapet wall
  ctx.fillStyle = '#8b8d91'
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = '#686b70'
  ctx.fillRect(0, 0, 256, 28)
  ctx.fillStyle = '#a2a5aa'
  ctx.fillRect(0, 28, 256, 14)
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(28,30,34,0.12)' : 'rgba(255,255,255,0.08)'
    ctx.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 6, 2 + rnd() * 4)
  }
  return toTex(cv, { srgb: true, repeat: true, anisotropy: 4 })
}

export function createLampGlowTex() {
  const [cv, ctx] = makeCanvas(64, 64)
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31)
  g.addColorStop(0, 'rgba(255, 244, 198, 1.0)')
  g.addColorStop(0.35, 'rgba(255, 194, 92, 0.55)')
  g.addColorStop(1, 'rgba(255, 150, 40, 0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function createPlateTexture(text = 'B 2005 GNW') {
  const [cv, ctx] = makeCanvas(256, 96)
  ctx.fillStyle = '#181a1f'
  ctx.fillRect(0, 0, 256, 96)
  ctx.strokeStyle = '#e8ecf2'
  ctx.lineWidth = 6
  ctx.strokeRect(6, 6, 244, 84)
  ctx.fillStyle = '#f5f7fa'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '900 38px sans-serif'
  ctx.fillText(text, 128, 42)
  ctx.font = '700 16px sans-serif'
  ctx.fillStyle = '#cbd2dc'
  ctx.fillText('08 · 26', 128, 74)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
