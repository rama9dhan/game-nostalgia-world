import {tr} from '../island-language.js'
import './pencil.css'
import { selectCourse, nostalgia, MAPS } from './track.js'
import {
  load, save, stock, parts, color,
  CAMPAIGN, MINI_SKINS, BAJAJ_SKINS, UPGRADES,
} from './setup.js'
import { tick, race, dt, recover, order } from './race.js'
import { dashboard, panel } from './ui.js'
import { view } from './view.js'
import { controls } from './input.js'
import { audio } from './audio.js'
import { createMangaFX } from './manga.js'

export function mount(root, opt, exit, win, tour, model) {
  const life = new AbortController(),
    { signal } = life
  selectCourse(tour?.course)
  const p = load(opt.quality, matchMedia('(prefers-reduced-motion: reduce)').matches, tour?.key)
  Object.defineProperty(p, 'tour', { value: tour })
  Object.defineProperty(p, 'lang', { value: opt.lang || 'id', writable: true })
  Object.defineProperty(p, 'fromTitle', { value: !!opt.fromTitle })
  if (opt.master === 0) p.mute = 1
  let boardStarted = 0,
    boarded = false,
    currentMapIdx = 0

  if (p.hubTab === 'daily') p.hubTab = 'levels'
  if (p.mode === 'daily') p.mode = 'campaign'
  function getActiveMapIdx() {
    if (p.mode === 'endless') return (p.endlessMap || 0) % MAPS.length
    const lv = CAMPAIGN[Math.max(0, Math.min(CAMPAIGN.length - 1, (p.campaignLevel || 1) - 1))]
    return lv.mapIdx
  }

  function applySkinToVehicle(skinId) {
    if (tour) {
      const s = BAJAJ_SKINS.find((x) => x.id === skinId)
      if (!s) return
      if (s.customColors) {
        tour.choose('oranye-klasik')
        s.customColors.forEach((hex, idx) => tour.tint(idx, hex))
      } else {
        tour.choose(s.id)
      }
    } else {
      const s = MINI_SKINS.find((x) => x.id === skinId)
      if (!s) return
      p.shell = s.shell
      p.paint = s.paint
      p.rim = s.rim
    }
  }

  if (tour) p.shell = 0
  if (p.equippedSkin) applySkinToVehicle(p.equippedSkin)

  currentMapIdx = getActiveMapIdx()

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
  const scene = view(root, p, signal, lost, model)
  scene.setAtmosphere(MAPS[currentMapIdx])
  const manga = createMangaFX(root, tour ? tour.en : opt.lang === 'en')
  const pages = document.createElement('div')
  root.append(pages)
  const sound = audio(opt, p)
  const input = controls(root, signal, action, sound.unlock)
  const stats = new URLSearchParams(location.search).has('stats')
  const samples = []

  function switchMapIfNeeded(mapIdx) {
    const idx = ((mapIdx % MAPS.length) + MAPS.length) % MAPS.length
    if (idx === currentMapIdx) return
    currentMapIdx = idx
    scene.setAtmosphere(MAPS[idx])
  }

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
    if (next === 'running') {
      hud = dashboard(pages, p)
      hud(r, '')
    }
    root.focus({ preventScroll: true })
    last = 0
  }

  function finishRace(forcedEndless = false) {
    const c = r.cars[0]
    const table = order(r)
    const pos = table.indexOf(c) + 1
    let stars = pos === 1 ? 3 : pos === 2 ? 2 : 1
    let coins = 0
    let bonus = ''
    let nextLevel = null

    if (r.mode === 'endless') {
      const lapsDone = c.laps.length
      coins = lapsDone * 12 + (pos === 1 && lapsDone > 0 ? 15 : 0)
      if (lapsDone > (p.endlessBestLaps || 0)) p.endlessBestLaps = lapsDone
      p.coins = (p.coins || 0) + coins
      stars = lapsDone >= 3 ? 3 : lapsDone >= 1 ? 2 : 1
    } else {
      const lv = CAMPAIGN[Math.max(0, Math.min(CAMPAIGN.length - 1, (r.campaignLevel || 1) - 1))]
      const prevStars = Number(p.stars?.[lv.num] || 0)
      if (stars > prevStars) p.stars[lv.num] = stars
      coins = Math.round(lv.reward * (pos === 1 ? 1 : pos === 2 ? 0.65 : 0.4))
      if (pos <= 2 && lv.num >= (p.unlockedLevel || 1) && lv.num < CAMPAIGN.length) {
        p.unlockedLevel = lv.num + 1
      }
      if (lv.num < CAMPAIGN.length && lv.num + 1 <= p.unlockedLevel) nextLevel = lv.num + 1
      if (pos === 1) win()
      p.coins = (p.coins || 0) + coins
      if (r.targetLaps===lv.laps) p.bests[r.level] = [...p.bests[r.level], c.finish || r.time].sort((a, b) => a - b).slice(0, 5)
    }
    r.summary = { stars, coins, bonus, nextLevel }
    r.mapIdx = currentMapIdx
    save(p)
    sound.playWin(stars)
    set('results')
  }

  function startRace() {
    const mIdx = getActiveMapIdx()
    switchMapIfNeeded(mIdx)
    r = race(p)
    r.mapIdx = mIdx
    acc = 0
    notice = ''
    mode = 0
    boarded = true
    set('running')
    try { localStorage.setItem('gnw:racing-hints-seen', '1') } catch {}
    sound.beep(false)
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
          ? 'play:current'
          : state === 'paused'
            ? 'resume'
            : ''

    if (k === 'mute') {
      p.mute = 1 - p.mute
      save(p)
      if (!p.mute) sound.unlock()
      sound.update(r, state === 'running')
      set(state)
    } else if (k?.startsWith('tab:')) {
      p.hubTab = k.slice(4)
      if (p.hubTab === 'endless') p.mode = 'endless'
      else if (p.hubTab === 'levels') p.mode = 'campaign'
      switchMapIfNeeded(getActiveMapIdx())
      save(p)
      set('menu')
    } else if (k?.startsWith('picklvl:')) {
      const num = Number(k.slice(8))
      if (num >= 1 && num <= (p.unlockedLevel || 1)) {
        p.mode = 'campaign'
        p.campaignLevel = num
        switchMapIfNeeded(getActiveMapIdx())
        save(p)
        set('menu')
      }
    } else if (k?.startsWith('pickplay:')) {
      const num = Number(k.slice(9))
      p.mode = 'campaign'
      p.campaignLevel = Math.min(CAMPAIGN.length, num)
      save(p)
      startRace()
    } else if (k?.startsWith('emap:')) {
      p.mode = 'endless'
      p.endlessMap = Number(k.slice(5)) % MAPS.length
      switchMapIfNeeded(p.endlessMap)
      save(p)
      set('menu')
    } else if (k?.startsWith('play:')) {
      const m = k.slice(5)
      if (m === 'campaign' || m === 'endless') p.mode = m
      save(p)
      startRace()
    } else if (k?.startsWith('skin:')) {
      const sid = k.slice(5)
      const list = tour ? BAJAJ_SKINS : MINI_SKINS
      const item = list.find((x) => x.id === sid)
      if (!item) return
      const owned = item.cost === 0 || (p.ownedSkins || []).includes(sid)
      if (!owned) {
        if ((p.coins || 0) < item.cost) return
        p.coins -= item.cost
        p.ownedSkins = [...(p.ownedSkins || []), sid]
      }
      p.equippedSkin = sid
      applySkinToVehicle(sid)
      scene.rebuild()
      save(p)
      set('menu')
    } else if (k?.startsWith('up:')) {
      const uid = k.slice(3)
      const u = UPGRADES.find((x) => x.id === uid)
      if (!u) return
      const cur = p[uid] || 0
      if (cur >= u.max) return
      const cost = u.costs[cur]
      if ((p.coins || 0) < cost) return
      p.coins -= cost
      p[uid] = cur + 1
      save(p)
      set('menu')
    } else if (k === 'finish-endless' && state === 'paused') {
      finishRace(true)
    } else if (k === 'start' && state !== 'running') {
      startRace()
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
      notice = tour && !tour.en ? ['Belakang', 'Pengemudi', 'Depan'][mode] : ['Chase', 'Onboard', 'Bumper'][mode]
      until = r.time + 1.2
    } else if (k === 'reset' && ['running', 'paused'].includes(state) && r.time >= 0) {
      recover(r.cars[0])
      if (state === 'paused') set('running')
    } else if (k === 'turn') angle += Math.PI / 3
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

  let lastDoAt = 0
  pages.onclick = (e) => {
    const k = e.target.closest('[data-do]')?.dataset.do
    if (!k) return
    const now = performance.now()
    if (now - lastDoAt < 180) return
    lastDoAt = now
    sound.unlock()
    action(k)
  }
  pages.onpointerup = (e) => {
    const btn = e.target.closest('.hud-ico[data-do]')
    if (!btn) return
    const k = btn.dataset.do
    const now = performance.now()
    if (now - lastDoAt < 180) return
    lastDoAt = now
    sound.unlock()
    action(k)
  }
  pages.onchange = (e) => {
    const k = e.target.dataset.part
    if(!tour && e.target.matches('[data-laps],[data-lap-choice]')){
      const input=pages.querySelector('[data-laps]')
      const which=pages.querySelector('[data-lap-choice]')
      if(e.target===which){
        if(which.value==='custom'){input.focus();input.select();return}
        p.laps27=Number(which.value)
      }else{
        p.laps27=input.value===''?0:Math.max(1,Math.min(99,Math.round(input.valueAsNumber)||1))
        which.value=[0,1,3,5,10].includes(p.laps27)?String(p.laps27):'custom'
      }
      save(p)
      input.value=p.laps27||CAMPAIGN[p.campaignLevel-1].laps
      pages.querySelector('.gn-info-top span').textContent=input.value+' Lap'
      return
    }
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
    tilt = Math.min(0.95, Math.max(0.14, tilt + (e.clientY - drag[1]) * 0.006))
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
      '<div class="sheet card">'+tr('Tampilan terhenti. Buka ulang untuk mencoba lagi.','Graphics context lost. Reopen to retry.')+'<button data-do="exit">'+tr('Kembali ke Dunia','Back to World')+'</button></div>'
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
    const delta = Math.min(elapsed, 0.05)
    const c = r.cars[0]
    if (state === 'running') {
      if (stats && elapsed) {
        samples.push(elapsed * 1000)
        if (samples.length > 240) samples.shift()
      }
      acc = Math.min(acc + delta, dt * 3)
      const cmd = input.read(p)
      while (acc >= dt) {
        const before = r.time
        tick(r, cmd)
        if (r.events && r.events.length) {
          const accent = tour ? tour.color(0) : color(c.setup)
          for (const ev of r.events) {
            if (ev.type === 'clash') {
              manga.clash(ev.side, ev.power, accent)
              sound.playCrash(ev.power)
            } else if (ev.type === 'wall') {
              manga.wall(ev.side, accent)
              sound.playWall()
            } else if (ev.type === 'boost') {
              manga.boost(accent, tour ? (tour.en ? 'NITRO!!' : 'NGEBUT!!') : 'BOLT!!')
              sound.playBoost()
            } else if (ev.type === 'lap' && r.mode === 'endless') {
      notice = tr('+12 koin (Putaran '+ev.lap+')','+12 coins (Lap '+ev.lap+')')
              until = r.time + 1.8
              sound.beep(true)
            }
          }
          r.events.length = 0
        }
        acc -= dt
        if (before < 0 && Math.floor(before / 0.6) !== Math.floor(r.time / 0.6)) sound.beep(r.time >= 0)
        if (c.finish && (r.time > c.finish + 2.4 || r.cars.every((x) => x.finish))) {
          finishRace(false)
          break
        }
      }
      if (state === 'running' && now - hudTime > 66) {
        hud(r, r.time < until ? notice : '')
        hudTime = now
      }
      sound.update(r, state === 'running')
    }
    const frozen = ['paused', 'confirm', 'results'].includes(state)
    if (!document.hidden && (!frozen || !elapsed || dirty)) {
      const accentCol = tour ? tour.color(0) : color(c.setup)
      if (state === 'running') manga.draw(frozen ? 0 : delta, Math.min(1, Math.abs(c.v) / 88), c.boost > 0, accentCol, !!p.motion)
      scene.draw(frozen ? 0 : delta, state, r, mode, angle, zoom, Math.min(1, acc / dt), tilt)
      dirty = false
    }
    raf = requestAnimationFrame(frame)
  }
  let dirty = true
  window.addEventListener('resize', () => (dirty = true), { signal })
  if (stats)
    window.pencilStats = () => ({
      state, mode, targetLaps:r.targetLaps, difficulty:r.level, time: r.time, cars: r.cars, settings: p, samples,
      draw: scene.info(), sound: sound.state(), controls: input.read(p),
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
      pages.oninput = pages.onclick = pages.onpointerup = pages.onchange = null
      pages.replaceChildren()
      if (stats) delete window.pencilStats
    },
  }
}
