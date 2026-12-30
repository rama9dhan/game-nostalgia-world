import { games } from './registry.js'
const surface = document.querySelector('#runtime')
// Pre-fetch only the shell and the next likely module. Loading a script here
// must never execute any legacy code or create a hidden game session.
const warmed = new Set()
const deps = {
  gasing: ['kelereng'],
  botol: ['kaleng', 'air'],
  gelang: ['kaleng', 'air'],
  wadah: ['kaleng'],
  billiard: ['karambol'],
  domino: ['remi'],
  ulartangga: ['sos'],
}
export function warm(id) {
  if (navigator.onLine === false || navigator.connection?.saveData) return
  const paths = [
    'index.html?v=253w3',
    'css/styles.css?v=253w3',
    'js/core.js?v=253w3',
    'js/kura.js?v=253w3',
    'js/manga-fx.js?v=253w3',
    'bridge.js?v=253w3',
    'isolate.js?v=253w3',
  ]
  if (id && games.some((g) => g.id === id))
    paths.push(...[...(deps[id] || []), id].map((k) => 'js/games/' + k + '.js?v=253w3'))
  for (const file of paths) {
    if (warmed.has(file)) continue
    warmed.add(file)
    const hint = document.createElement('link')
    hint.rel = 'prefetch'
    hint.href = '/legacy/' + file
    hint.onerror = () => warmed.delete(file)
    document.head.append(hint)
  }
}
let session
export function playing() {
  return Boolean(session)
}
export function launch(id, options, world, done, ready) {
  const game = games.find((g) => g.id === id)
  if (!game || session) return
  const en = options.lang === 'en'
  const label = world
    ? en
      ? 'Back to World'
      : 'Kembali ke Dunia'
    : en
      ? 'Back to Quick Play'
      : 'Kembali ke Quick Play'
  const sid = Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-')
  const frame = document.createElement('iframe')
  frame.title = game.title[+en]
  Object.assign(frame.dataset, { sid, id, menu: game.menu, options: JSON.stringify(options) })
  frame.src = '/legacy/index.html?v=253w3&g=' + encodeURIComponent(id)
  const s = (session = { frame, sid, id, phase: 'launching', done, ready })
  surface.hidden = false
  surface.innerHTML =
    '<header><button id="leave">‹ &nbsp;' +
    label +
    '</button><b>' +
    frame.title +
    '</b></header><section>' +
    (en ? 'Please wait..' : 'Tunggu ya..') +
    '</section>'
  surface.querySelector('#leave').onclick = leave
  s.fail = () => {
    if (session !== s || s.phase !== 'launching') return
    s.phase = 'error'
    frame.remove()
    const panel = surface.querySelector('section')
    panel.innerHTML =
      (en ? 'Could not load game' : 'Gagal memuat permainan') +
      ' <button>' +
      (en ? 'Retry' : 'Coba lagi') +
      '</button>'
    panel.querySelector('button').onclick = () => {
      clearTimeout(s.timer)
      session = null
      launch(id, options, world, done, ready)
    }
  }
  s.timer = setTimeout(s.fail, 18000)
  surface.append(frame)
}
export function leave() {
  if (!session) return
  const s = session
  s.phase = 'exiting'
  clearTimeout(s.timer)
  surface.replaceChildren()
  surface.hidden = true
  session = null
  window.focus()
  s.done(s.won===true)
}
addEventListener('message', (e) => {
  const s = session,
    d = e.data
  if (
    !s ||
    e.origin !== location.origin ||
    e.source !== s.frame.contentWindow ||
    d?.sid !== s.sid ||
    d.id !== s.id
  )
    return
  if(d.type==='win'&&s.phase==='active')s.won=true
  else if (d.type === 'exit' && s.phase === 'active') leave()
  else if (d.type === 'error') s.fail()
  else if (d.type === 'ready' && s.phase === 'launching') {
    s.phase = 'active'
    clearTimeout(s.timer)
    surface.querySelector('section').remove()
    s.frame.focus()
    s.ready(s.id)
  }
})
