import { games } from './registry.js'
const surface = document.querySelector('#runtime')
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
  frame.src = '/legacy/index.html'
  const s = (session = { frame, sid, id, phase: 'launching', done, ready })
  surface.hidden = false
  surface.innerHTML =
    '<header><button id="leave">‹ &nbsp;' +
    label +
    '</button><b>' +
    frame.title +
    '</b></header><section>' +
    (en ? 'Loading…' : 'Memuat…') +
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
  s.done()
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
  if (d.type === 'exit' && s.phase === 'active') leave()
  else if (d.type === 'error') s.fail()
  else if (d.type === 'ready' && s.phase === 'launching') {
    s.phase = 'active'
    clearTimeout(s.timer)
    surface.querySelector('section').remove()
    s.frame.focus()
    s.ready(s.id)
  }
})
