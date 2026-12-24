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

// Realistic 4-lane dark damp Jakarta urban asphalt (TB Simatupang twilight style)
export function createRoadPBR(tour) {
  const rnd = makeRnd(tour ? 701 : 420)
  const size = 1024
  const [cv, ctx] = makeCanvas(size, size)

  // Deep moody Jakarta wet-dusk asphalt
  ctx.fillStyle = '#25272d'
  ctx.fillRect(0, 0, size, size)

  // 4-lane worn tire tracks
  const rutGrad = ctx.createLinearGradient(0, 0, size, 0)
  rutGrad.addColorStop(0.0, 'rgba(14,15,18,0.46)')
  rutGrad.addColorStop(0.13, 'rgba(10,11,14,0.34)')
  rutGrad.addColorStop(0.25, 'rgba(54,57,64,0.12)')
  rutGrad.addColorStop(0.38, 'rgba(10,11,14,0.34)')
  rutGrad.addColorStop(0.50, 'rgba(54,57,64,0.12)')
  rutGrad.addColorStop(0.63, 'rgba(10,11,14,0.34)')
  rutGrad.addColorStop(0.75, 'rgba(54,57,64,0.12)')
  rutGrad.addColorStop(0.88, 'rgba(10,11,14,0.34)')
  rutGrad.addColorStop(1.0, 'rgba(14,15,18,0.46)')
  ctx.fillStyle = rutGrad
  ctx.fillRect(0, 0, size, size)

  // Fine asphalt mineral grain
  for (let i = 0; i < 32000; i++) {
    const t = rnd()
    ctx.fillStyle =
      t < 0.34
        ? 'rgba(210,210,206,0.08)'
        : t < 0.72
          ? 'rgba(8,9,12,0.22)'
          : 'rgba(92,90,88,0.08)'
    ctx.fillRect(rnd() * size, rnd() * size, 1.2 + rnd() * 2.2, 1.5 + rnd() * 4.5)
  }

  // Solid white outer gutter lines
  ctx.fillStyle = 'rgba(236, 238, 240, 0.85)'
  ctx.fillRect(18, 0, 12, size)
  ctx.fillRect(size - 30, 0, 12, size)

  // Crisp Indonesian white dashed lane markings (3 dividers = 4 lanes!)
  ctx.fillStyle = 'rgba(238, 242, 246, 0.84)'
  for (const frac of [0.25, 0.5, 0.75]) {
    const lx = Math.round(size * frac)
    for (let y = 24; y < size; y += 256) {
      ctx.fillRect(lx - 6, y, 12, 124)
    }
  }
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = 'rgba(28,30,36,0.44)'
    ctx.fillRect(rnd() * size, rnd() * size, 3 + rnd() * 7, 4 + rnd() * 14)
  }

  // Roughness & Bump maps (glossy damp tire paths for red taillight reflections!)
  const rSize = 512
  const [rcv, rctx] = makeCanvas(rSize, rSize)
  const [bcv, bctx] = makeCanvas(rSize, rSize)
  rctx.fillStyle = '#a8a8a8'
  rctx.fillRect(0, 0, rSize, rSize)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, rSize, rSize)

  for (let i = 0; i < 48; i++) {
    const px = [0.13, 0.38, 0.63, 0.88][i % 4] * rSize + (rnd() - 0.5) * 40
    const py = rnd() * rSize
    const rw = 12 + rnd() * 22
    const rh = 42 + rnd() * 88
    const pg = rctx.createRadialGradient(px, py, 2, px, py, rh * 0.5)
    pg.addColorStop(0, 'rgba(36,36,36,0.72)')
    pg.addColorStop(1, 'rgba(150,150,150,0)')
    rctx.fillStyle = pg
    rctx.fillRect(px - rw, py - rh * 0.5, rw * 2, rh)
  }
  for (let i = 0; i < 10000; i++) {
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
  for (let k = 0; k < 2; k++) {
    ctx.fillStyle = k === 0 ? '#181a1e' : '#e6e3db'
    ctx.fillRect(0, k * 256, 256, 256)
    ctx.fillStyle = 'rgba(10,10,14,0.45)'
    ctx.fillRect(0, k * 256, 256, 6)
  }
  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(16,16,20,0.16)' : 'rgba(255,252,246,0.08)'
    ctx.fillRect(rnd() * 256, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 4)
  }
  return toTex(cv, { srgb: true, repeat: true, anisotropy: 4 })
}

