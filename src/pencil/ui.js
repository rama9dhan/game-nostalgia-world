import { at, node, nodes, clamp } from './track.js'
import { levels, parts, names, stock, stats, color } from './setup.js'
import { order } from './race.js'

const button = (action, label, cls = '') => `<button class="${cls}" data-do="${action}">${label}</button>`
const select = (p, k, label, options, title = '') =>
  `<label title="${title}">${label}<select aria-label="${label}" data-part="${k}">${options.map((v, i) => `<option value="${i}" ${p[k] === i ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`
const time = (value) => {
  const t = Math.round(value * 100) / 100
  return t > 0 ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}` : '–:––.––'
}
const exit = button('exit', 'Back to World')
const sound = (p) => button('mute', p.mute ? 'Sound off' : 'Sound on')
const start = button('start', 'Start Race', 'primary')
const settings = (p) =>
  select(p, 'auto', 'Auto throttle', ['Off', 'On']) +
  select(p, 'sensitivity', 'Steering', ['Gentle', 'Normal', 'Quick']) +
  select(p, 'quality', 'Quality', ['Low', 'Medium', 'High']) +
  select(p, 'motion', 'Motion', ['Full', 'Reduced']) +
  select(p, 'touch', 'Pedals', ['Auto', 'Show'])
const difficulty = (p) =>
  `<div class="buttons">${levels.map((v, i) => `<button data-do="level${i}" aria-pressed="${p.level === i}">${v}</button>`).join('')}</div>`
