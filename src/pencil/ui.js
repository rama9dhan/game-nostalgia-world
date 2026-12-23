import { at, node, nodes, clamp, MAPS } from './track.js'
import {
  levels, parts, names, stock, stats, color,
  CAMPAIGN, MINI_SKINS, BAJAJ_SKINS, UPGRADES, dailySpec, totalStars,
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
    ? `<h1>Balap Bajaj <em>Jakarta • 2005</em></h1>`
    : `<h1><i></i> Mini 4WD <em>Balap Pensil</em></h1>`
  const stars = totalStars(p)
  const wallet = `<div class="gn-wallet">
    <span class="gn-pill star">★ <b>${stars}</b>/45</span>
    <span class="gn-pill coin">🪙 <b>${p.coins || 0}</b></span>
  </div>`
  const tabs = [
    ['levels', L(p, 'Level', 'Levels')],
    ['endless', 'Endless'],
    ['daily', L(p, 'Harian', 'Daily')],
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

function dailyTab(p) {
  const d = dailySpec()
  const done = p.dailyDone === d.key
  return `<div class="gn-info-box daily">
      <div class="gn-info-top"><b>📅 ${L(p, 'Tantangan Harian', 'Daily Challenge')}</b><span>${d.key}</span></div>
      <div class="gn-info-map">🗺️ ${mapName(p, d.mapIdx)} · ${d.laps} Lap</div>
      <div class="gn-info-rew">${done ? '✅ ' + L(p, 'Sudah selesai hari ini!', 'Completed today!') : L(p, 'Menang Juara #1', 'Win 1st Place') + ` → 🪙 +${d.rewardCoins} & ★ +${d.rewardStars}`}</div>
    </div>
    ${button('play:daily', done ? L(p, 'MAIN LAGI', 'PLAY AGAIN') : L(p, 'TERIMA TANTANGAN!', 'START CHALLENGE!'), 'primary')}`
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

function hud(p) {
  const hold = (k, html, cls = '') => `<button class="rc-btn ${cls}" data-hold="${k}" aria-label="${k}">${html}</button>`
  const icoPause = `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>`
  const icoCam = `<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/></svg>`
  const icoSound = p.mute
    ? `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="22" y1="9" x2="16" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="16" y1="9" x2="22" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`
    : `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
  const icoBolt = `<svg viewBox="0 0 24 24"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>`
  const icoLeft = `<svg class="tri" viewBox="0 0 24 24"><polygon points="18,4 5,12 18,20"/></svg>`
  const icoRight = `<svg class="tri" viewBox="0 0 24 24"><polygon points="6,4 19,12 6,20"/></svg>`

  return `<canvas class="dial" width="300" height="300"></canvas>
    <div class="hud-top-tools">
      <button class="hud-ico" data-do="pause" aria-label="Pause">${icoPause}</button>
      <button class="hud-ico" data-do="cam" aria-label="Camera">${icoCam}</button>
      <button class="hud-ico" data-do="mute" aria-label="Mute">${icoSound}</button>
    </div>
    <div class="board sheet"><strong></strong><div></div><canvas width="258" height="165"></canvas></div>
    <div class="signal" role="status"></div>
    <div class="leftpad">
      ${hold('left', icoLeft, 'steer-btn')}
      ${hold('right', icoRight, 'steer-btn')}
    </div>
    <div class="rightpad">
      ${hold('boost', `${icoBolt}<span>${p.tour ? 'NITRO' : 'BOOST'}</span>`, 'nitro-btn')}
      <div class="pedal-row">
        ${hold('brake', `<span>${L(p, 'REM', 'BRAKE')}</span>`, 'brake-pedal')}
        ${hold('gas', `<span>${L(p, 'GAS', 'GAS')}</span>`, 'gas-pedal')}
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
        : p.hubTab === 'daily'
          ? dailyTab(p)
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
      <p>${L(p, 'Sentuh sisi kiri/kanan layar atau tombol panah untuk belok. Tekan GAS untuk melaju, REM di tikungan tajam, dan NITRO/BOOST saat penuh!', 'Touch left/right screen halves or arrows to steer. Hold GAS to accelerate, BRAKE on corners, and BOOST when charged!')}</p>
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
  const dial = el.querySelector('.dial').getContext('2d'),
    map = el.querySelector('.board canvas').getContext('2d')
  const text = el.querySelector('.board strong'),
    lap = el.querySelector('.board div'),
    msg = el.querySelector('.signal')
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (const n of nodes) {
    if (n.p.x < minX) minX = n.p.x
    if (n.p.x > maxX) maxX = n.p.x
    if (n.p.z < minZ) minZ = n.p.z
    if (n.p.z > maxZ) maxZ = n.p.z
  }
  const spanX = Math.max(1, maxX - minX),
    spanZ = Math.max(1, maxZ - minZ)
  const sc = Math.min(216 / spanX, 132 / spanZ)
  const ox = 129 - ((minX + maxX) * 0.5) * sc,
    oy = 83 - ((minZ + maxZ) * 0.5) * sc
  const x = (v) => ox + v.x * sc,
    y = (v) => oy + v.z * sc
  const path = new Path2D()
  for (const n of nodes) path.lineTo(x(n.p), y(n.p))
  path.closePath()
  const ink = p.tour ? '#114945' : '#252534',
    red = '#d02237'
  function circle(g, cx, cy, rad, col) {
    g.beginPath()
    g.arc(cx, cy, rad, 0, Math.PI * 2)
    g.fillStyle = col
    g.fill()
  }
  function ring(rad, a, b, w, col) {
    dial.beginPath()
    dial.arc(150, 150, rad, a, b)
    dial.lineWidth = w
    dial.strokeStyle = col
    dial.stroke()
  }
  return (r, notice) => {
    const c = r.cars[0],
      speed = Math.round(Math.abs(c.v) * 3.6)
    const lapStr =
      r.mode === 'endless'
        ? `LAP ${c.laps.length + 1} ∞`
        : `LAP ${Math.min(r.targetLaps, c.laps.length + 1)}/${r.targetLaps}`
    text.textContent = `POS ${order(r).indexOf(c) + 1}/3   ${lapStr}`
    lap.textContent =
      time(Math.max(0.01, r.time - c.last)) + ' · ' + (c.laps.length ? time(Math.min(...c.laps)) : '—')
    map.clearRect(0, 0, 258, 165)
    map.lineJoin = 'round'
    for (const [col, width] of [[ink, 10], ['#ede8dc', 5]]) {
      map.lineWidth = width
      map.strokeStyle = col
      map.stroke(path)
    }
    map.fillStyle = ink
    map.fillRect(x(nodes[0].p) - 10, y(nodes[0].p), 20, 4)
    for (let i = 2; i >= 0; i--) {
      const other = r.cars[i],
        v = at(other.s),
        f = node(other.s).f
      if (i && other.finish) continue
      if (!i) {
        map.beginPath()
        map.moveTo(x(v), y(v))
        map.lineTo(x(v) + 16 * f.x, y(v) + 16 * f.z)
        map.lineWidth = 6
        map.strokeStyle = ink
        map.stroke()
      }
      circle(map, x(v), y(v), i ? 9 : 11, ink)
      circle(map, x(v), y(v), i ? 6 : 8, p.tour ? p.tour.color(i) : color(other.setup))
    }
    dial.clearRect(0, 0, 300, 300)
    circle(dial, 150, 150, 145, p.tour ? '#fff1cb' : '#fffef4ed')
    ring(143, 0, 6.29, 5, ink)
    ring(118, 2.4, 6, 14, '#3da791')
    ring(118, 6, 7.02, 14, red)
    for (let i = 0; i <= 28; i++)
      ring(i % 4 ? 100 : 104, 2.4 + 0.165 * i, 2.42 + 0.165 * i, i % 4 ? 9 : 18, ink)
    const a = 2.4 + 4.62 * clamp(speed / 360, 0, 1)
    ring(95, a - 0.04, a + 0.04, 62, red)
    dial.textAlign = 'center'
    dial.fillStyle = ink
    dial.font = '900 66px Nunito'
    dial.fillText(speed, 150, 161)
    dial.font = '900 25px Nunito'
    dial.fillText('km/h', 150, 193)
    const band = Math.min(7, 1 + Math.floor(speed / 48))
    dial.fillStyle = red
    dial.fillText('P' + band, 150, 222)
    for (let i = 0; i < 7; i++)
      circle(dial, 114 + i * 12, 91, 4.5, i >= band ? '#bcc0bb' : i < 4 ? '#21875a' : i < 6 ? '#d69519' : red)
    dial.fillStyle = '#34374a'
    dial.fillRect(79, 235, 142, 17)
    dial.fillStyle = c.charge >= 1 ? '#f9ce21' : '#4fbec1'
    dial.fillRect(82, 238, 136 * c.charge, 11)
    // Never duplicate BOLT! in .signal while MangaFX already renders comic BOLT!!/NGEBUT!!
    const message =
      r.time < 0
        ? '●'.repeat(clamp(1 + Math.floor((3 + r.time) / 0.6), 1, 5)).padEnd(5, '○')
        : r.time < 0.86
          ? L(p, 'GAS!', 'GO!')
          : c.finish
            ? L(p, 'Finis!', 'Finish!')
            : notice || (c.v < -1 ? L(p, 'Salah arah', 'Wrong way') : Math.abs(c.d) > 10 ? L(p, 'Keluar jalur', 'Off track') : '')
    if (msg.textContent !== message) msg.textContent = message
    const boostBtn = el.querySelector('[data-hold=boost]')
    if (boostBtn) boostBtn.classList.toggle('charged', c.charge >= 1)
  }
}