// Realistic Jakarta Konblok (Concrete Paving Block) Trotoar Sidewalk
export function createSidewalkPBR() {
  const rnd = makeRnd(512)
  const size = 512
  const [cv, ctx] = makeCanvas(size, size)
  const [bcv, bctx] = makeCanvas(size, size)

  ctx.fillStyle = '#8b8a87'
  ctx.fillRect(0, 0, size, size)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, size, size)

  // Interlocking brick-style konblok pattern (matches TB Simatupang screenshot!)
  const bw = 32, bh = 16
  for (let row = 0; row < size / bh; row++) {
    const offset = (row % 2) * (bw / 2)
    for (let col = -1; col < size / bw + 1; col++) {
      const x = col * bw + offset
      const y = row * bh
      const shade = Math.floor((rnd() - 0.5) * 20)
      ctx.fillStyle = `rgb(${136 + shade},${134 + shade},${130 + shade})`
      ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2)
      bctx.strokeStyle = '#484848'
      bctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1)
    }
  }
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(24,24,22,0.10)' : 'rgba(255,252,245,0.06)'
    ctx.fillRect(rnd() * size, rnd() * size, 2, 2)
  }
  return {
    map: toTex(cv, { srgb: true, repeat: true, anisotropy: 4 }),
    bumpMap: toTex(bcv, { srgb: false, repeat: true, anisotropy: 2 }),
  }
}

// Weathered Concrete JORR Toll Viaduct Texture
export function createViaductConcreteTex() {
  const rnd = makeRnd(619)
  const [cv, ctx] = makeCanvas(512, 256)
  ctx.fillStyle = '#7c7974'
  ctx.fillRect(0, 0, 512, 256)
  // Upper parapet lip shadow & expansion joints
  ctx.fillStyle = '#5a5854'
  ctx.fillRect(0, 0, 512, 20)
  ctx.fillStyle = '#928e88'
  ctx.fillRect(0, 20, 512, 16)
  ctx.fillStyle = 'rgba(28,26,24,0.35)'
  ctx.fillRect(0, 124, 512, 10)
  for (const x of [0, 170, 340]) {
    ctx.fillStyle = 'rgba(20,18,16,0.38)'
    ctx.fillRect(x, 0, 4, 256)
  }
  // Tropical concrete rain streaks
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = 'rgba(32,30,26,0.14)'
    ctx.fillRect(rnd() * 512, 20, 4 + rnd() * 14, 60 + rnd() * 180)
  }
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(22,22,20,0.10)' : 'rgba(240,238,230,0.06)'
    ctx.fillRect(rnd() * 512, rnd() * 256, 2 + rnd() * 4, 2 + rnd() * 4)
  }
  return toTex(cv, { srgb: true, repeat: true, anisotropy: 4 })
}

// Dark-Green Steel Roadside Fence (Pagar Besi Hijau di bawah jalan layang JORR)
export function createGreenFenceTex() {
  const [cv, ctx] = makeCanvas(256, 128)
  ctx.clearRect(0, 0, 256, 128)
  ctx.fillStyle = '#1d4d35'
  // Top & bottom horizontal rails
  ctx.fillRect(0, 8, 256, 8)
  ctx.fillRect(0, 108, 256, 10)
  // Thick end posts
  ctx.fillRect(0, 0, 12, 128)
  ctx.fillRect(244, 0, 12, 128)
  // Vertical iron pickets
  for (let x = 22; x < 240; x += 22) {
    ctx.fillStyle = '#235c40'
    ctx.fillRect(x, 8, 5, 110)
    ctx.fillStyle = '#317854'
    ctx.fillRect(x, 8, 2, 110)
  }
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = T.RepeatWrapping
  tex.wrapT = T.ClampToEdgeWrapping
  return tex
}