const stats0 = stats(stock)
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
  return `<h2>Garage</h2><div class="buttons">${button('turn', 'Rotate')}${button('zoom', 'Zoom')}${button('stock', 'Reset setup')}</div>
 <div class="tuning">${Object.keys(st)
   .map((k) => {
     const v = Math.round((st[k] / stats0[k] - 1) * 100)
     return `<span>${k} <b>${v > 0 ? '+' : ''}${v}%</b></span>`
   })
   .join('')}</div>
 <small data-tip>${p.tour && !p.tour.en ? 'Perbandingan standar · Geser bajaj untuk memutar' : 'Compare to stock · Drag to rotate'}</small>${p.tour ? p.tour.picker(true) : ''}${fields}
 <div class="buttons">${button('menu', 'Menu')}${start}</div>`
}
function results(p, r) {
  const table = order(r),
    c = r.cars[0]
  const local = p.tour && !p.tour.en
  return `<h2>${local ? 'Finis' : 'Finish'} · #${table.indexOf(c) + 1}</h2><strong>${p.tour ? 'Piala Jakarta' : 'Melati Circuit'} / ${local ? p.tour.text(levels[p.level]) : levels[p.level]} / 3 lap${local ? '' : 's'}</strong>
 ${table.map((x, i) => `<div class="line ${x.i ? '' : 'you'}">${i + 1}. ${p.tour ? p.tour.name(x.i) : names[x.setup.shell]} ${x.i ? '' : local ? '(kamu)' : '(you)'} <span>${x.finish ? time(x.finish) : 'DNF'}</span></div>`).join('')}
 <div class="line">Best lap <span>${time(Math.min(...c.laps))}</span></div>
 <p>${local ? '5 terbaik' : 'Local top 5'} · ${local ? p.tour.text(levels[p.level]) : levels[p.level]}<br>${p.bests[p.level].map(time).join(' · ')}</p>
 ${button('start', 'Retry', 'primary')}<div class="buttons">${button('garage', 'Garage')}${button('menu', 'Menu')}${exit}</div>`
}
function hud() {
  const hold = (k, l) => `<button data-hold="${k}" aria-label="${k}">${l}</button>`
  return `<canvas class="dial" width="300" height="300"></canvas>
 <div class="board sheet"><strong></strong><div></div><canvas width="258" height="165"></canvas></div>
 <div class="tools">${button('pause', 'Pause')}${button('cam', 'Cam')}${button('reset', 'Reset')}${button('mute', 'Mute')}</div>
 <div class="signal" role="status"></div>
 <div class="leftpad">${hold('left', '<svg class="tri" viewBox="0 0 24 24" aria-hidden="true"><polygon points="18,4 5,12 18,20"/></svg>')}${hold('right', '<svg class="tri" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6,4 19,12 6,20"/></svg>')}</div>
 <div class="rightpad">${hold('boost', 'Bolt')}${hold('brake', 'Stop')}${hold('gas', 'Go')}</div>`
}
export function panel(state, p, r) {
  if (state === 'running') return hud()
  const menu = state === 'menu',
    aside = menu || state === 'garage'
  let body
  if (menu)
    body = `<h1><i></i> Mini 4WD <em>Pencil Racing</em></h1>
 <div class="course">MELATI CIRCUIT &nbsp; / &nbsp; 3.85 KM × 3</div>
 ${select(p, 'shell', 'Racer', names)}${difficulty(p)}${start}
 <div class="buttons">${button('garage', 'Garage')}${button('help', 'How to Play')}</div>
 <div class="buttons">${sound(p)}${exit}</div>`
  if (menu && p.tour)
    body = `<h1>Balap Bajaj<em>Jakarta • 2005</em></h1>
  <div class="course">PIALA JAKARTA &nbsp; / &nbsp; 3.85 KM × 3</div>
  ${p.tour.cat ? '<small>' + (p.tour.en ? 'Your cat waits at the stand.' : 'Kucing menunggu di pangkalan.') + '</small>' : ''}${p.tour.picker(false)}${difficulty(p)}${start}
  <div class="buttons">${button('garage', 'Garage')}${button('help', 'How to Play')}</div>
  <div class="buttons">${sound(p)}${exit}</div>`
  if (state === 'garage') body = garage(p)
  if (state === 'help')
    body = `<h2>How to Play</h2><p>Race three laps. Steer into bends, ease off before hairpins and stay on the graphite. Clean driving recharges Bolt. The yellow gauge shows charge, P1–P7 is motor power. Speeds are arcade equivalents.</p>
 <p>W A S D or arrows to drive · Hold brake to reverse · Space for Bolt · C camera · T recover · R restart · Esc pause · M sound</p>
 <p>Pad — steer with left stick, RT gas, LT brake, LB camera, RB Bolt, Start pause, A confirm, B back.</p>${settings(p)}${button('menu', 'Done', 'primary')}`
  if (state === 'help' && p.tour)
    body = `<h2>How to Play</h2><p>${p.tour.en ? 'Beat two rivals over three laps. Brake before the turn and boost on the straights. Stay on the road to recharge. Speeds are arcade equivalents.' : 'Kalahkan dua lawan dalam tiga lap. Rem sebelum menikung dan pakai nitro di jalan lurus. Tetap di aspal untuk mengisi nitro. Angka kecepatan memakai skala arkade.'}</p>
  <p>${p.tour.en ? 'WASD or arrows • Space boost • C camera • T reset • Esc pause' : 'WASD atau panah • Spasi nitro • C kamera • T pulihkan • Esc jeda'}</p>
  ${settings(p)}${button('menu', 'Done', 'primary')}`
  if (state === 'paused')
    body = `<h2>Pit stop</h2>${button('resume', 'Resume', 'primary')}${settings(p)}
 <div class="buttons">${button('restart', 'Restart')}${sound(p)}</div><div class="buttons">${button('menu', 'Menu')}${exit}</div>`
  if (state === 'confirm')
    body = '<h2>Restart race?</h2>' + button('start', 'Restart', 'primary') + button('resume', 'Cancel')
  if (state === 'results') body = results(p, r)
  return `<div class="sheet card ${aside ? 'side' : ''}">${body}</div>`
}
export function dashboard(el, p) {
  const dial = el.querySelector('.dial').getContext('2d'),
    map = el.querySelector('.board canvas').getContext('2d')
  const text = el.querySelector('.board strong'),
    lap = el.querySelector('.board div'),
    msg = el.querySelector('.signal')
  const path = new Path2D()
  const x = (v) => 123 + v.x * (p.tour ? 0.199 : 0.212),
    y = (v) => 85 + v.z * (p.tour ? 0.18 : 0.212)
  for (const n of nodes) path.lineTo(x(n.p), y(n.p))
  path.closePath()
  const ink = p.tour ? '#114945' : '#252534',
    red = '#d02237'
  function circle(g, x, y, r, c) {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
  }
  function ring(r, a, b, w, c) {
    dial.beginPath()
    dial.arc(150, 150, r, a, b)
    dial.lineWidth = w
    dial.strokeStyle = c
    dial.stroke()
  }
  return (r, notice) => {
    const c = r.cars[0],
      speed = Math.round(Math.abs(c.v) * 3.6)
    text.textContent =
      'POS ' + (order(r).indexOf(c) + 1) + '/3   LAP ' + Math.min(3, c.laps.length + 1) + '/3'
    lap.textContent =
      time(Math.max(0.01, r.time - c.last)) + '  ·  Best ' + (c.laps.length ? time(Math.min(...c.laps)) : '—')
    map.clearRect(0, 0, 258, 165)
    map.lineJoin = 'round'
    for (const [color, width] of [
      [ink, 10],
      ['#ede8dc', 5],
    ]) {
      map.lineWidth = width
      map.strokeStyle = color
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
    const message =
      r.time < 0
        ? '●'.repeat(clamp(1 + Math.floor((3 + r.time) / 0.6), 1, 5)).padEnd(5, '○')
        : r.time < 0.86
          ? 'GO!'
          : c.finish
            ? 'Finish!'
            : notice || (c.v < -1 ? 'Wrong way' : Math.abs(c.d) > 10 ? 'Off track' : c.boost ? 'BOLT!' : '')
    const shown = p.tour ? p.tour.text(message) : message
    if (msg.textContent !== shown) msg.textContent = shown
    el.querySelector('[data-do=mute]').textContent = p.tour
      ? p.tour.text(p.mute ? 'Unmute' : 'Mute')
      : p.mute
        ? 'Unmute'
        : 'Mute'
    el.querySelector('[data-hold=boost]').classList.toggle('charged', c.charge >= 1)
  }
}
