import {fields as plots} from './island.js'
import { zones, activities as games, tokoSpots } from './registry.js'
import {
  createElement,
  House, CarFront,
  Store,
  Tent,
  GraduationCap,
  Trees,
  Trophy,
  Joystick,
  ToyBrick,
  Waves,
  Wheat,
  Sprout,
} from 'lucide'
import { icon } from './menu.js'
import './map.css'

const pins = {
  metro:[CarFront,'Metro','Metro'],coaster:[Tent,'Rel','Rail'],balloons:[Tent,'Balon','Balloons'],
  bajaj: [CarFront,'Bajaj','Bajaj'],
  home: [House, 'Rumah', 'Home'],
  shop: [Store, 'Warung', 'Shop'],
  field: [Trophy, 'Lapangan', 'Field'],
  school: [GraduationCap, 'Sekolah', 'School'],
  post: [Tent, 'Pos ronda', 'Post'],
  toys: [ToyBrick, 'Mainan', 'Toys'],
  club: [Joystick, 'Hiburan', 'Arcade'],
  fair: [Tent, 'Pasar', 'Fair'],
  bridge: [Waves, 'Jembatan', 'Bridge'],
  garden: [Sprout, 'Kebun', 'Garden'],
  rice: [Wheat, 'Tepi Sungai', 'Riverbank'],
}
const X = (x) => (x + 23) * 10,
  Y = (z) => (z + 8) * 10
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const xy = (x, z) => 'left:' + (X(x)+125) / 8.4 + '%;top:' + (Y(z)+76) / 5.8 + '%'
const pathOf = (path) => path.map(([x, z]) => X(x) + ',' + Y(z)).join(' ')
function drawing() {
  const field = plots
    .map(
      ([x, z, w, d]) =>
        '<rect x="' +
        (X(x) - w * 5) +
        '" y="' +
        (Y(z) - d * 5) +
        '" width="' +
        w * 10 +
        '" height="' +
        d * 10 +
        '" rx="5" fill="url(#crop)" stroke="#f6dd87" stroke-width="3"/>',
    )
    .join('')
  const roofs = zones
    .filter((z) => !['field', 'fair'].includes(z.id))
    .concat([
      { x: 24, z: 0 },
      { x: 34, z: 0 },
    ])
    .map(({ x, z }) => '<use href="#roof" x="' + X(x) + '" y="' + Y(z - 4.17) + '"/>')
    .join('')
  const forest=[[-19,-2],[-9,-2],[-18,14],[19,1],[2.5,21.5],[19,22],[31,29],[24,32],[22,1],
   [-24,1],[-24,14],[-24,27],[-9,-9.7],[1,-10],[18,-10],[35,-10],[40,10],[39,22],[29,36],[10,36],[-10,36]]
    .map(([x,z])=>'<use href="#tree" transform="translate('+X(x)+' '+Y(z)+') scale(.83)"/>').join('')
  return `<svg class="cartography" viewBox="-125 -76 840 580" aria-hidden="true">
    <defs>
      <pattern id="crop" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
        <rect width="9" height="9" fill="#a9bd61"/><path d="M2 0V9" stroke="#7e9c4a" stroke-width="3"/>
      </pattern>
      <pattern id="lawn" width="51" height="36" patternUnits="userSpaceOnUse">
        <rect width="51" height="36" fill="#c7cf90"/>
        <path d="M8 6l3 4 2-5 M37 24l2 4 3-4" fill="none" stroke="#a3b975" stroke-width="2"/>
      </pattern>
      <g id="tree"><ellipse rx="14" ry="11" cy="4" fill="#708855"/>
      <circle r="12" cy="-2" fill="#4e8960"/><circle r="9" cx="-3" cy="-5" fill="#76a460"/>
      <circle r="5" cx="-5" cy="-7" fill="#94b865"/></g>
      <g id="roof">
        <rect x="-46" y="-20" width="92" height="49" rx="5" fill="#805936" opacity=".31"/>
        <rect x="-47" y="-21" width="94" height="43" rx="4" fill="#a1543b" stroke="#fff3d1" stroke-width="3"/>
        <path d="M-46-20H46L32 0H-32Z" fill="#dc8958"/><path d="M-46-19L-31 0 -46 20M46-19L31 0 46 20" fill="#bd694a"/>
        <path d="M-33 0H33" stroke="#ffbc80" stroke-width="3"/>
      </g>
      <path id="roads" d="M-1 127H615 M-1 257H615 M-2 387H615 M160 0V430 M300 0V430 M480 120V337 M580 120V257"/>
    </defs>
    <rect x="-125" y="-76" width="840" height="580" fill="#409aa7"/>
    <rect x="-39" y="-56" width="710" height="538" rx="82" fill="#f5dfac" stroke="#9eddda" stroke-width="14"/>
    <rect x="-4" y="-14" width="636" height="457" rx="57" fill="url(#lawn)" stroke="#eed599" stroke-width="6"/>
    <path d="M-102 257H-16" stroke="#995931" stroke-width="27" />
    <path d="M-100 257H-16" stroke="#dc9857" stroke-width="24" stroke-dasharray="10 2"/>
    <g fill="#dfd098">${[0, 13, 26].map((z) => [-14, 0, 14].map((x) => '<rect x="' + (X(x) - 53) + '" y="' + (Y(z) - 51) + '" width="106" height="99" rx="16"/>').join('')).join('')}</g>
    ${field}
    <use href="#roads" stroke="#c4a873" stroke-width="25"/><use href="#roads" stroke="#f6e2ae" stroke-width="21"/>
    <path d="M319 152H620" stroke="#8ba790" stroke-width="22"/><path d="M319 152H620" stroke="#6fb1ba" stroke-width="16"/>
    <path d="M323 150H620" stroke="#d7f1dd" stroke-width="2" stroke-dasharray="15 7 4 11"/>
    ${[16, 25, 35].map((x) => '<rect x="' + (X(x) - 10) + '" y="139" width="20" height="26" fill="#bc8d5f" stroke="#845334" stroke-width="3"/>').join('')}
    ${roofs}
    <rect x="184" y="174" width="92" height="61" rx="4" fill="#99b56c" stroke="#f4eab3" stroke-width="3"/>
    <path d="M230 174V235" stroke="#f4eab3" stroke-width="2"/><circle cx="230" cy="205" r="14" fill="none" stroke="#f4eab3" stroke-width="2"/>
    ${repeat(6, (i) => '<path d="M' + (175 + i * 18) + ' 326l10-23 9 23v11h-19z" fill="' + (i % 2 ? '#dc7554' : '#ffedbb') + '"/>')}
    ${repeat(4, (i) => '<rect x="' + [446, 459, 494, 507][i] + '" y="278" width="10" height="59" fill="url(#crop)"/>')}
    ${forest}
    <polyline id="traced" fill="none" stroke="#924428" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 8"/>
  </svg>`
}
function locations(world) {
  return [world.station,games.find(g=>g.id==="metro"),...world.visits.filter(o=>o.id==="coaster"||o.id==="balloons"),...zones, ...world.landmarks]
}
function targets(place) {
  // Bajaj has a dedicated pin. Keep landmark-only trips available alongside games.
  const matches = games.filter((g) => g.zone === place.id && g.id !== 'bajaj'&&g.id!=='metro')
  if (place.id === 'toys') matches.push(...tokoSpots)
  return place.spots ? matches : [...matches, place]
}
export function mapPanel(world, instant, t) {
  const p = world.position()
  const gearBusy = world.hasCat
  const carrying = world.props.some((o) => o.active && o.type === 'carry')
  const links = (items, blocked) =>
    items
      .map((o) => {
        if (o.active || blocked) return '<span>' + (o.active ? 'Aktif · ' : '') + t(o.title) + '</span>'
        return (
          '<button data-object="' +
          o.id +
          '">' +
          icon(o.kind === 'prop' ? 'play' : o.id) +
          t(o.title) +
          '<span>›</span></button>'
        )
      })
      .join('')
  const help = carrying
    ? t(['Berdiri dulu sebelum berpindah.', 'Stand up before moving.'])
    : gearBusy
      ? t(['Taruh kucing dulu.', 'Put down the cat first.'])
      : ''
  const markers = locations(world)
    .map(({ id, x, z, title }) => {
      const [shape, idn, en] = pins[id]
      const marker = id==='metro'?[23.9,12.85]:
        id === 'bridge' ? [26, 7.24] : id === 'garden' ? [25, 23] : id === 'rice' ? [30, 13] : [x, z - 0.7]
      return (
        '<button data-pin="' +
        id +
        '" aria-pressed="false" aria-label="' +
        t(title) +
        '" style="' +
        xy(...marker) +
        '"><i>' +
        createElement(shape).outerHTML +
        '</i><b>' +
        t([idn, en]) +
        '</b></button>'
      )
    })
    .join('')
  return `<div class="atlas"><div class="paper">
    <div class="plan">${drawing()}${markers}${world.gear
      .filter((o) => !o.active)
      .map((o) => '<span class="map-gear" style="' + xy(o.x, o.z) + '">' + icon(o.kind) + '</span>')
      .join('')}
    <span id="here" style="${xy(p.x, p.z)};--turn:${Math.PI + p.cameraYaw}rad"></span>
    </div>
    <div class="legend"><span>● &nbsp;${t(['Posisimu', 'You'])}</span>
    <label class="travel"><input id="jump" type="checkbox" ${instant ? 'checked' : ''}>${t('jump')}</label></div>
    </div>
    <div class="directory"><div class="maphead">${t(['Ketuk tempat untuk melihat rute', 'Select a place to see the route'])}</div>
    <div id="districts">
      <section class="gear-links"><strong>${t(['Jelajah Nostalgia','Explore Nostalgia'])}</strong>${links(world.visits,false)}</section>
      ${world.gear.length ? `<section class="gear-links">
        <strong>${t(['Kucing & teman', 'Cat & friends'])}</strong>
        ${carrying ? help : ''}${links(world.gear, carrying)}
      </section>` : ''}
      <section class="gear-links">
        <details>
          <summary>${t(['Benda di kampung', 'Around the village'])}</summary>
          ${help}${links(world.props, carrying || gearBusy)}
        </details>
      </section>${locations(world)
        .map(
          (place) =>
            '<section data-area="' +
            place.id +
            '"><strong>' +
            t(place.title) +
            '</strong>' +
            targets(place)
              .map((g) => '<button data-route="' + (g.routeId || g.id) + '">' + t(g.title) + '<span>›</span></button>')
              .join('') +
            '</section>',
        )
        .join('')}</div></div></div>`
}
export function selectPin(world, id, t) {
  const area = locations(world).find((z) => z.id === id)
  const group = document.querySelector('[data-area="' + id + '"]')
  const places = document.querySelector('#districts')
  const already = group.classList.contains('chosen')
  document
    .querySelectorAll('[data-pin]')
    .forEach((b) => b.setAttribute('aria-pressed', String(!already && b.dataset.pin === id)))
  document
    .querySelectorAll('[data-area]')
    .forEach((b) => b.classList.toggle('chosen', !already && group === b))
  const route = already ? [] : world.trace(targets(area)[0])
  document.querySelector('#traced').setAttribute('points', pathOf(route))
  places.classList.toggle('selected', !already)
  places.scrollTop = 0
  document.querySelector('.maphead').textContent = already
    ? t(['Ketuk tempat untuk melihat rute', 'Select a place to see the route'])
    : t(['Pilih tujuan di ', 'Choose a stop in ']) + t(area.title)
}
