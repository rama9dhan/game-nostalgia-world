import { at, node, nodes, clamp, MAPS } from './track.js'
import {
  levels, parts, names, stock, stats, color,
  CAMPAIGN, MINI_SKINS, BAJAJ_SKINS, UPGRADES, totalStars,
} from './setup.js'
import { order } from './race.js'

const button = (action, label, cls = '', extra = '') =>
  `<button class="${cls}" data-do="${action}" ${extra}>${label}</button>`
const select = (p, k, label, options, title = '') =>
  `<label title="${title}">${label}<select aria-label="${label}" data-part="${k}">${options.map((v, i) => `<option value="${i}" ${p[k] === i ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`
const time = (value) => {
  const t = Math.round(value * 100) / 100
  return t > 0 ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}` : '–:––.––'
}

const isEn = (p) => (p.tour ? p.tour.en : false)
const L = (p, id, en) => (isEn(p) ? en : id)
const mapName = (p, idx) => {
  const m = MAPS[idx % MAPS.length]
  return p.tour ? (isEn(p) ? m.bajajNameEn : m.bajajNameId) : isEn(p) ? m.nameEn : m.nameId
}
const mapTag = (p, idx) => {
  const m = MAPS[idx % MAPS.length]
  return isEn(p) ? m.tagEn : m.tagId
}
const starsHtml = (n, max = 3) =>
  `<span class="gn-stars">${'★'.repeat(n)}<span class="dim">${'★'.repeat(Math.max(0, max - n))}</span></span>`

const settings = (p) =>
  select(p, 'auto', L(p, 'Gas otomatis', 'Auto throttle'), [L(p, 'Mati', 'Off'), L(p, 'Aktif', 'On')]) +
  select(p, 'sensitivity', L(p, 'Kemudi', 'Steering'), [L(p, 'Santai', 'Gentle'), 'Normal', L(p, 'Cepat', 'Quick')]) +
  select(p, 'quality', L(p, 'Kualitas', 'Quality'), [L(p, 'Rendah', 'Low'), L(p, 'Sedang', 'Medium'), L(p, 'Tinggi', 'High')]) +
  select(p, 'motion', L(p, 'Efek Gerak', 'Motion'), [L(p, 'Penuh', 'Full'), L(p, 'Ringan', 'Reduced')]) +
  select(p, 'touch', L(p, 'Pedal Sentuh', 'Touch Pedals'), ['Auto', L(p, 'Tampil', 'Show')])

const stats0 = stats(stock)

function hubHeader(p) {
  const title = p.tour
    ? `<h1>Balap Bajaj <em>Area Monas • Jakarta</em></h1>`
    : `<h1><i></i> Mini 4WD <em>Jl. M.H. Thamrin • Jakarta</em></h1>`
  const stars = totalStars(p)
  const wallet = `<div class="gn-wallet">
    <span class="gn-pill star">★ <b>${stars}</b>/45</span>
    <span class="gn-pill coin">🪙 <b>${p.coins || 0}</b></span>
  </div>`
  const tabs = [
    ['levels', L(p, 'Level', 'Levels')],
    ['endless', 'Endless'],
    ['shop', L(p, 'Toko', 'Shop')],
  ]
  const tabBar = `<div class="gn-tabs">${tabs
    .map(([id, lbl]) => button(`tab:${id}`, lbl, p.hubTab === id ? 'active' : ''))
    .join('')}</div>`
  return title + wallet + tabBar
}

function levelsTab(p) {
  const sel = CAMPAIGN[clamp((p.campaignLevel || 1) - 1, 0, CAMPAIGN.length - 1)]
  const chNames = [L(p, 'Bab 1 · Pemula', 'Ch.1 · Rookie'), L(p, 'Bab 2 · Jagoan', 'Ch.2 · Pro'), L(p, 'Bab 3 · Juara', 'Ch.3 · Champ')]
  const grid = CAMPAIGN.map((lv) => {
    const locked = lv.num > (p.unlockedLevel || 1)
    const st = Number(p.stars?.[lv.num] || 0)
    const active = lv.num === sel.num
    return `<button class="gn-lvl ${active ? 'sel' : ''} ${locked ? 'locked' : ''}" data-do="${locked ? '' : 'picklvl:' + lv.num}" ${locked ? 'disabled' : ''}>
      <span class="lv-num">${locked ? '🔒' : lv.num}</span>
      <span class="lv-st">${locked ? '' : starsHtml(st)}</span>
    </button>`
  }).join('')
  return `<div class="gn-info-box">
      <div class="gn-info-top"><b>Level ${sel.num} · ${chNames[sel.chapter]}</b><span>${sel.laps} Lap</span></div>
      <div class="gn-info-map">🗺️ ${mapName(p, sel.mapIdx)} <small>(${mapTag(p, sel.mapIdx)})</small></div>
      <div class="gn-info-rew">${L(p, 'Hadiah', 'Reward')}: 🪙 +${sel.reward} · ★ 1–3</div>
    </div>
    <div class="gn-lvl-grid">${grid}</div>
    ${button('play:campaign', L(p, `MAIN LEVEL ${sel.num}`, `PLAY LEVEL ${sel.num}`), 'primary')}`
}