// Authentic 3D Jakarta Ruko / Bengkel Servis / Warteg / Toko ATK Storefront Texture
export function createRukoStorefrontTex(variant = 0) {
  const rnd = makeRnd(900 + variant * 53)
  const [cv, ctx] = makeCanvas(512, 512)

  const themes = [
    { wall: '#c7c5c0', fascia: '#b91c1c', sign: 'SERVIS', sub: 'BENGKEL & SPARE PART', open: false },
    { wall: '#6e6c66', fascia: '#15803d', sign: 'WARTEG BAHARI', sub: 'NASI RAME · BUKA 24 JAM', open: true },
    { wall: '#b8b2a6', fascia: '#1d4ed8', sign: 'TOKO ATK & PRINT', sub: 'FOTOKOPI · JILID · ALAT TULIS', open: true },
    { wall: '#78746d', fascia: '#c2410c', sign: 'WARUNG KOPI', sub: 'KOPI TUBRUK · GORENGAN', open: true },
    { wall: '#c2c5ca', fascia: '#0f766e', sign: 'APOTEK 24 JAM', sub: 'OBAT RESEP & KESEHATAN', open: true },
  ]
  const th = themes[variant % themes.length]

  // Weathered Jakarta concrete upper wall
  ctx.fillStyle = th.wall
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(20,20,18,0.09)' : 'rgba(255,252,245,0.06)'
    ctx.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 6, 2 + rnd() * 6)
  }
  // Tropical concrete rain streaks & grime
  for (let i = 0; i < 55; i++) {
    ctx.fillStyle = 'rgba(28,26,24,0.14)'
    ctx.fillRect(rnd() * 512, 0, 5 + rnd() * 18, 50 + rnd() * 180)
  }

  // Upper floor dark reflective windows + AC outdoor units
  for (const wx of [48, 204, 360]) {
    ctx.fillStyle = '#232830'
    ctx.fillRect(wx, 54, 104, 96)
    ctx.fillStyle = rnd() > 0.45 ? '#3b4a5e' : '#f2cf88'
    ctx.fillRect(wx + 6, 60, 92, 84)
    ctx.fillStyle = '#232830'
    ctx.fillRect(wx + 50, 60, 4, 84)
    ctx.fillRect(wx + 6, 100, 92, 4)
    // AC outdoor unit box
    ctx.fillStyle = '#d4d4d0'
    ctx.fillRect(wx + 12, 162, 46, 30)
    ctx.fillStyle = '#33363b'
    ctx.beginPath()
    ctx.arc(wx + 28, 177, 10, 0, Math.PI * 2)
    ctx.fill()
  }

  // Bold colorful Indonesian Fascia Signboard band
  ctx.fillStyle = th.fascia
  ctx.fillRect(0, 226, 512, 74)
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.fillRect(0, 300, 512, 12)
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '900 44px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(th.sign, 256, 254)
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.fillText(th.sub, 256, 286)

  // Ground floor: Corrugated steel rolling door OR warm lit open Indonesian shop
  ctx.fillStyle = '#34363a'
  ctx.fillRect(28, 316, 456, 196)
  if (!th.open) {
    // Gray corrugated rolling door (like SERVIS in TB Simatupang!)
    ctx.fillStyle = '#aeb3ba'
    ctx.fillRect(42, 328, 428, 184)
    for (let y = 336; y < 512; y += 11) {
      ctx.fillStyle = 'rgba(28,32,38,0.34)'
      ctx.fillRect(42, y, 428, 3)
    }
  } else {
    // Warm lit shopfront interior + glass display + half rolling door
    const sg = ctx.createLinearGradient(0, 328, 0, 512)
    sg.addColorStop(0, '#ffdfa0')
    sg.addColorStop(0.65, '#c78c48')
    sg.addColorStop(1, '#4a321e')
    ctx.fillStyle = sg
    ctx.fillRect(44, 330, 250, 182)
    // Display shelves / bottles
    ctx.fillStyle = 'rgba(60,36,20,0.55)'
    ctx.fillRect(54, 385, 230, 10)
    ctx.fillRect(54, 435, 230, 10)
    // Right half corrugated shutter
    ctx.fillStyle = '#9aa0a8'
    ctx.fillRect(304, 330, 166, 182)
    for (let y = 338; y < 512; y += 11) {
      ctx.fillStyle = 'rgba(28,32,38,0.32)'
      ctx.fillRect(304, y, 166, 3)
    }
  }

  return toTex(cv, { srgb: true, repeat: false, anisotropy: 4 })
}

