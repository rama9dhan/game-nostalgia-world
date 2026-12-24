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

export function createRoadPBR(tour) {
  const rnd = makeRnd(tour ? 701 : 420)
  const size = 1024
  const [cv, ctx] = makeCanvas(size, size)

  // Deep weathered asphalt base
  ctx.fillStyle = tour ? '#302e36' : '#383b42'
  ctx.fillRect(0, 0, size, size)

  // Realistic tire-wear ruts & crowned center lane shading (Fuji Drift road depth)
  const rutGrad = ctx.createLinearGradient(0, 0, size, 0)
  rutGrad.addColorStop(0.0, 'rgba(34,28,22,0.38)')
  rutGrad.addColorStop(0.09, 'rgba(22,22,26,0.16)')
  rutGrad.addColorStop(0.27, 'rgba(10,12,16,0.34)')
  rutGrad.addColorStop(0.44, 'rgba(72,76,84,0.12)')
  rutGrad.addColorStop(0.56, 'rgba(72,76,84,0.12)')
  rutGrad.addColorStop(0.73, 'rgba(10,12,16,0.34)')
  rutGrad.addColorStop(0.91, 'rgba(22,22,26,0.16)')
  rutGrad.addColorStop(1.0, 'rgba(34,28,22,0.38)')
  ctx.fillStyle = rutGrad
  ctx.fillRect(0, 0, size, size)

  // Fine mineral asphalt aggregate grain (light quartz + dark basalt speckles)
  for (let i = 0; i < 36000; i++) {
    const t = rnd()
    ctx.fillStyle =
      t < 0.35
        ? 'rgba(225,222,214,0.10)'
        : t < 0.72
          ? 'rgba(14,15,19,0.18)'
          : 'rgba(110,104,96,0.09)'
    const x = rnd() * size
    const y = rnd() * size
    const w = 1.2 + rnd() * 2.4
    const h = 1.5 + rnd() * 5.0
    ctx.fillRect(x, y, w, h)
  }

  // Subtle longitudinal tarmac streaks & weathered micro-cracks
  for (let i = 0; i < 420; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(10,10,14,0.20)' : 'rgba(195,190,180,0.055)'
    ctx.lineWidth = 0.8 + rnd() * 1.6
    let x = rnd() * size
    let y = rnd() * size
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let k = 0; k < 4; k++) {
      x += (rnd() - 0.5) * 6
      y += 14 + rnd() * 28
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // Dust / gravel edge feathering along road borders
  for (const edge of [0, 1]) {
    const gx = edge ? size : 0
    const g = ctx.createLinearGradient(gx, 0, edge ? size - 70 : 70, 0)
    g.addColorStop(0, 'rgba(138,116,88,0.42)')
    g.addColorStop(0.5, 'rgba(118,100,78,0.14)')
    g.addColorStop(1, 'rgba(118,100,78,0)')
    ctx.fillStyle = g
    ctx.fillRect(edge ? size - 70 : 0, 0, 70, size)
  }

  // Weathered painted white side lines
  ctx.fillStyle = 'rgba(242, 239, 228, 0.82)'
  ctx.fillRect(28, 0, 16, size)
  ctx.fillRect(size - 44, 0, 16, size)
  // Scuff breaks over the painted lines for realism
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = 'rgba(42,44,50,0.45)'
    ctx.fillRect(26 + rnd() * 20, rnd() * size, 3 + rnd() * 6, 4 + rnd() * 14)
    ctx.fillRect(size - 46 + rnd() * 20, rnd() * size, 3 + rnd() * 6, 4 + rnd() * 14)
  }

  // Center road markings (Jakarta amber dashes for Bajaj, subtle racing centerline for 4WD)
  if (tour) {
    ctx.fillStyle = 'rgba(248, 202, 86, 0.78)'
    for (let y = 32; y < size; y += 256) {
      ctx.fillRect(size * 0.5 - 8, y, 16, 130)
    }
  }

  // Roughness & Bump maps (512x512): glossy tire ruts + subtle damp patches like Fuji Drift!
  const rSize = 512
  const [rcv, rctx] = makeCanvas(rSize, rSize)
  const [bcv, bctx] = makeCanvas(rSize, rSize)
  rctx.fillStyle = '#c4c4c4'
  rctx.fillRect(0, 0, rSize, rSize)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, rSize, rSize)

  const rg = rctx.createLinearGradient(0, 0, rSize, 0)
  rg.addColorStop(0.0, 'rgba(235,235,235,0.6)')
  rg.addColorStop(0.28, 'rgba(82,82,82,0.65)')
  rg.addColorStop(0.5, 'rgba(185,185,185,0.35)')
  rg.addColorStop(0.72, 'rgba(82,82,82,0.65)')
  rg.addColorStop(1.0, 'rgba(235,235,235,0.6)')
  rctx.fillStyle = rg
  rctx.fillRect(0, 0, rSize, rSize)

  // Damp glossy puddle streaks along tire tracks (signature Fuji Drift road reflection!)
  for (let i = 0; i < 45; i++) {
    const px = (i % 2 ? 0.28 : 0.72) * rSize + (rnd() - 0.5) * 65
    const py = rnd() * rSize
    const rw = 10 + rnd() * 24
    const rh = 40 + rnd() * 90
    const pg = rctx.createRadialGradient(px, py, 2, px, py, rh * 0.5)
    pg.addColorStop(0, 'rgba(42,42,42,0.68)')
    pg.addColorStop(1, 'rgba(160,160,160,0)')
    rctx.fillStyle = pg
    rctx.fillRect(px - rw, py - rh * 0.5, rw * 2, rh)
  }

  for (let i = 0; i < 14000; i++) {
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

export function createGrassPBR(tour) {
  const rnd = makeRnd(tour ? 802 : 502)
  const size = 512
  const [cv, ctx] = makeCanvas(size, size)
  const [bcv, bctx] = makeCanvas(size, size)

  ctx.fillStyle = tour ? '#3b5431' : '#3a612c'
  ctx.fillRect(0, 0, size, size)
  bctx.fillStyle = '#787878'
  bctx.fillRect(0, 0, size, size)

  // Organic dappled soil & moss patches
  for (let i = 0; i < 90; i++) {
    const x = rnd() * size,
      y = rnd() * size,
      r = 18 + rnd() * 55
    const g = ctx.createRadialGradient(x, y, 2, x, y, r)
    g.addColorStop(0, i % 3 === 0 ? 'rgba(32,52,22,0.34)' : i % 3 === 1 ? 'rgba(98,136,54,0.28)' : 'rgba(92,76,46,0.22)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Thousands of fine multi-tone grass blades
  const shades = tour
    ? ['#283e20', '#3d5c2c', '#537538', '#6e8c45', '#879c52']
    : ['#24441c', '#356127', '#4b8233', '#6ca142', '#8fbe52']
  for (let i = 0; i < 16000; i++) {
    const x = rnd() * size
    const y = rnd() * size
    const len = 5 + rnd() * 11
    const ang = -Math.PI * 0.5 + (rnd() - 0.5) * 1.2
    ctx.strokeStyle = shades[Math.floor(rnd() * shades.length)]
    ctx.lineWidth = 0.8 + rnd() * 1.2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len)
    ctx.stroke()
    if (i % 3 === 0) {
      const bv = 100 + Math.floor(rnd() * 95)
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`
      bctx.fillRect(x, y, 2, 4)
    }
  }
  // Tiny scattered meadow wildflower flecks
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,248,220,0.65)' : 'rgba(250,218,95,0.55)'
    ctx.beginPath()
    ctx.arc(rnd() * size, rnd() * size, 1.2 + rnd() * 1.4, 0, Math.PI * 2)
    ctx.fill()
  }

  return {
    map: toTex(cv, { srgb: true, repeat: true, anisotropy: 4 }),
    bumpMap: toTex(bcv, { srgb: false, repeat: true, anisotropy: 2 }),
  }
}

export function createGravelPBR() {
  const rnd = makeRnd(913)
  const size = 512
  const [cv, ctx] = makeCanvas(size, size)
  const [bcv, bctx] = makeCanvas(size, size)

  ctx.fillStyle = '#7c6a54'
  ctx.fillRect(0, 0, size, size)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, size, size)

  // Earthy dirt mottling
  for (let i = 0; i < 80; i++) {
    const x = rnd() * size,
      y = rnd() * size,
      r = 22 + rnd() * 56
    const g = ctx.createRadialGradient(x, y, 2, x, y, r)
    g.addColorStop(0, i % 2 ? 'rgba(72,56,42,0.32)' : 'rgba(154,132,104,0.28)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Pebbles & sandy gravel grit
  const pebbles = ['#4d4034', '#635343', '#8c7a64', '#a8967d', '#c2b39c', '#3d3630']
  for (let i = 0; i < 18000; i++) {
    const x = rnd() * size,
      y = rnd() * size,
      r = 0.8 + rnd() * 2.4
    ctx.fillStyle = pebbles[Math.floor(rnd() * pebbles.length)]
    ctx.fillRect(x, y, r, r * (0.7 + rnd() * 0.6))
    if (i % 2 === 0) {
      const bv = 70 + Math.floor(rnd() * 120)
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`
      bctx.fillRect(x, y, r, r)
    }
  }

  return {
    map: toTex(cv, { srgb: true, repeat: true, anisotropy: 4 }),
    bumpMap: toTex(bcv, { srgb: false, repeat: true, anisotropy: 2 }),
  }
}

export function createCurbPBR(tour) {
  const rnd = makeRnd(314)
  const [cv, ctx] = makeCanvas(256, 512)
  const colA = tour ? '#e3a52b' : '#c93235'
  const colB = '#e8e2d5'

  for (let k = 0; k < 2; k++) {
    ctx.fillStyle = k === 0 ? colA : colB
    ctx.fillRect(0, k * 256, 256, 256)
    // Concrete bevel shadow & block mortar seam
    ctx.fillStyle = 'rgba(20,20,24,0.36)'
    ctx.fillRect(0, k * 256, 256, 5)
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.fillRect(0, k * 256 + 5, 256, 4)
  }
  // Concrete grain & dark rubber tire scuff marks
  for (let i = 0; i < 4800; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(20,18,22,0.14)' : 'rgba(255,252,245,0.08)'
    ctx.fillRect(rnd() * 256, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 4)
  }
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = 'rgba(24,22,26,0.28)'
    ctx.lineWidth = 4 + rnd() * 8
    ctx.beginPath()
    ctx.moveTo(rnd() * 80, rnd() * 512)
    ctx.lineTo(140 + rnd() * 110, rnd() * 512)
    ctx.stroke()
  }
  return toTex(cv, { srgb: true, repeat: true, anisotropy: 4 })
}

export function createGuardrailPBR(tour) {
  const rnd = makeRnd(619)
  const [cv, ctx] = makeCanvas(256, 256)
  // Low, seamless, visually pleasing garden border:
  // - Mini 4WD: warm sakura-timber & mossy pale granite garden curbing
  // - Balap Bajaj: warm tropical mossy carved river-stone curbing
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  if (tour) {
    g.addColorStop(0.0, '#b5aa94')
    g.addColorStop(0.18, '#968c78')
    g.addColorStop(0.55, '#787562')
    g.addColorStop(0.82, '#4e6942')
    g.addColorStop(1.0, '#3a5730')
  } else {
    g.addColorStop(0.0, '#dfd4ca')
    g.addColorStop(0.18, '#c7b8ab')
    g.addColorStop(0.58, '#a6978c')
    g.addColorStop(0.84, '#5a784c')
    g.addColorStop(1.0, '#45663b')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)

  // Subtle carved stone block joints (gentle, seamless, non-harsh)
  ctx.fillStyle = 'rgba(42, 36, 30, 0.20)'
  for (const x of [0, 64, 128, 192]) {
    ctx.fillRect(x, 0, 2, 210)
  }
  ctx.fillStyle = 'rgba(255, 250, 242, 0.26)'
  ctx.fillRect(0, 0, 256, 14)

  // Soft natural stone grain & mossy ground blend at the base
  for (let i = 0; i < 950; i++) {
    const x = rnd() * 256
    const y = rnd() * 256
    const isMoss = y > 165 && rnd() < 0.55
    ctx.fillStyle = isMoss
      ? `rgba(${55 + (rnd() * 30) | 0}, ${98 + (rnd() * 35) | 0}, ${42 + (rnd() * 20) | 0}, 0.22)`
      : i % 2 === 0
        ? 'rgba(255,250,244,0.09)'
        : 'rgba(48,40,34,0.09)'
    ctx.fillRect(x, y, 4 + rnd() * 14, 2 + rnd() * 5)
  }
  const map = new T.CanvasTexture(cv)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function createBarkPBR() {
  const rnd = makeRnd(409)
  const [cv, ctx] = makeCanvas(256, 512)
  const [bcv, bctx] = makeCanvas(256, 512)
  ctx.fillStyle = '#473426'
  ctx.fillRect(0, 0, 256, 512)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, 256, 512)

  for (let i = 0; i < 950; i++) {
    const x = rnd() * 256
    const y = rnd() * 512
    const w = 2 + rnd() * 7
    const h = 24 + rnd() * 90
    const dark = rnd() < 0.52
    ctx.fillStyle = dark ? 'rgba(26,18,12,0.45)' : 'rgba(116,92,70,0.32)'
    ctx.fillRect(x, y, w, h)
    bctx.fillStyle = dark ? 'rgba(40,40,40,0.6)' : 'rgba(205,205,205,0.5)'
    bctx.fillRect(x, y, w, h)
  }
  return {
    map: toTex(cv, { srgb: true, repeat: true, anisotropy: 4 }),
    bumpMap: toTex(bcv, { srgb: false, repeat: true, anisotropy: 2 }),
  }
}

// Photorealistic alpha-cutout foliage cluster cards (replaces low-poly icosahedron balls!)
export function createFoliageCardTex(kind) {
  const rnd = makeRnd(kind === 'sakura' ? 111 : kind === 'pine' ? 222 : kind === 'palm' ? 333 : kind === 'grassTuft' ? 444 : 555)
  const size = 512
  const [cv, ctx] = makeCanvas(size, size)
  ctx.clearRect(0, 0, size, size)

  if (kind === 'grassTuft') {
    // Lush roadside grass & fern blades + tiny white daisies & yellow wildflowers
    const greens = ['#1f461a', '#2f6124', '#447e2f', '#5f9b3c', '#7db54b']
    for (let i = 0; i < 110; i++) {
      const bx = 48 + rnd() * 416
      const h = 150 + rnd() * 290
      const lean = (bx - 256) * 0.45 + (rnd() - 0.5) * 140
      ctx.strokeStyle = greens[Math.floor(rnd() * greens.length)]
      ctx.lineWidth = 4 + rnd() * 6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(bx, 505)
      ctx.quadraticCurveTo(bx + lean * 0.45, 505 - h * 0.55, bx + lean, 505 - h)
      ctx.stroke()
    }
    // Wildflowers (white daisies & golden buttercups)
    for (let i = 0; i < 24; i++) {
      const fx = 70 + rnd() * 372
      const fy = 150 + rnd() * 230
      const white = i % 3 !== 0
      const r = 6 + rnd() * 6
      ctx.fillStyle = white ? '#fffdf2' : '#ffd84d'
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + rnd()
        ctx.beginPath()
        ctx.ellipse(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.72, r * 0.42, a, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = white ? '#f2be22' : '#d47e14'
      ctx.beginPath()
      ctx.arc(fx, fy, r * 0.45, 0, Math.PI * 2)
      ctx.fill()
    }
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  if (kind === 'palm') {
    // Realistic tropical coconut palm frond with curved spine & feathery leaflets
    ctx.strokeStyle = '#3d6b2e'
    ctx.lineWidth = 10
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(256, 495)
    ctx.quadraticCurveTo(256, 250, 256, 32)
    ctx.stroke()
    const shades = ['#1e4d23', '#2c682e', '#3e8438', '#569f44']
    for (let i = 0; i < 42; i++) {
      const t = i / 41
      const y = 465 - t * 425
      const span = Math.sin(t * Math.PI) * 215 + 24
      for (const side of [-1, 1]) {
        ctx.strokeStyle = shades[Math.floor(rnd() * shades.length)]
        ctx.lineWidth = 6.5 - t * 2.5
        ctx.beginPath()
        ctx.moveTo(256, y)
        ctx.quadraticCurveTo(256 + side * span * 0.55, y - 14, 256 + side * span, y + 36)
        ctx.stroke()
      }
    }
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  // Organic branching woody twigs inside canopy
  ctx.strokeStyle = kind === 'sakura' ? '#3d2824' : '#35261b'
  ctx.lineCap = 'round'
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rnd() * 0.3
    const len = 95 + rnd() * 115
    ctx.lineWidth = 4 + rnd() * 5
    ctx.beginPath()
    ctx.moveTo(256, 256)
    ctx.quadraticCurveTo(
      256 + Math.cos(a + 0.2) * len * 0.5,
      256 + Math.sin(a + 0.2) * len * 0.5,
      256 + Math.cos(a) * len,
      256 + Math.sin(a) * len,
    )
    ctx.stroke()
  }

  if (kind === 'sakura') {
    // Hundreds of layered 5-petal Fuji Drift cherry/tabebuya blossoms (shadow -> mid -> sunlit highlights)
    const palettes = [
      ['#b56684', '#cc7a99', '#d98ca9'], // deep interior shadow
      ['#eb9fb9', '#f5b8cd', '#f9cadb'], // mid blossom
      ['#fde0ea', '#fff0f5', '#ffffff'], // sunlit top rim
    ]
    for (let layer = 0; layer < 3; layer++) {
      const count = layer === 0 ? 150 : layer === 1 ? 185 : 130
      const pal = palettes[layer]
      for (let i = 0; i < count; i++) {
        const ang = rnd() * Math.PI * 2
        const dist = Math.pow(rnd(), 0.62) * (layer === 2 ? 190 : 210)
        const cx = 256 + Math.cos(ang) * dist
        const cy = 256 + Math.sin(ang) * dist - layer * 18
        const r = (layer === 0 ? 18 : layer === 1 ? 15 : 12) + rnd() * 10
        ctx.fillStyle = pal[Math.floor(rnd() * pal.length)]
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2 + rnd() * 0.5
          ctx.beginPath()
          ctx.ellipse(cx + Math.cos(pa) * r * 0.55, cy + Math.sin(pa) * r * 0.55, r * 0.56, r * 0.36, pa, 0, Math.PI * 2)
          ctx.fill()
        }
        if (layer >= 1 && rnd() < 0.35) {
          ctx.fillStyle = '#e06388'
          ctx.beginPath()
          ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  } else if (kind === 'pine') {
    // Evergreen conifer needle boughs
    const pal = ['#122b1b', '#1c4028', '#295936', '#3c7546', '#569156']
    for (let i = 0; i < 420; i++) {
      const ang = rnd() * Math.PI * 2
      const dist = Math.pow(rnd(), 0.65) * 205
      const cx = 256 + Math.cos(ang) * dist
      const cy = 256 + Math.sin(ang) * dist
      const tier = Math.min(4, Math.floor(((256 - cy + 210) / 420) * 4.5 + rnd()))
      ctx.strokeStyle = pal[Math.max(0, tier)]
      ctx.lineWidth = 3 + rnd() * 3.5
      for (let n = 0; n < 5; n++) {
        const na = ang + (n - 2) * 0.35 + (rnd() - 0.5) * 0.2
        const nl = 18 + rnd() * 22
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(na) * nl, cy + Math.sin(na) * nl)
        ctx.stroke()
      }
    }
  } else {
    // Lush broadleaf sunlit tree canopy
    const layers = [
      ['#1a3817', '#234a1e', '#2c5924'],
      ['#326828', '#417d30', '#51913a'],
      ['#69a844', '#82bd50', '#9fd164'],
    ]
    for (let layer = 0; layer < 3; layer++) {
      const count = layer === 0 ? 160 : layer === 1 ? 190 : 120
      const pal = layers[layer]
      for (let i = 0; i < count; i++) {
        const ang = rnd() * Math.PI * 2
        const dist = Math.pow(rnd(), 0.62) * (layer === 2 ? 185 : 210)
        const cx = 256 + Math.cos(ang) * dist
        const cy = 256 + Math.sin(ang) * dist - layer * 16
        const rx = 14 + rnd() * 16
        const ry = 7 + rnd() * 8
        ctx.fillStyle = pal[Math.floor(rnd() * pal.length)]
        ctx.beginPath()
        ctx.ellipse(cx, cy, rx, ry, ang + (rnd() - 0.5) * 1.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

// Realistic textured Indonesian shophouse / ruko / pit building facade
export function createFacadePBR(variant = 0) {
  const rnd = makeRnd(900 + variant * 37)
  const [cv, ctx] = makeCanvas(512, 512)
  const wallCols = ['#d9c2a3', '#c8a989', '#7f9c8e', '#c97c63', '#d4c8b0', '#8398a6']
  const trimCols = ['#8c3b32', '#1d565e', '#4d3a2c', '#2b3c54', '#7a482c', '#2e4e4a']

  ctx.fillStyle = wallCols[variant % wallCols.length]
  ctx.fillRect(0, 0, 512, 512)

  // Stucco plaster & weathered concrete grain
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,250,240,0.08)' : 'rgba(38,28,20,0.09)'
    ctx.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 6, 2 + rnd() * 6)
  }
  // Subtle rain-streak weathering under roof & ledges
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = 'rgba(35,28,22,0.08)'
    ctx.fillRect(rnd() * 512, 0, 4 + rnd() * 14, 40 + rnd() * 140)
  }

  // Horizontal concrete floor ledges
  ctx.fillStyle = trimCols[variant % trimCols.length]
  ctx.fillRect(0, 0, 512, 26)
  ctx.fillStyle = 'rgba(30,24,20,0.28)'
  ctx.fillRect(0, 26, 512, 10)
  ctx.fillStyle = '#c9bfae'
  ctx.fillRect(0, 250, 512, 16)
  ctx.fillStyle = 'rgba(25,20,16,0.22)'
  ctx.fillRect(0, 266, 512, 8)

  // Upper floor reflective multi-pane windows (some warm glowing interior, some dark reflective sky)
  for (const rowY of [58, 152]) {
    for (const wx of [44, 198, 352]) {
      const lit = rnd() > 0.38
      ctx.fillStyle = '#332b26'
      ctx.fillRect(wx - 6, rowY - 6, 118, 76)
      const wg = ctx.createLinearGradient(wx, rowY, wx, rowY + 64)
      if (lit) {
        wg.addColorStop(0, '#ffe3a3')
        wg.addColorStop(1, '#d99648')
      } else {
        wg.addColorStop(0, '#3a5573')
        wg.addColorStop(1, '#1d2738')
      }
      ctx.fillStyle = wg
      ctx.fillRect(wx, rowY, 106, 64)
      // Window mullions & diagonal glass sheen
      ctx.fillStyle = 'rgba(255,255,255,0.16)'
      ctx.beginPath()
      ctx.moveTo(wx, rowY)
      ctx.lineTo(wx + 42, rowY)
      ctx.lineTo(wx, rowY + 42)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#3d332c'
      ctx.fillRect(wx + 51, rowY, 4, 64)
      ctx.fillRect(wx, rowY + 30, 106, 4)
    }
  }

  // Ground floor Indonesian shopfront (striped fabric awning + warm open shop / rolling door)
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#f5eedc' : trimCols[variant % trimCols.length]
    ctx.fillRect(i * 32, 274, 32, 46)
  }
  ctx.fillStyle = 'rgba(0,0,0,0.34)'
  ctx.fillRect(0, 320, 512, 14)

  // Warm shopfront interior or corrugated shutter slats
  const sg = ctx.createLinearGradient(0, 334, 0, 512)
  sg.addColorStop(0, '#3c2c22')
  sg.addColorStop(0.5, '#6e4e35')
  sg.addColorStop(1, '#261d17')
  ctx.fillStyle = sg
  ctx.fillRect(28, 334, 456, 178)
  for (let y = 342; y < 512; y += 12) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'
    ctx.fillRect(28, y, 456, 3)
  }
  // Glowing shop window on right
  ctx.fillStyle = '#ffd98c'
  ctx.fillRect(290, 354, 168, 108)
  ctx.strokeStyle = '#3b2d24'
  ctx.lineWidth = 6
  ctx.strokeRect(290, 354, 168, 108)

  return toTex(cv, { srgb: true, repeat: false, anisotropy: 4 })
}

export function createLampGlowTex() {
  const [cv, ctx] = makeCanvas(64, 64)
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31)
  g.addColorStop(0, 'rgba(255, 245, 200, 1.0)')
  g.addColorStop(0.35, 'rgba(255, 195, 90, 0.55)')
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