function endlessTab(p) {
  const mIdx = p.endlessMap || 0
  const mapBtns = MAPS.map((_, i) =>
    `<button class="gn-map-chip ${mIdx === i ? 'sel' : ''}" data-do="emap:${i}">${i + 1}. ${mapName(p, i)}</button>`
  ).join('')
  const diffBtns = levels.map((v, i) =>
    `<button data-do="level${i}" aria-pressed="${p.level === i}">${L(p, ['Mudah', 'Sedang', 'Sulit'][i], v)}</button>`
  ).join('')
  return `<div class="gn-info-box">
      <div class="gn-info-top"><b>∞ ${L(p, 'Mode Endless', 'Endless Mode')}</b><span>${L(p, 'Rekor', 'Best')}: ${p.endlessBestLaps || 0} Lap</span></div>
      <div class="gn-info-map">${L(p, 'Balapan tanpa batas lap! Dapat 🪙 +12 tiap selesai 1 lap.', 'Infinite laps! Earn 🪙 +12 every lap completed.')}</div>
    </div>
    <div class="gn-map-list">${mapBtns}</div>
    <div class="buttons">${diffBtns}</div>
    ${button('play:endless', L(p, 'MULAI ENDLESS', 'START ENDLESS'), 'primary')}`
}

function shopTab(p) {
  const skins = p.tour ? BAJAJ_SKINS : MINI_SKINS
  const activeSkin = p.equippedSkin || (p.tour ? 'oranye-klasik' : 'red')
  const skinCards = skins.map((s) => {
    const owned = s.cost === 0 || (p.ownedSkins || []).includes(s.id)
    const eq = activeSkin === s.id
    const lbl = eq ? L(p, 'Dipakai', 'Active') : owned ? L(p, 'Pakai', 'Equip') : `🪙 ${s.cost}`
    return `<button class="gn-shop-item ${eq ? 'eq' : ''}" data-do="skin:${s.id}">
      <span class="swatch" style="background:${s.hex}"></span>
      <span class="sname">${isEn(p) ? s.nameEn : s.nameId}</span>
      <span class="sprice">${lbl}</span>
    </button>`
  }).join('')
  const upCards = UPGRADES.map((u) => {
    const cur = p[u.id] || 0
    const maxed = cur >= u.max
    const cost = maxed ? 0 : u.costs[cur]
    return `<button class="gn-up-item ${maxed ? 'max' : ''}" data-do="${maxed ? '' : 'up:' + u.id}" ${maxed ? 'disabled' : ''}>
      <div class="up-l"><b>${isEn(p) ? u.nameEn : u.nameId}</b><small>${isEn(p) ? u.descEn : u.descId} · Lv.${cur}/${u.max}</small></div>
      <span class="sprice">${maxed ? 'MAX' : `🪙 ${cost}`}</span>
    </button>`
  }).join('')
  return `<div class="gn-subhead">${L(p, 'Skin Kendaraan', 'Vehicle Skins')}</div>
    <div class="gn-shop-grid">${skinCards}</div>
    <div class="gn-subhead">${L(p, 'Upgrade Performa', 'Performance Upgrades')}</div>
    <div class="gn-up-list">${upCards}</div>`
}

