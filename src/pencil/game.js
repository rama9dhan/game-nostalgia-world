import './pencil.css'
import { selectCourse } from './track.js'
import { load, save, stock, parts, color } from './setup.js'
import { tick, race, dt, recover, order } from './race.js'
import { dashboard, panel } from './ui.js'
import { view } from './view.js'
import { controls } from './input.js'
import { audio } from './audio.js'
import { createMangaFX } from './manga.js'

export function mount(root, opt, exit, win, tour) {
  const life = new AbortController(),
    { signal } = life
  selectCourse(tour?.course)
  const p = load(opt.quality, matchMedia('(prefers-reduced-motion: reduce)').matches, tour?.key)
  Object.defineProperty(p, 'tour', { value: tour })
  let boardStarted = 0,
    boarded = false
  if (tour) p.shell = 0
  let r = race(p),
    state,
    mode = 0,
    angle = 2.4,
    zoom = 1,
    drag = null,
    tilt = 0.47,
    raf = 0,
    acc = 0,
    last = 0,
    hud,
    notice = '',
    until = 0,
    hudTime = 0
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/pencil-worker.js').catch(() => {})
  }
  root.replaceChildren()
  const scene = view(root, p, signal, lost)
  const manga = createMangaFX(root, tour ? tour.en : opt.lang === 'en')
  const pages = document.createElement('div')
  root.append(pages)
  const sound = audio(opt, p)
  const input = controls(root, signal, action, sound.unlock)
  const stats = new URLSearchParams(location.search).has('stats')
  const samples = []
  function set(next) {
    state = next
    root.style.opacity = next === 'boarding' ? '0' : '1'
    root.dataset.phase = state
    if (state === 'boarding') {
      pages.replaceChildren()
      input.clear()
      boardStarted = performance.now()
      return
    }
    input.clear()
    if (next !== 'running') manga.clear()
    sound.update(r, state === 'running')
    pages.className =
      'pages' +
      (p.touch || navigator.maxTouchPoints || matchMedia('(pointer:coarse)').matches ? ' touch' : '')
    pages.innerHTML = panel(next, p, r)
    tour?.translate(pages)
    if (next === 'running') {
      hud = dashboard(pages, p)
      hud(r, '')
    }
    root.focus({ preventScroll: true })
    last = 0
  }
  function back() {
    if (state === 'boarding') return exit()
    if (state === 'running') set('paused')
    else if (state === 'paused' || state === 'confirm') set('running')
    else if (state === 'menu' || state === 'lost') exit()
    else set('menu')
  }
  function action(k) {
    if (signal.aborted || (state === 'lost' && !['back', 'exit'].includes(k))) return
    if (k === 'back') return back()
    if (state === 'boarding') return
    if (k === 'exit') return exit()
    if (k === 'accept')
      k =
        state === 'menu' || state === 'results' || state === 'confirm' || state === 'garage'
          ? 'start'
          : state === 'paused'
            ? 'resume'
            : ''
    if (k === 'mute') {
      p.mute = 1 - p.mute
      save(p)
      if (!p.mute) sound.unlock()
      sound.update(r, state === 'running')
      if (state !== 'running') set(state)
    } else if (k === 'start' && state !== 'running') {
      r = race(p)
      acc = 0
      notice = ''
      mode = 0
      if (tour && !boarded) {
        set('boarding')
        return
      }
      set('running')
      sound.beep(false)
    } else if (k === 'pause' && ['running', 'paused'].includes(state)) back()
    else if (k === 'resume') set('running')
    else if (k === 'restart' && ['running', 'paused'].includes(state)) set('confirm')
    else if (['menu', 'help', 'garage'].includes(k)) {
      zoom = 1
      angle = 2.4
      tilt = 0.47
      set(k)
    } else if (k === 'cam' && state === 'running') {
      mode = (mode + 1) % 3
      notice = ['Chase', 'Onboard', 'Bumper'][mode]
      until = r.time + 1.2
    } else if (k === 'reset' && state === 'running' && r.time >= 0) recover(r.cars[0])
    else if (k === 'turn') angle += Math.PI / 3
    else if (k === 'zoom') zoom = zoom === 1 ? 0.78 : zoom < 1 ? 1.25 : 1
    else if (k === 'stock') {
      Object.assign(p, stock)
      tour?.reset()
      scene.rebuild()
      save(p)
      set(state)
    } else if (k?.startsWith('level') && state === 'menu') {
      p.level = Number(k.at(-1))
      save(p)
      set(state)
    }
  }
  pages.onclick = (e) => {
    const k = e.target.closest('[data-do]')?.dataset.do
    if (k) {
      sound.unlock()
      action(k)
    }
  }
  pages.onchange = (e) => {
    const k = e.target.dataset.part
    if (tour && e.target.dataset.skin !== undefined) {
      tour.choose(e.target.value)
      scene.rebuild()
      set(state)
      return
    }
    if (!k) return
    p[k] = Number(e.target.value)
    save(p)
    if (parts[k]) {
      scene.rebuild()
      if (state === 'garage') {
        const top = pages.firstElementChild.scrollTop
        set(state)
        pages.firstElementChild.scrollTop = top
        pages.querySelector('[data-tip]').textContent =
          tour && !tour.en
            ? 'Perubahan dibanding setelan standar'
            : tour && k === 'roller'
              ? 'Extra bumper guards reduce wall friction.'
              : parts[k][2]
        pages.querySelector('[data-part=' + k + ']').focus({ preventScroll: true })
      }
    }
    if (k === 'quality') {
      scene.resize()
      dirty = true
    }
  }
  if (tour)
    pages.oninput = (e) => {
      if (e.target.dataset.paint !== undefined) {
        tour.tint(+e.target.dataset.paint, e.target.value)
        scene.paint()
      }
    }
  const canvas = scene.canvas
  canvas.onpointerdown = (e) => {
    if (state !== 'garage') return
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
  }
  canvas.onpointermove = (e) => {
    if (drag === null) return
    angle += (e.clientX - drag[0]) * 0.014
    tilt = Math.min(1.15, Math.max(-0.46, tilt + (e.clientY - drag[1]) * 0.006))
    drag = [e.clientX, e.clientY]
  }
  canvas.onlostpointercapture = () => (drag = null)
  canvas.onwheel = (e) => {
    if (state === 'garage') zoom = Math.min(1.4, Math.max(0.74, zoom + e.deltaY * 0.001))
  }
  function interrupt() {
    if (state === 'running') set('paused')
    input.clear()
    last = 0
  }
  window.addEventListener('blur', interrupt, { signal })
  window.addEventListener('pagehide', interrupt, { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) interrupt()
    },
    { signal },
  )
  function lost(e) {
    e.preventDefault()
    interrupt()
    state = 'lost'
    cancelAnimationFrame(raf)
    pages.innerHTML =
      '<div class="sheet card">Graphics context lost. Reopen Mini 4WD to retry.<button data-do="exit">Back to World</button></div>'
  }
  function frame(now) {
    input.poll()
    if (signal.aborted) return
    if (state === 'boarding') {
      const fraction = p.motion ? 1 : Math.min(1, Math.max(0, (now - boardStarted) / 950))
      tour.board(fraction)
      if (fraction === 1) {
        boarded = true
        set('running')
        sound.beep(false)
      }
      raf = requestAnimationFrame(frame)
      return
    }
    const elapsed = last ? Math.max(0, (now - last) * 0.001) : 0
    last = now
    const delta = Math.min(elapsed, 0.2)
    const c = r.cars[0]
    if (state === 'running') {
      if (stats && elapsed) {
        samples.push(elapsed * 1000)
        if (samples.length > 240) samples.shift()
      }
      acc += delta
      const cmd = input.read(p)
      while (acc >= dt) {
        const before = r.time
        tick(r, cmd)
        if (r.events && r.events.length) {
          const accent = tour ? tour.color(0) : color(c.setup)
          for (const ev of r.events) {
            if (ev.type === 'clash') manga.clash(ev.side, ev.power, accent)
            else if (ev.type === 'wall') manga.wall(ev.side, accent)
            else if (ev.type === 'boost') manga.boost(accent, tour ? (tour.en ? 'NITRO!!' : 'NGEBUT!!') : 'BOLT!!')
          }
          r.events.length = 0
        }
        acc -= dt
        if (before < 0 && Math.floor(before / 0.6) !== Math.floor(r.time / 0.6)) sound.beep(r.time >= 0)
        if (c.finish && (r.time > c.finish + 3 || r.cars.every((x) => x.finish))) {
          if (order(r)[0] === c) win()
          p.bests[p.level] = [...p.bests[p.level], c.finish].sort((a, b) => a - b).slice(0, 5)
          save(p)
          set('results')
          break
        }
      }
      if (state === 'running' && now - hudTime > 42) {
        hud(r, r.time < until ? notice : '')
        hudTime = now
      }
      sound.update(r, state === 'running')
    }
    const frozen = ['paused', 'confirm', 'results'].includes(state)
    if (!document.hidden && (!frozen || !elapsed || dirty)) {
      const accentCol = tour ? tour.color(0) : color(c.setup)
      const shake = state === 'running' ? manga.draw(frozen ? 0 : delta, Math.min(1, Math.abs(c.v) / 88), c.boost > 0, accentCol, !!p.motion) : 0
      scene.draw(frozen ? 0 : delta, state, r, mode, angle, zoom, acc / dt, tilt, shake)
      dirty = false
    }
    raf = requestAnimationFrame(frame)
  }
  let dirty = true
  window.addEventListener('resize', () => (dirty = true), { signal })
  if (stats)
    window.pencilStats = () => ({
      state,
      mode,
      time: r.time,
      cars: r.cars,
      settings: p,
      samples,
      draw: scene.info(),
      sound: sound.state(),
      controls: input.read(p),
    })
  set('menu')
  raf = requestAnimationFrame(frame)
  return {
    back,
    dispose() {
      state = 'disposed'
      life.abort()
      cancelAnimationFrame(raf)
      sound.dispose()
      manga.dispose()
      scene.dispose()
      canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = canvas.onwheel = null
      pages.oninput = pages.onclick = pages.onchange = null
      pages.replaceChildren()
      if (stats) delete window.pencilStats
    },
  }
}
