import '@fontsource/nunito/latin-900.css'
import '@fontsource/titan-one/latin-400.css'
import './ui.css'
import { menu } from './menu.js'
import { launch, leave, playing } from './launcher.js'
import { games, zones } from './registry.js'
import { audio } from './audio.js'
import { valid } from './motion.js'
const defaults = { lang: 'id', quality: 'mid', master: 0.75, ambient: 0.6, effects: 0.8, music: 0.4 }
const key = 'gnw:world:1'
let data = {}
try {
  const raw = JSON.parse(localStorage.getItem(key))
  if (raw?.version === 1) data = raw
} catch {}
const opt = { ...defaults }
for (const k in defaults) {
  const v = data.options?.[k]
  if (
    k === 'lang'
      ? ['en', 'id'].includes(v)
      : k === 'quality'
        ? ['low', 'mid', 'high'].includes(v)
        : Number.isFinite(v) && v >= 0 && v <= 1
  )
    opt[k] = v
}
data = {
  version: 1,
  options: opt,
  position: data.position,
  visited: Array.isArray(data.visited) ? data.visited : [],
  recent: Array.isArray(data.recent) ? data.recent : [],
}
if (!valid(data.position)) data.position = null
const sound = audio(opt)
let instant = false
let stack = ['title'],
  world,
  active = false,
  target
let remembered = opt.master || 0.75
const app = document.getElementById('app'),
  screen = () => stack.at(-1)