function garage(p) {
  const st = stats(p)
  const fields = Object.entries(parts)
    .filter(([k]) => !p.tour || !['shell', 'paint', 'rim'].includes(k))
    .map(([k, [label, opts, hint]]) => {
      if (!p.tour) return select(p, k, label, opts, hint)
      const localized = {
        decal: ['Lis', ['Klasik', 'Ganda', 'Polos']],
        motor: ['Mesin', ['Sprint', 'Torsi', 'Kencang']],
        gear: ['Rasio', ['4:1', '3.5:1', '5:1']],
        tire: ['Ban', ['Sport', 'Lunak', 'Keras']],
        frame: ['Rangka', ['Standar', 'Ringan', 'Kokoh']],
        roller: ['Bumper', ['Tunggal', 'Ganda']],
        pad: ['Rem', ['Standar', 'Balap']],
      }
      const [name, choices] = p.tour.en
        ? [k === 'roller' ? 'Guards' : k === 'motor' ? 'Engine' : label, opts]
        : localized[k]
      return select(p, k, name, choices, k === 'roller' ? 'Bumper' : hint)
    })
    .join('')
  return `<h2>${L(p, 'Garasi 3D', '3D Garage')}</h2>
    <div class="buttons">${button('turn', L(p, 'Putar', 'Rotate'))}${button('zoom', 'Zoom')}${button('stock', L(p, 'Setel ulang', 'Reset'))}</div>
    <div class="tuning">${Object.keys(stats0)
      .filter((k) => !['nitroCharge', 'nitroPower'].includes(k))
      .map((k) => {
        const v = Math.round((st[k] / stats0[k] - 1) * 100)
        return `<span>${k} <b>${v > 0 ? '+' : ''}${v}%</b></span>`
      })
      .join('')}</div>
    <small data-tip>${L(p, 'Geser kendaraan di layar untuk memutar', 'Drag vehicle to rotate')}</small>${p.tour ? p.tour.picker(true) : ''}${fields}
    <div class="buttons">${button('menu', 'Menu')}${button('play:current', L(p, 'Mulai Balap', 'Start Race'), 'primary')}</div>`
}

function results(p, r) {
  const table = order(r),
    c = r.cars[0],
    pos = table.indexOf(c) + 1
  const sum = r.summary || { stars: pos === 1 ? 3 : pos === 2 ? 2 : 1, coins: 20, nextLevel: null }
  const isEnd = r.mode === 'endless'
  const title = isEnd
    ? L(p, `Endless Selesai · ${c.laps.length} Lap`, `Endless Done · ${c.laps.length} Laps`)
    : L(p, `Finis · Posisi #${pos}`, `Finish · #${pos}`)
  const starRow = isEnd
    ? `<div class="res-reward">🏁 ${c.laps.length} Lap · 🪙 +${sum.coins} ${L(p, 'Koin', 'Coins')}</div>`
    : `<div class="res-stars">${starsHtml(sum.stars)}</div>
       <div class="res-reward">🪙 +${sum.coins} ${L(p, 'Koin', 'Coins')} ${sum.bonus ? `(${sum.bonus})` : ''}</div>`
  const nextBtn =
    !isEnd && sum.nextLevel
      ? button(`pickplay:${sum.nextLevel}`, L(p, `LEVEL ${sum.nextLevel} →`, `LEVEL ${sum.nextLevel} →`), 'primary')
      : button('play:current', L(p, 'MAIN LAGI', 'RACE AGAIN'), 'primary')
  return `<h2>${title}</h2>
    ${starRow}
    <div class="res-sub">🗺️ ${mapName(p, r.mapIdx || 0)}</div>
    ${table
      .map(
        (x, i) =>
          `<div class="line ${x.i ? '' : 'you'}">${i + 1}. ${p.tour ? p.tour.name(x.i) : names[x.setup.shell]} ${x.i ? '' : L(p, '(kamu)', '(you)')} <span>${x.finish ? time(x.finish) : isEnd ? `${x.laps.length} lap` : '—'}</span></div>`,
      )
      .join('')}
    <div class="line">${L(p, 'Lap terbaik', 'Best lap')} <span>${c.laps.length ? time(Math.min(...c.laps)) : '—'}</span></div>
    ${nextBtn}
    <div class="buttons">${button('play:current', L(p, 'Ulangi', 'Retry'))}${button('tab:shop', L(p, 'Toko', 'Shop'))}${button('menu', 'Menu')}</div>`
}

