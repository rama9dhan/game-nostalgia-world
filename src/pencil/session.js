import {tr} from '../island-language.js'
import {preloadPlayer} from '../playerAsset.js'
import { loadRaceModel } from './race-model.js'

export function openPencil(opt, started, closed, tour) {
  const root = document.createElement('div'),
    focus = document.activeElement
  const hosts = [...document.querySelectorAll('#app,#hud')].filter((el) => !el.inert)
  hosts.forEach((el) => (el.inert = true))
  root.id = 'pencil'
  root.lang = tour ? opt.lang : 'en'
  if (tour) root.className = 'bajaj-prix'
  root.tabIndex = -1
  root.style.cssText =
    'position:fixed;inset:0;z-index:2000;background:#fff9e7;display:grid;place-items:center;color:#263047'
  document.body.append(root)
  root.focus()
  let game,
    disposed = false,
    won = false
  function finish() {
    if (disposed) return
    disposed = true
    game?.dispose()
    root.remove()
    hosts.forEach((el) => (el.inert = false))
    focus?.focus?.({ preventScroll: true })
    closed(won)
  }
  function message(msg) {
    root.innerHTML =
      '<div style="text-align:center"><p></p><button style="min-height:48px">'+tr('Kembali ke Dunia','Back to World')+'</button></div>'
    root.querySelector('p').textContent = msg
    root.querySelector('button').onclick = finish
  }
  message(tour?'Bajaj • Jakarta 2005…':tr('Mini 4WD • Menggambar sirkuit…','Mini 4WD • Sketching the circuit…'))
  Promise.all([
    import('./game.js'),
    loadRaceModel(!!tour),
    tour?preloadPlayer():null,
    tour?import('../diorama.js').then(m=>m.loadSet()):null,
  ])
    .then(([{ mount }, model]) => {
      if (disposed) return
      game = mount(root, opt, finish, () => (won = true), tour, model)
      started()
    })
    .catch((e) => {
      if (!disposed) {
        console.error(e)
    message(tr('Sirkuit gagal dibuka. Periksa WebGL 2 dan muat ulang.','Could not open the circuit. Check WebGL 2 and reload.'))
      }
    })
  return {
    finish,
    back() {
      game ? game.back() : finish()
    },
  }
}
