// Manga / Comic VFX Overlay for Mini 4WD & Balap Bajaj Jakarta
// Inspired by Game Nostalgia v253 Catur MangaFX: 3D extruded comic words,
// jagged starburst impacts, ink shards, halftone edges & radial speedlines.

const CLASH_WORDS_ID = ['BRAAK!!', 'DUAR!!', 'GUBRAK!!', 'DORR!!']
const CLASH_WORDS_EN = ['CRASH!!', 'BAM!!', 'SMASH!!', 'POW!!']
const BOOST_WORDS_ID = ['WUSH!!', 'ZOOOM!!', 'NGEBUT!!']
const BOOST_WORDS_EN = ['BOOST!!', 'ZOOM!!', 'BOLT!!']

export function createMangaFX(root, en = false) {
  const canvas = document.createElement('canvas')
  canvas.className = 'manga-fx'
  root.append(canvas)
  const ctx = canvas.getContext('2d')

  let w = 1
  let h = 1
  let dpr = 1
  const words = []
  const bursts = []
  const shards = []
  let impactFlash = 0
  let shake = 0
  let speedAlpha = 0
  let speedColor = '#12121a'
  let wordIdx = 0
  let hasContent = false

  function resize() {
    const rw = root.clientWidth || window.innerWidth || 1
    const rh = root.clientHeight || window.innerHeight || 1
    dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    w = rw
    h = rh
    canvas.width = Math.max(1, Math.round(rw * dpr))
    canvas.height = Math.max(1, Math.round(rh * dpr))
  }
  resize()

  function clear() {
    words.length = 0
    bursts.length = 0
    shards.length = 0
    impactFlash = 0
    shake = 0
    speedAlpha = 0
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
  }

  function spawnWord(text, nx, ny, color = '#ffdd2e', accent = '#ff2a3c', size = 44) {
    words.push({
      text,
      x: nx * w,
      y: ny * h,
      color,
      accent,
      size: Math.min(Math.max(26, w * 0.068), size),
      t: 0,
      dur: 0.68,
      rot: (Math.random() - 0.5) * 0.26,
    })
  }

  function spawnBurst(nx, ny, color = '#ffdd2e', power = 1) {
    const x = nx * w
    const y = ny * h
    const spikes = 12 + Math.floor(Math.random() * 5)
    const radii = []
    for (let i = 0; i < spikes * 2; i++) {
      radii.push(i % 2 === 0 ? 0.85 + Math.random() * 0.45 : 0.34 + Math.random() * 0.16)
    }
    bursts.push({
      x,
      y,
      color,
      maxR: Math.min(w, h) * (0.14 + 0.06 * power),
      spikes,
      radii,
      rot: Math.random() * Math.PI * 2,
      t: 0,
      dur: 0.36,
    })
    const count = Math.round(10 + 8 * power)
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35
      const spd = (180 + Math.random() * 280) * (0.7 + 0.4 * power)
      shards.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 10 + Math.random() * 18,
        w: 3 + Math.random() * 4,
        color: i % 3 === 0 ? '#111118' : i % 2 === 0 ? color : '#ffffff',
        t: 0,
        dur: 0.32 + Math.random() * 0.18,
      })
    }
  }

  function clash(side = 0, power = 1, accent = '#ff2a3c') {
    const list = en ? CLASH_WORDS_EN : CLASH_WORDS_ID
    const txt = list[wordIdx++ % list.length]
    const nx = 0.5 + side * 0.12 + (Math.random() - 0.5) * 0.06
    const ny = 0.56 + (Math.random() - 0.5) * 0.08
    spawnBurst(nx, ny, '#ffe03b', power)
    spawnWord(txt, nx, ny - 0.08, '#ffe03b', accent, 50)
    impactFlash = Math.max(impactFlash, 0.075)
    shake = Math.max(shake, 8 * Math.min(1.5, power))
    speedAlpha = Math.max(speedAlpha, 0.82)
  }

  function wall(side = 0, accent = '#ff7b24') {
    const nx = 0.5 + side * 0.18
    const ny = 0.58
    spawnBurst(nx, ny, '#ff9c2a', 0.85)
    spawnWord(en ? 'SCRAPE!' : 'SRAAK!', nx, ny - 0.08, '#ffd24c', accent, 38)
    shake = Math.max(shake, 5)
  }

  function boost(color = '#ff2e3b', label = '') {
    const list = en ? BOOST_WORDS_EN : BOOST_WORDS_ID
    const txt = label || list[wordIdx++ % list.length]
    spawnBurst(0.5, 0.64, color, 1.1)
    spawnWord(txt, 0.5, 0.36, '#fff066', color, 54)
    impactFlash = Math.max(impactFlash, 0.055)
    shake = Math.max(shake, 6)
    speedAlpha = 1
    speedColor = color
  }

  function drawComicWord(item) {
    const p = item.t / item.dur
    const pop = p < 0.18 ? 0.35 + (p / 0.18) * 0.85 : p < 0.3 ? 1.2 - ((p - 0.18) / 0.12) * 0.2 : 1
    const alpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1
    const rise = p * 26

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(item.x, item.y - rise)
    ctx.rotate(item.rot)
    ctx.scale(pop, pop)
    ctx.transform(0.88, 0, -0.18, 1.14, 0, 0)
    ctx.font = `900 ${Math.round(item.size)}px "Avenir Next Condensed", "Impact", "Nunito", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    const outlineW = Math.max(7, item.size * 0.22)
    // 3D black ink extrusion
    ctx.fillStyle = '#09090d'
    ctx.strokeStyle = '#09090d'
    ctx.lineWidth = outlineW
    for (let d = 5; d >= 1; d--) {
      ctx.strokeText(item.text, d * 1.4, d * 1.5)
      ctx.fillText(item.text, d * 1.4, d * 1.5)
    }
    // Crisp white inner rim
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = Math.max(3, item.size * 0.09)
    ctx.strokeText(item.text, 0, 0)
    // Vivid manga gradient fill
    const grad = ctx.createLinearGradient(0, -item.size * 0.55, 0, item.size * 0.55)
    grad.addColorStop(0, '#fff9c4')
    grad.addColorStop(0.45, item.color)
    grad.addColorStop(1, item.accent)
    ctx.fillStyle = grad
    ctx.fillText(item.text, 0, 0)
    ctx.restore()
  }

  function drawSpeedlines(alpha, tint) {
    if (alpha <= 0.02) return
    const cx = w * 0.5
    const cy = h * 0.48
    const maxR = Math.hypot(w, h) * 0.65
    const innerR = Math.min(w, h) * (0.36 - alpha * 0.07)
    const count = 44
    const phase = Math.floor(performance.now() / 42)
    ctx.save()
    ctx.globalAlpha = Math.min(0.68, alpha * 0.65)
    for (let i = 0; i < count; i++) {
      const jitter = ((i * 73 + phase * 19) % 100) / 100
      const ang = (Math.PI * 2 * i) / count + jitter * 0.05
      const r0 = innerR + jitter * innerR * 0.35
      const spread = 0.008 + jitter * 0.016
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0)
      ctx.lineTo(cx + Math.cos(ang - spread) * maxR, cy + Math.sin(ang - spread) * maxR)
      ctx.lineTo(cx + Math.cos(ang + spread) * maxR, cy + Math.sin(ang + spread) * maxR)
      ctx.closePath()
      ctx.fillStyle = i % 4 === 0 ? tint : i % 2 === 0 ? '#0c0c12' : '#ffffff'
      ctx.fill()
    }
    ctx.restore()
  }

  function draw(dt, speedNorm = 0, boosting = false, accentColor = '#ff2e3b', reduced = false) {
    if (root.clientWidth !== w || root.clientHeight !== h) resize()
    const targetSpeed = reduced ? 0 : (boosting ? 0.92 : speedNorm > 0.74 ? (speedNorm - 0.74) * 1.65 : 0)
    speedAlpha += (targetSpeed - speedAlpha) * Math.min(1, dt * 8)
    const active = !reduced && (speedAlpha > 0.02 || impactFlash > 0 || bursts.length > 0 || shards.length > 0 || words.length > 0)
    if (!active) {
      if (hasContent) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)
        hasContent = false
      }
      shake = Math.max(0, shake - dt * 26)
      return shake
    }
    hasContent = true
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (boosting) speedColor = accentColor
    if (speedAlpha > 0.02) drawSpeedlines(speedAlpha, speedColor)

    // Brief comic B&W impact flash frame
    if (impactFlash > 0) {
      impactFlash = Math.max(0, impactFlash - dt)
      ctx.save()
      ctx.fillStyle = 'rgba(255, 255, 240, 0.24)'
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }

    // Comic starbursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]
      b.t += dt
      if (b.t >= b.dur) {
        bursts.splice(i, 1)
        continue
      }
      const p = b.t / b.dur
      const rad = b.maxR * (0.35 + 0.85 * Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.5))
      const alpha = p > 0.55 ? 1 - (p - 0.55) / 0.45 : 1
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(b.x, b.y)
      ctx.rotate(b.rot + p * 0.3)
      ctx.beginPath()
      for (let k = 0; k < b.spikes * 2; k++) {
        const ang = (Math.PI * k) / b.spikes
        const r = rad * b.radii[k]
        if (k === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r)
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r)
      }
      ctx.closePath()
      ctx.fillStyle = b.color
      ctx.fill()
      ctx.lineWidth = 4.5
      ctx.strokeStyle = '#0a0a10'
      ctx.stroke()
      ctx.restore()
    }

    // Ink & spark shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i]
      s.t += dt
      if (s.t >= s.dur) {
        shards.splice(i, 1)
        continue
      }
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.vx *= 0.94
      s.vy *= 0.94
      const alpha = 1 - s.t / s.dur
      const ang = Math.atan2(s.vy, s.vx)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(s.x, s.y)
      ctx.rotate(ang)
      ctx.fillStyle = s.color
      ctx.strokeStyle = '#0a0a10'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(s.len, 0)
      ctx.lineTo(-s.len * 0.4, -s.w)
      ctx.lineTo(-s.len * 0.4, s.w)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    // Comic words
    for (let i = words.length - 1; i >= 0; i--) {
      const item = words[i]
      item.t += dt
      if (item.t >= item.dur) {
        words.splice(i, 1)
        continue
      }
      drawComicWord(item)
    }

    shake = Math.max(0, shake - dt * 26)
    return shake
  }

  return {
    clash,
    wall,
    boost,
    draw,
    clear,
    resize,
    dispose() {
      canvas.remove()
    },
  }
}