// Modern Mobile Driving HUD & Controls (v8)
function hud(p) {
  const hold = (k, html, cls = '') => `<button class="rc-btn ${cls}" data-hold="${k}" aria-label="${k}">${html}</button>`
  const icoPause = `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>`
  const icoCam = `<svg viewBox="0 0 24 24"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z"/></svg>`
  const icoSound = p.mute
    ? `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="22" y1="9" x2="16" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="16" y1="9" x2="22" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`
    : `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`

  // Sleek steering wheel SVG (rotates live with player steering!)
  const icoWheel = `<svg class="wheel-svg" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="24" stroke="#ffffff" stroke-width="6"/>
    <path d="M10 30h44M32 32v23" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
    <circle cx="32" cy="32" r="6" fill="#ffffff"/>
    <circle cx="32" cy="32" r="2.2" fill="#182230"/>
  </svg>`

  const icoLeft = `<svg class="tri" viewBox="0 0 24 24"><path d="M16.5 4.5L7.5 12l9 7.5V4.5z"/></svg>`
  const icoRight = `<svg class="tri" viewBox="0 0 24 24"><path d="M7.5 4.5l9 7.5-9 7.5V4.5z"/></svg>`

  // Slanted gold Boost / Nitro lever icon
  const icoBoost = `<svg viewBox="0 0 36 28" fill="none">
    <path d="M7 22h22M11 22l12-13M23 9l-2 4" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="11" cy="22" r="2.5" fill="currentColor"/>
  </svg>`

  // Foot brake pedal icon
  const icoBrake = `<svg viewBox="0 0 40 30" fill="none">
    <line x1="4" y1="4" x2="4" y2="26" stroke="#1e2430" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="36" y1="4" x2="36" y2="26" stroke="#1e2430" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M22 6h7v14c0 2.2-1.8 4-4 4H12.5c-1.4 0-2.5-1.1-2.5-2.5 0-1.1.7-2.1 1.8-2.4l7.2-2.1V6h3z" fill="#1e2430"/>
  </svg>`

  // Cyan metallic slotted Gas pedal SVG
  const icoGas = `<svg viewBox="0 0 64 116" fill="none">
    <rect x="13" y="10" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="23" y="10" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="33" y="10" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="43" y="10" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="52" y="10" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <path d="M22 54h20v7l-5 2v4h-6v-6l-9-2v-5z" fill="#1c4459"/>
    <rect x="13" y="74" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="23" y="74" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="33" y="74" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="43" y="74" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
    <rect x="52" y="74" width="4.5" height="32" rx="2.2" fill="#1c4459"/>
  </svg>`

  const routeCode = p.tour ? 'M1' : 'T1'
  const routeTitle = p.tour ? 'Area Monas · Jakarta' : 'Jl. M.H. Thamrin · Jakarta'

  return `<div class="hud-gps"><canvas width="180" height="180"></canvas></div>
    <div class="hud-center-stack">
      <div class="hud-top-tools">
        <button class="hud-ico" data-do="pause" aria-label="Pause">${icoPause}</button>
        <button class="hud-ico" data-do="cam" aria-label="Camera">${icoCam}</button>
        <button class="hud-ico" data-do="mute" aria-label="Mute">${icoSound}</button>
      </div>
      <div class="hud-route-bar">
        <span class="route-badge">${routeCode}</span>
        <span class="route-title">${routeTitle}</span>
        <span class="route-meta">POS 1/3 · LAP 1/2</span>
      </div>
    </div>
    <div class="hud-speed-pill">
      <span class="spd-val">0</span>
      <div class="spd-sub">
        <span class="spd-gear">D1</span>
        <span class="spd-unit">km/h</span>
      </div>
      <div class="spd-boost-track"><div class="spd-boost-fill"></div></div>
    </div>
    <div class="signal" role="status"></div>
    <div class="leftpad steer-cluster">
      ${hold('left', icoLeft, 'crescent-btn left-c')}
      <div class="steer-wheel-ring">${icoWheel}</div>
      ${hold('right', icoRight, 'crescent-btn right-c')}
    </div>
    <div class="rightpad pedal-cluster">
      <div class="pedal-col-left">
        ${hold('boost', icoBoost, 'boost-skew-btn')}
        ${hold('brake', icoBrake, 'brake-glass-btn')}
      </div>
      <div class="pedal-col-right">
        <button class="auto-pill ${p.auto ? 'on' : ''}" data-do="toggle-auto" aria-label="Auto Throttle">Auto</button>
        ${hold('gas', icoGas, 'gas-cyan-btn')}
      </div>
    </div>`
}

