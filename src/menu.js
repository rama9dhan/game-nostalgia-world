import {
  createElement,
  Compass,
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
  MessageCircle,
  ArrowLeft,
} from 'lucide'
import { games, zones } from './registry.js'
import { labels } from './labels.js'
export const icons = {
  explore: Compass,
  quick: Gamepad2,
  settings: Settings,
  sound: Volume2,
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
  talk: MessageCircle,
  back: ArrowLeft,
}
export const icon = (k) => (icons[k] ? createElement(icons[k], { 'stroke-width': 2.6 }).outerHTML : '')
export const logo = `<svg class="logo" viewBox="0 0 600 310" role="img" aria-label="Game Nostalgia World">
<defs>
<linearGradient id="honey" x2="0" y2="1"><stop stop-color="#fff99b"/><stop offset=".45" stop-color="#ffdb47"/><stop offset="1" stop-color="#ff9925"/></linearGradient>
<path id="arc" d="M18 209 Q300 177 582 209"/>
<path id="star" d="M0 -18 Q2 -5 14 0 Q2 4 0 18 Q-3 4 -14 0 Q-3 -4 0 -18" fill="#ffdc52" stroke="#62321e" stroke-width="4"/>
<g id="type" text-anchor="middle" font-family="Titan One" stroke-linejoin="round"><text x="300" y="113" font-size="113">Game</text><text font-size="108" letter-spacing="-4"><textPath href="#arc" startOffset="50%" textLength="532" lengthAdjust="spacingAndGlyphs">Nostalgia</textPath></text></g>
</defs>
<g transform="rotate(-4 300 150)">
<use href="#type" stroke="#fff7da" stroke-width="34" y="6"/><use href="#type" stroke="#51261b" stroke-width="24" y="7"/><use href="#type" stroke="#60321d" stroke-width="20"/>
<use href="#type" fill="#dc7a23" y="5"/>
<text x="300" y="113" text-anchor="middle" font-family="Titan One" font-size="113" fill="#fffadb">Game</text>
<text font-size="108" letter-spacing="-4" text-anchor="middle" font-family="Titan One" fill="url(#honey)"><textPath href="#arc" startOffset="50%" textLength="532" lengthAdjust="spacingAndGlyphs">Nostalgia</textPath></text>
<g stroke="#50261e" stroke-width="7" stroke-linejoin="round">
<path d="M181 239L88 247 110 269 98 298 181 285 M419 238L512 246 490 268 502 297 419 284" fill="#168273"/>
<path d="M136 224Q300 201 464 224L454 284Q300 265 146 284Z" fill="#16a58a"/>
<path d="M143 230Q300 208 457 230" fill="none" stroke="#62d7a6" stroke-width="4"/></g>
<text x="305" y="263" text-anchor="middle" fill="#fffad8" font-family="Titan One" letter-spacing="8" font-size="47" stroke="#146053" stroke-width="6" paint-order="stroke">WORLD</text>
<use href="#star" x="105" y="80"/><use href="#star" x="498" y="71"/>
<g fill="#fff7bf"><circle cx="76" cy="105" r="6"/><circle cx="524" cy="99" r="6"/><circle cx="168" cy="251" r="6"/><circle cx="432" cy="251" r="6"/></g>
</g></svg>`
export function menu(opt) {
  const en = +(opt.lang === 'en')
  const t = (k) => (Array.isArray(k) ? k[en] : labels[k]?.[en] || k)
  const btn = (k, cl = '', i = k, txt = t(k)) =>
    `<button data-act="${k}" class="${cl}" aria-label="${txt}">${icon(i)}${cl.includes('round') ? '' : `<span>${txt}</span>`}${cl.includes('wide') ? icon('next') : ''}</button>`
  const panel = (k, body) =>
    `<section class="shade"><article class="${k}"><header><h2>${icon(k)}${t(k)}</h2>${btn('close', 'round')}</header>${body}</article></section>`
  const select = (k, items) =>
    `<label>${t(k)}<select data-opt="${k}">${items.map(([v, n]) => `<option value="${v}" ${opt[k] === v ? 'selected' : ''}>${t(n)}</option>`).join('')}</select></label>`
  return {
    t,
    btn,
    panel,
    title: (saved) =>
      `<div class="cover"><div class="top">${btn('sound', 'round', opt.master ? 'sound' : 'mute')}${document.fullscreenEnabled ? btn('full', 'round', document.fullscreenElement ? 'mini' : 'full') : ''}</div><div class="stack">${logo}<nav>${saved ? btn('continue', 'wide green') : ''}${btn('explore', 'wide gold')}${btn('quick', 'wide')}${btn('settings', 'small')}</nav></div><small>v0.1</small></div>`,
    settings: () =>
      panel(
        'settings',
        select('lang', [
          ['id', 'Indonesia'],
          ['en', 'English'],
        ]) +
          select(
            'quality',
            ['low', 'mid', 'high'].map((v) => [v, v]),
          ) +
          ['master', 'music', 'effects', 'ambient']
            .map(
              (k) =>
                `<label>${t(k)}<input type="range" data-opt="${k}" min="0" max="1" step=".05" value="${opt[k]}"></label>`,
            )
            .join('') +
          btn('reset', 'danger'),
      ),
    quick: () =>
      panel(
        'quick',
        `<div class="filters"><label>${icon('find')}<input id="query" placeholder="${t('find')}"></label><select aria-label="${t('map')}" id="filter"><option value="">${t('all')}</option><option value="duo">${t('duo')}</option>${zones.map((z) => `<option value="${z.id}">${t(z.title)}</option>`).join('')}</select></div><div id="cards"></div>`,
      ),
    cards: (q, filter) =>
      games
        .filter(
          (g) =>
            (!filter || (filter === 'duo' ? g.duo : g.zone === filter)) &&
            g.title.join(' ').toLowerCase().includes(q.trim().toLowerCase()),
        )
        .map(
          (g) =>
            `<button data-game="${g.id}"><img alt="" src="${g.img}"><span>${t(g.title)}</span></button>`,
        )
        .join('') || t('none'),
  }
}