// Indonesian Green Overhead Highway Direction Sign (Rambu Hijau)
export function createGantrySignTex(tour, variant = 0) {
  const [cv, ctx] = makeCanvas(1024, 280)
  ctx.fillStyle = '#0d6b3f'
  ctx.fillRect(0, 0, 1024, 280)
  ctx.strokeStyle = '#f4f7f5'
  ctx.lineWidth = 10
  ctx.strokeRect(14, 14, 996, 252)
  ctx.fillStyle = '#f4f7f5'
  ctx.fillRect(470, 14, 8, 252)

  const panels = tour
    ? [
        [
          { l1: 'Monas', l2: 'St. Gambir' },
          { l1: 'Merdeka Selatan', l2: 'Jl. Sabang · Thamrin' },
        ],
        [
          { l1: 'Masjid Istiqlal', l2: 'Pasar Baru' },
          { l1: 'Medan Merdeka', l2: 'Harmoni · Kota' },
        ],
      ][variant % 2]
    : [
        [
          { l1: 'Bundaran HI', l2: 'Jl. M.H. Thamrin' },
          { l1: 'Sudirman', l2: 'Semanggi · Senayan' },
        ],
        [
          { l1: 'Pondok Indah', l2: 'Lebak Bulus' },
          { l1: 'Fatmawati', l2: 'Ps. Minggu · Kp. Rambutan' },
        ],
      ][variant % 2]

  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'middle'

  // Left panel with curved-left arrow
  ctx.beginPath()
  ctx.moveTo(82, 186)
  ctx.lineTo(106, 186)
  ctx.lineTo(106, 108)
  ctx.lineTo(68, 108)
  ctx.lineTo(68, 128)
  ctx.lineTo(32, 94)
  ctx.lineTo(68, 60)
  ctx.lineTo(68, 80)
  ctx.lineTo(122, 80)
  ctx.lineTo(122, 186)
  ctx.closePath()
  ctx.fill()
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(panels[0].l1, 142, 114)
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif'
  ctx.fillStyle = '#e2f5ea'
  ctx.fillText(panels[0].l2, 142, 172)

  // Right panel with straight-up arrow
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.moveTo(542, 54)
  ctx.lineTo(582, 108)
  ctx.lineTo(556, 108)
  ctx.lineTo(556, 206)
  ctx.lineTo(528, 206)
  ctx.lineTo(528, 108)
  ctx.lineTo(502, 108)
  ctx.closePath()
  ctx.fill()
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(panels[1].l1, 602, 114)
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif'
  ctx.fillStyle = '#e2f5ea'
  ctx.fillText(panels[1].l2, 602, 172)

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Authentic Jakarta Roadside Overhead Billboards (Baliho Jakarta)
export function createBillboardTex(variant = 0) {
  const [cv, ctx] = makeCanvas(512, 256)
  const boards = [
    { bg: '#f8fafc', border: '#dc2626', h1: 'DISEWAKAN', h1c: '#dc2626', h2: 'YANG PUNYA LAGI', h3: 'KEJEBAK MACET' },
    { bg: '#b91c1c', border: '#fef08a', h1: 'LAMPU MERAHNYA LAMA', h1c: '#fef08a', h2: 'MENDING NGEGAS', h3: 'GAME NOSTALGIA WORLD' },
    { bg: '#1e293b', border: '#38bdf8', h1: 'KOPI SORE JAKARTA', h1c: '#38bdf8', h2: 'ES KOPI SUSU GULA AREN', h3: 'BELOK KIRI 200M' },
  ][variant % 3]

  ctx.fillStyle = boards.bg
  ctx.fillRect(0, 0, 512, 256)
  ctx.strokeStyle = boards.border
  ctx.lineWidth = 14
  ctx.strokeRect(7, 7, 498, 242)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = boards.h1c
  ctx.font = '900 44px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(boards.h1, 256, 84)
  ctx.fillStyle = boards.bg === '#f8fafc' ? '#1e293b' : '#ffffff'
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(boards.h2, 256, 152)
  ctx.font = '900 30px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(boards.h3, 256, 200)

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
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