export function panel(state, p, r) {
  if (state === 'running') return hud(p)
  const menu = state === 'menu',
    aside = menu || state === 'garage'
  let body = ''
  if (menu) {
    const tabContent =
      p.hubTab === 'endless'
        ? endlessTab(p)
        : p.hubTab === 'shop'
          ? shopTab(p)
          : levelsTab(p)
    body = `${hubHeader(p)}
      ${tabContent}
      <div class="buttons gn-foot">
        ${button('garage', L(p, 'Garasi 3D', '3D Garage'))}
        ${button('help', L(p, 'Setelan', 'Options'))}
        ${button('exit', L(p, 'Keluar', 'Exit'))}
      </div>`
  }
  if (state === 'garage') body = garage(p)
  if (state === 'help')
    body = `<h2>${L(p, 'Cara Main & Setelan', 'How to Play & Options')}</h2>
      <p>${L(p, 'Sentuh panah kiri/kanan untuk belok. Tekan pedal GAS biru untuk melaju, REM di tikungan, tombol NITRO emas saat penuh, atau aktifkan Auto!', 'Tap left/right arrows to steer. Hold the blue GAS pedal to accelerate, BRAKE on corners, gold BOOST when charged, or toggle Auto!')}</p>
      <p>WASD / Panah · Spasi Boost · C Kamera · Esc Jeda</p>
      ${settings(p)}
      ${button('menu', L(p, 'Selesai', 'Done'), 'primary')}`
  if (state === 'paused') {
    const endEndlessBtn = r.mode === 'endless' ? button('finish-endless', L(p, 'Selesai & Klaim Koin', 'Finish & Claim Coins')) : ''
    body = `<h2>${L(p, 'Jeda', 'Paused')}</h2>
      ${button('resume', L(p, 'Lanjutkan', 'Resume'), 'primary')}
      <div class="buttons">${button('reset', L(p, 'Reset Posisi', 'Recover Car'))}${button('restart', L(p, 'Ulang Balap', 'Restart'))}</div>
      ${endEndlessBtn}
      ${settings(p)}
      <div class="buttons">${button('menu', 'Menu')}${button('exit', L(p, 'Kembali ke Dunia', 'Back to World'))}</div>`
  }
  if (state === 'confirm')
    body = `<h2>${L(p, 'Ulang balapan?', 'Restart race?')}</h2>` +
      button('play:current', L(p, 'Ya, Ulang', 'Restart'), 'primary') +
      button('resume', L(p, 'Batal', 'Cancel'))
  if (state === 'results') body = results(p, r)
  return `<div class="sheet card gn-hub ${aside ? 'side' : ''}">${body}</div>`
}