let resetting = false
const save = () => {
  if (resetting) return
  if (active) data.position = world.position()
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}
function sync() {
  const go = active && !document.hidden && !playing() && screen() === 'world'
  if (go) world.resume()
  else if (!active) world?.hide()
  else world?.pause()
  if (active && !playing() && !document.hidden && ['world', 'dialog'].includes(screen())) sound.start()
  else sound.stop()
}
function refresh() {
  sync()
  const { t, btn, panel, title, settings, quick, cards } = menu(opt)
  document.documentElement.lang = opt.lang
  let html = active ? '' : title(data.position)
  switch (screen()) {
    case 'map':
      html += panel(
        'map',
        '<label class="travel"><input id="jump" type="checkbox" ' +
          (instant ? 'checked' : '') +
          '>' +
          t('jump') +
          '</label><div id="districts">' +
          [3, 0, 1, 4, 2, 5, 6, 7]
            .map((i) => {
              const z = zones[i]
              return (
                '<section>' +
                t(z.title) +
                games
                  .filter((g) => g.zone === z.id)
                  .map((g) => '<button data-route="' + g.id + '">' + t(g.title) + '</button>')
                  .join('') +
                '</section>'
              )
            })
            .join('') +
          '</div><p>' +
          t('walk') +
          ' · ' +
          t('village') +
          ' 2005</p>',
      )
      break
    case 'dialog':
      html += panel(target.name, '<p>' + t(target.line) + '</p>' + btn('go', 'gold') + btn('later'))
      break
    case 'settings':
      html += settings()
      break
    case 'quick':
      html += quick()
      break
    case 'pause':
      html += panel(
        'pause',
        '<div class="column">' +
          btn('continue', 'wide gold') +
          btn('quick', 'wide') +
          btn('settings', 'wide') +
          btn('title', 'wide') +
          '</div>',
      )
      break
    case 'reset':
    case 'start':
      html += panel(screen(), btn(screen() === 'reset' ? 'yes' : 'ok', 'gold') + btn('cancel'))
      break
    case 'error':
      html += panel('error', btn('retry', 'gold') + btn('quick'))
      break
    case 'loading':
      html += panel('loading', '')
      break
  }
  app.innerHTML = html
  if (screen() === 'quick') {
    const update = () =>
      (document.querySelector('#cards').innerHTML = cards(
        document.querySelector('#query').value,
        document.querySelector('#filter').value,
      ))
    document.querySelector('#query').oninput = document.querySelector('#filter').onchange = update
    update()
  }
}
function open(k) {
  if (k) {
    stack.push(k)
    refresh()
  }
}
function back() {
  if (playing()) return leave()
  if (screen() === 'world') return open('pause')
  if (stack.length > 1) stack.pop()
  refresh()
}
function startGame(id) {
  if (playing()) return
  if (screen() === 'dialog') {
    stack.pop()
    app.replaceChildren()
  }
  save()
  world?.pause()
  sound.stop()
  launch(id, opt, screen() === 'world', sync, (id) => {
    data.recent = [id, ...data.recent.filter((g) => g !== id)].slice(0, 24)
    save()
  })
}
app.onchange = (e) => {
  const k = e.target.dataset.opt
  if (!k || !(k in defaults)) return
  opt[k] = typeof opt[k] === 'string' ? e.target.value : Number(e.target.value)
  save()
  if (k === 'lang') refresh()
}
app.onclick = (e) => {
  const b = e.target.closest('button')
  if (!b || playing()) return
  if (screen() === 'title' && !history.state?.world) history.pushState({ world: true }, '')
  if (b.dataset.route) {
    instant = document.querySelector('#jump').checked
    if (world.walk(b.dataset.route, instant)) back()
    else b.textContent = menu(opt).t('blocked')
    return
  }
  if (b.dataset.game) return startGame(b.dataset.game)
  const k = b.dataset.act
  switch (k) {
    case 'sound':
      if (opt.master) {
        remembered = opt.master
        opt.master = 0
      } else opt.master = remembered
      save()
      refresh()
      break
    case 'full':
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => {})
      break
    case 'go':
      startGame(target.id)
      break
    case 'later':
    case 'close':
    case 'cancel':
      back()
      break
    case 'yes':
      resetting = true
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith('gnw:242:') || k === key)
          .forEach((k) => localStorage.removeItem(k))
      } catch {}
      try {
        Object.keys(sessionStorage)
          .filter((k) => k.startsWith('gnw:242:'))
          .forEach((k) => sessionStorage.removeItem(k))
      } catch {}
      location.reload()
      break
    case 'title':
      save()
      active = false
      stack = ['title']
      refresh()
      break
    case 'explore':
    case 'continue':
    case 'ok':
    case 'retry':
      begin(k)
      break
    default:
      open(k)
  }
}
app.oncontextmenu = (e) => {
  if (!e.target.matches('input')) e.preventDefault()
}
document.onfullscreenchange = () => {
  if (screen() === 'title') refresh()
}
refresh()

async function begin(k) {
  if (active && k === 'continue') return back()
  if (k === 'explore' && data.position) return open('start')
  stack = ['title', 'loading']
  refresh()
  sound.start()
  try {
    const mod = await import('./world.js')
    await document.fonts.ready
    if (screen() !== 'loading') return
    world ??= mod.createWorld(opt, {
      use(o) {
        target = o
        if (o.name) open('dialog')
        else startGame(o.id)
      },
      visit(id) {
        sound.setZone(id)
        if (!data.visited.includes(id)) data.visited.push(id)
      },
      open,
      step: sound.step,
    })
    active = true
    stack = ['world']
    world.start(k === 'continue' ? data.position : null)
    refresh()
    save()
  } catch (e) {
    console.error(e)
    active = false
    stack = ['title', 'error']
    refresh()
  }
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.repeat) {
    e.preventDefault()
    back()
  }
})
addEventListener('pagehide', () => {
  save()
  sound.stop()
  world?.pause()
})
addEventListener('pageshow', sync)
document.addEventListener('visibilitychange', () => {
  save()
  sync()
})
setInterval(() => {
  if (active && !playing()) save()
}, 3000)
if (!history.state?.world) history.replaceState({ base: true }, '')
addEventListener('popstate', () => {
  if (screen() !== 'title' || playing()) {
    history.pushState({ world: true }, '')
    back()
  }
})
export const metrics = () => world?.report()
