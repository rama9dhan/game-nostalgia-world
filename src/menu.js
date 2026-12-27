import {symbol} from './vectors.js'
import {
  createElement,
  Cat,
  Shirt,
  Compass,
  Camera, Smartphone,
  Clapperboard,
  Mountain,
  ScanFace,
  PersonStanding,
  Gamepad2,
  Settings,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  ChevronRight,
  Play,
  X,
  Pause,
  House,
  Map,
  MapPin,
  Hand,
  Search,
  Footprints,
  ArrowLeft,
} from 'lucide'
import { quickGames as games, gameAreas as zones } from './registry.js'
import { labels } from './labels.js'
export const icons = {
  cat: Cat,
  pet: Cat,
  avatar: Shirt,
  explore: Compass,
  camera: Camera,
  cinema: Clapperboard,
  wide: Mountain,
  follow: ScanFace,
  third: PersonStanding,
  quick: Gamepad2,
  settings: Settings,
  phone: Smartphone, sound: Volume2,
  mute: VolumeX,
  full: Maximize,
  mini: Minimize,
  next: ChevronRight,
  continue: Play,
  close: X,
  pause: Pause,
  title: House,
  map: Map,
  pin: MapPin,
  play: Hand,
  find: Search,
  go: Footprints,
  back: ArrowLeft,
}
export const icon = (k) => (icons[k] ? createElement(icons[k], { 'stroke-width': 2.6 }).outerHTML : '')
const logo = `<div class="mark"><div class="chapter"><i></i>KAMPUNG MELATI</div><h1>Game<br><em>Nostalgia</em></h1><div class="worldname">WORLD</div></div>`
export function menu(opt) {
  const en = +(opt.lang === 'en')
  const t = (k) => (Array.isArray(k) ? k[en] : labels[k]?.[en] || k)
  const btn = (k, cl = '', i = k, txt = t(k)) =>
    `<button data-act="${k}" class="${cl}" aria-label="${txt}">${icon(i)}${cl.includes('round') ? '' : `<span>${txt}</span>`}${cl.includes('wide') ? icon('next') : ''}</button>`
  const panel = (k, body) =>
    `<section class="shade"><article class="${k}" role="dialog" aria-modal="true" aria-labelledby="dlg-title-${k}"><header><h2 id="dlg-title-${k}">${icon(k)}${t(k)}</h2>${btn('close', 'round')}</header>${body}</article></section>`
  const select = (k, items) =>
    `<label>${t(k)}<select data-opt="${k}">${items.map(([v, n]) => `<option value="${v}" ${opt[k] === v ? 'selected' : ''}>${t(n)}</option>`).join('')}</select></label>`
  return {
    t,
    btn,
    panel,
    title: (saved) =>
      `<div class="cover"><div class="top">${btn('sound', 'round', opt.master ? 'sound' : 'mute')}${document.fullscreenEnabled ? btn('full', 'round', document.fullscreenElement ? 'mini' : 'full') : ''}</div><div class="stack">${logo}<nav>${saved ? btn('continue', 'wide green') : ''}${btn('explore', 'wide gold')}${btn('quick', 'wide')}${btn('settings', 'small')}</nav></div><small>3D Remaster</small></div>`,
    settings: () =>
      panel(
        'settings',
        '<div class="renderName">'+t(['Gaya render','Rendering style'])+'</div><div class="render-tabs" role="group" aria-label="Render">'+
        ['melati','cinema'].map((k,i)=>'<button data-render="'+k+'" aria-pressed="'+(opt.renderMode===k)+'">'+
        '<i></i><strong>'+(i?t(['Sinematik','Cinematic']):'Melati')+'</strong><small>'+
        (i?t(['Kamera rendah · Pantulan','Low angle · Reflections']):t(['Natural · Hangat','Natural · Warm']))+'</small></button>').join('')+'</div>'+
        select('lang', [
          ['id', 'Indonesia'],
          ['en', 'English'],
        ]) +
          select(
            'quality',
            ['low', 'mid', 'high'].map((v) => [v, v]),
          ) +
          select(
            'timeOfDay',
            ['auto', 'morning', 'noon', 'evening', 'night'].map((v) => [v, v]),
          ) +
          ['master', 'music', 'effects', 'ambient']
            .map(
              (k) =>
                `<label>${t(k)}<input type="range" data-opt="${k}" min="0" max="1" step=".05" value="${opt[k]}"></label>`,
            )
            .join('') +
          btn('reset', 'danger'),
      ),
    quick: (played = []) => {
      const done = Array.isArray(played) ? played.filter((id) => games.some((g) => g.id === id)).length : 0
      const prog = t([`${done} / ${games.length} permainan dicoba`, `${done} / ${games.length} games played`])
      const recentLbl = t(['Terakhir Dimainkan', 'Recently Played'])
      const clearLbl = t(['Hapus pencarian', 'Clear search'])
      return panel(
        'quick',
        `<div class="quick-progress">${prog}</div><div class="filters"><label>${icon('find')}<input id="query" aria-label="${t('find')}" placeholder="${t('find')}"><button type="button" id="clear-query" class="clear-btn" aria-label="${clearLbl}" hidden>×</button></label><select aria-label="${t('map')}" id="filter"><option value="">${t('all')}</option><option value="recent">${recentLbl}</option><option value="duo">${t('duo')}</option>${zones.map((z) => `<option value="${z.id}">${t(z.title)}</option>`).join('')}</select></div><div id="cards"></div>`,
      )
    },
    cards: (q, filter, recent = []) => {
      const recentSet = Array.isArray(recent) ? recent : []
      const list = games.filter(
        (g) =>
          (!filter ||
            (filter === 'recent'
              ? recentSet.includes(g.id)
              : filter === 'duo'
                ? g.duo
                : g.zone === filter)) &&
          g.title.join(' ').toLowerCase().includes(q.trim().toLowerCase()),
      )
      if (!list.length) {
        return `<div class="empty-state"><p>${t('none')}</p><button type="button" class="empty-reset" data-reset-filter>${t(['Reset Filter', 'Reset Filters'])}</button></div>`
      }
      return list
        .map(
          (g) =>
            `<button data-game="${g.id}" ${g.side?'data-side="'+g.id+'"':''}>${g.native ? '<em class="badge-3d">3D</em>' : ''}<img alt="" src="${g.img}"><span>${t(g.title)}</span></button>`,
        )
        .join('')
    },
  }
}