export function dashboard(el, p) {
  const gpsCanvas = el.querySelector('.hud-gps canvas')
  const map = gpsCanvas.getContext('2d')
  const routeMeta = el.querySelector('.route-meta')
  const spdVal = el.querySelector('.spd-val')
  const spdGear = el.querySelector('.spd-gear')
  const boostFill = el.querySelector('.spd-boost-fill')
  const wheelSvg = el.querySelector('.wheel-svg')
  const msg = el.querySelector('.signal')
  const boostBtn = el.querySelector('[data-hold=boost]')
  const autoBtn = el.querySelector('.auto-pill')

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (const n of nodes) {
    if (n.p.x < minX) minX = n.p.x
    if (n.p.x > maxX) maxX = n.p.x
    if (n.p.z < minZ) minZ = n.p.z
    if (n.p.z > maxZ) maxZ = n.p.z
  }
  const spanX = Math.max(1, maxX - minX)
  const spanZ = Math.max(1, maxZ - minZ)
  const sc = Math.min(126 / spanX, 126 / spanZ)
  const ox = 90 - ((minX + maxX) * 0.5) * sc
  const oy = 90 - ((minZ + maxZ) * 0.5) * sc
  const x = (v) => ox + v.x * sc
  const y = (v) => oy + v.z * sc

  const path = new Path2D()
  for (const n of nodes) path.lineTo(x(n.p), y(n.p))
  path.closePath()

  function circle(g, cx, cy, rad, col) {
    g.beginPath()
    g.arc(cx, cy, rad, 0, Math.PI * 2)
    g.fillStyle = col
    g.fill()
  }

  return (r, notice) => {
    const c = r.cars[0]
    const speed = Math.round(Math.abs(c.v) * 3.6)
    const gear = Math.min(6, 1 + Math.floor(speed / 50))
    const lapStr =
      r.mode === 'endless'
        ? `LAP ${c.laps.length + 1} ∞`
        : `LAP ${Math.min(r.targetLaps, c.laps.length + 1)}/${r.targetLaps}`

    // Update top-center Route Pill metadata
    routeMeta.textContent = `POS ${order(r).indexOf(c) + 1}/3 · ${lapStr}`

    // Update top-right Digital Speedometer Pill
    spdVal.textContent = String(speed)
    spdGear.textContent = `D${gear}`
    if (boostFill) {
      const pct = clamp(c.charge, 0, 1) * 100
      boostFill.style.width = `${pct}%`
      boostFill.classList.toggle('ready', c.charge >= 1)
    }

    // Rotate live steering wheel icon smoothly with current steer input
    if (wheelSvg) {
      const deg = clamp((c.steer || 0) * 58, -46, 46)
      wheelSvg.style.transform = `rotate(${deg.toFixed(1)}deg)`
    }

    // Sync Auto button active state
    if (autoBtn) autoBtn.classList.toggle('on', !!p.auto)

    // Draw Circular Dark-Glass GPS Mini-Map
    map.clearRect(0, 0, 180, 180)
    // Dark slate radar background
    const bg = map.createRadialGradient(90, 90, 12, 90, 90, 90)
    bg.addColorStop(0, '#1d2b3f')
    bg.addColorStop(1, '#0c131f')
    circle(map, 90, 90, 88, bg)

    // Subtle city street grid lines inside GPS
    map.strokeStyle = 'rgba(130, 175, 225, 0.14)'
    map.lineWidth = 1.5
    for (let g = 30; g < 180; g += 30) {
      map.beginPath()
      map.moveTo(g, 10)
      map.lineTo(g, 170)
      map.moveTo(10, g)
      map.lineTo(170, g)
      map.stroke()
    }

    // Glowing route track outline
    map.lineJoin = 'round'
    map.lineCap = 'round'
    map.lineWidth = 9
    map.strokeStyle = 'rgba(10, 16, 28, 0.9)'
    map.stroke(path)
    map.lineWidth = 4.5
    map.strokeStyle = '#3cb4ff'
    map.stroke(path)

    // Start line marker
    map.fillStyle = '#ffffff'
    map.fillRect(x(nodes[0].p) - 6, y(nodes[0].p) - 2, 12, 4)

    // Rivals & Player navigation chevron
    for (let i = 2; i >= 0; i--) {
      const other = r.cars[i]
      if (i && other.finish) continue
      const v = at(other.s)
      const px = x(v), py = y(v)
      if (i) {
        circle(map, px, py, 6.5, '#0b1220')
        circle(map, px, py, 4.5, p.tour ? p.tour.color(i) : color(other.setup))
      } else {
        const f = node(other.s).f
        const ang = Math.atan2(f.z, f.x)
        map.save()
        map.translate(px, py)
        map.rotate(ang)
        map.beginPath()
        map.moveTo(10, 0)
        map.lineTo(-7, -6.5)
        map.lineTo(-3.5, 0)
        map.lineTo(-7, 6.5)
        map.closePath()
        map.fillStyle = '#ffaa2b'
        map.strokeStyle = '#ffffff'
        map.lineWidth = 1.6
        map.fill()
        map.stroke()
        map.restore()
      }
    }

    // Crisp N compass indicator
    map.fillStyle = 'rgba(255,255,255,0.78)'
    map.font = '800 13px "Zen Maru Gothic", sans-serif'
    map.textAlign = 'center'
    map.fillText('N', 90, 20)

    const message =
      r.time < 0
        ? '●'.repeat(clamp(1 + Math.floor((3 + r.time) / 0.6), 1, 5)).padEnd(5, '○')
        : r.time < 0.86
          ? L(p, 'GAS!', 'GO!')
          : c.finish
            ? L(p, 'Finis!', 'Finish!')
            : notice || (c.v < -1 ? L(p, 'Salah arah', 'Wrong way') : Math.abs(c.d) > 10 ? L(p, 'Keluar jalur', 'Off track') : '')
    if (msg.textContent !== message) msg.textContent = message
    if (boostBtn) boostBtn.classList.toggle('charged', c.charge >= 1)
  }
}
