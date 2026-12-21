import { playthings } from './playthings.js'
import * as T from 'three'
import { terrain, garden } from './land.js'
import { createPass } from './renderer.js'
import { cameraRig } from './camera.js'
import { evening } from './evening.js'
import { fields, landmarks } from './sawah.js'
import { loadArt } from './art.js'
export { loadArt }
import { details } from './details.js'
import { places } from './places.js'
import { companions } from './companions.js'
import { warm } from './launcher.js'
import { actor } from './actor.js'
import { spawn, lane, valid, streets, input } from './motion.js'
import { games, zones } from './registry.js'
import { residents } from './labels.js'
import { icon, menu } from './menu.js'
import { buildStoryWorld, storyProgress, chapters } from './story.js'
import { exprNames } from './wardrobe.js'
export function createWorld(opt, callbacks) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(47, 1, 0.052, 160)
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const canvas = renderer.domElement
  canvas.id = 'game'
  const hud = document.createElement('div')
  hud.id = 'hud'
  hud.innerHTML =
    '<div id="place">' +
    icon('pin') +
    '<span></span></div><button id="quest-pill" data-action="journal">' +
    icon('story') +
    '<span></span></button><div class="hudtop"><button class="round" data-action="journal">' +
    icon('journal') +
    '</button><button class="round" data-action="camera">' +
    icon('camera') +
    '</button><button class="round" data-action="map">' +
    icon('map') +
    '</button><button class="round" data-action="quick">' +
    icon('quick') +
    '</button><button class="round" data-action="pause">' +
    icon('pause') +
    '</button></div><div id="stick"><i></i></div><button id="action" class="round">' +
    icon('play') +
    '</button><button id="prompt"></button><button id="hint"></button>'
  document.body.prepend(canvas, hud)
  const $ = (s) => hud.querySelector(s),
    prompt = $('#prompt'),
    action = $('#action'),
    hint = $('#hint')
  const street = streets(),
    detail = [],
    solids = []
  function obstacle(x, z, w, h, d) {
    solids.push(new T.Box3(new T.Vector3(x - w / 2, -0.1, z - d / 2), new T.Vector3(x + w / 2, h, z + d / 2)))
  }
  function hide(g, r, h) {
    const { x, z } = g.position
    if (r < 1) obstacle(x, z, r * 2, h, r * 2)
    else {
      obstacle(x, z, r * 2 - 0.66, 3.37, 4.01)
      solids.push(new T.Box3(new T.Vector3(x - r, 2.65, z - 2.3), new T.Vector3(x + r, h, z + 3.96)))
    }
  }
  for (const g of games) if (g.zone === 'fair') obstacle(g.x, g.z, 2.8, 2.73, 1.29)
  obstacle(0, 23, 12, 3, 1)
  const sky = evening(scene, renderer),
    sun = sky.sun
  terrain(scene)
  garden(scene, street.block, hide, detail)
  places(scene, street.block, hide)
  const motion = details(scene, street.block)
  motion.push(fields(scene, street.block, detail))
  const actors = new T.Group()
  scene.add(actors)
  const gear = companions(actors, street)
  const toys = playthings(actors, street, callbacks.effect)
  for (const o of toys.items) {
    if (o.type === 'seat') obstacle(o.x, o.z, o.id === 'bench' ? 2 : 0.65, 0.96, 0.5)
    if (o.type === 'horn') obstacle(o.x, o.z, 1.8, 1.42, 0.73)
  }
  for (const box of solids) box.expandByScalar(0.055)
  let player = actor(actors, -1, opt.avatar),
    memory = actor(actors, -1, opt.avatar)
  const loads = document.createElement('div')
  loads.id = 'loads'
  hud.append(loads)
  const gearButtons = () => {
    const held = toys.held
    loads.innerHTML = held
      ? '<button data-drop="prop">' +
        translate(held.type === 'seat' ? ['Berdiri', 'Stand up'] : ['Taruh kelinci', 'Put down bunny']) +
        '</button>'
      : gear.items
          .filter((it) => it.active)
          .map((it) => '<button data-drop="' + it.id + '">' + translate(it.id + 'Off') + '</button>')
          .join('')
  }
  const toggle = (o) => {
    if (!o) return
    const prop = o.kind === 'prop'
    const ok = prop ? toys.use(o, x, z, yaw) : gear.toggle(o, x, z, yaw)
    if (!ok) {
      hint.textContent = translate(['Cari tempat lebih lapang dulu', 'Find an open spot first']) + ' ×'
      hint.hidden = false
      return
    }
    hint.hidden = true
    if (prop && o.active && o.type === 'seat') yaw = o.id === 'bench' ? 0 : -0.2
    else if (prop && !['carry', 'seat'].includes(o.type)) {
      yaw = Math.atan2(o.x - x, o.z - z)
      if (o.type !== 'kick') player.greet()
    }
    path = []
    selected = null
    gearButtons()
    callbacks.save()
  }
  const people = residents.map((n) => ({ ...n, rig: actor(actors, n.look), origin: n.x }))
  const pass = createPass(renderer, scene, cam, actors)
  const rig = cameraRig(cam, hud, opt, solids, callbacks.save)
  const storyWorld = buildStoryWorld(scene)
  const points = [...games, ...people, ...gear.items, ...toys.items, ...storyWorld.items]
  let x,
    z,
    yaw,
    fx,
    fz,
    near,
    zone,
    previous,
    raf,
    then,
    t = 0,
    velX = 0,
    velZ = 0,
    path = [],
    walking = 0,
    running = false,
    talking,
    quality,
    frames = [],
    paused = false
  const pos = () => ({ x, z, yaw, cameraYaw: rig.az, zone: zone?.id, gear: gear.save(), props: toys.save() })
  let selected = null,
    translate
  const controls = input(hud, () => {
    if (!rig.stop()) {
      if (!near && toys.held) toggle(toys.held)
      else use(near)
    }
  })
  addEventListener('keydown', (e) => {
    if (!running || talking || e.repeat || e.ctrlKey || e.metaKey || rig.filming) return
    if (e.code === 'KeyF' && toys.held) toggle(toys.held)
    if (e.code === 'KeyF' && gear.cat.active) toggle(gear.cat)
    if (e.code === 'KeyB' && gear.bike.active) toggle(gear.bike)
    if (e.code === 'KeyC' || e.code === 'KeyR') rig.command(e.code === 'KeyC' ? 'camera' : 'reset', yaw)
  })
  let oldW = 0,
    oldH = 0
  function resize() {
    controls.reset()
    if (oldW === innerWidth && oldH === innerHeight && quality === opt.quality) return
    oldW = innerWidth
    oldH = innerHeight
    const a = innerWidth / innerHeight,
      q = ['low', 'mid', 'high'].indexOf(opt.quality)
    cam.aspect = a
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        navigator.maxTouchPoints ? ((navigator.deviceMemory || 4) < 4 ? 1 : 1.44) : 2,
        [1, 1.55, 2][q],
        Math.sqrt([1.2e6, 2.3e6, 4e6][q] / (innerWidth * innerHeight)),
      ),
    )
    renderer.setSize(innerWidth, innerHeight)
    if (quality !== opt.quality) {
      quality = opt.quality
      renderer.shadowMap.enabled = q !== 0
      if (sun.shadow.map) {
        sun.shadow.map.dispose()
        sun.shadow.map = null
      }
      sun.shadow.mapSize.setScalar(
        q === 2 && !navigator.maxTouchPoints ? 4096 : navigator.maxTouchPoints ? 1024 : 2048,
      )
      renderer.shadowMap.needsUpdate = true
      detail.forEach((o) => (o.visible = q > 0))
    }
  }
  addEventListener('resize', resize)
  const distance = (o) => Math.hypot(o.x - x, o.z - z)
  const eligible = (o) => {
    if (toys.held?.type === 'seat' || (o.kind && o.kind !== 'story' && toys.held)) return false
    if (o.kind === 'prop' && (gear.bike.active || gear.cat.active)) return false
    if (o.kind === 'prop' && o.type === 'seat' && z < o.z - 0.09) return false
    if (o.kind && o.active) return false
    if (o.kind === 'story') return distance(o) <= 2.35
    if (distance(o) > (o.name ? 1.9 : 2.14)) return false
    for (let i = 0.1; i < 1 - (o.name ? 0.15 : 1.15) / distance(o); i += 0.1)
      if (!street.free(x + (o.x - x) * i, z + (o.z - z) * i)) return false
    return true
  }
  function use(o) {
    if (!running || !o || !eligible(o)) return
    if (o.kind && o.kind !== 'story') return toggle(o)
    player.greet()
    o.rig?.greet()
    path = []
    hint.hidden = true
    callbacks.use(o)
  }
  function focus() {
    const next = [...zones, ...landmarks].reduce((best, v) => (distance(v) < distance(best) ? v : best))
    if (zone === next && !near && !selected && points.every((o) => distance(o) > 2.14)) return
    const label = translate
    if (zone !== next) {
      zone = next
      $('#place span').textContent = label(zone.title)
      callbacks.visit(zone.id)
    }
    near =
      selected && eligible(selected)
        ? selected
        : points.filter(eligible).sort((a, b) => distance(a) - distance(b))[0]
    if (near !== previous) {
      previous = near
      prompt.hidden = !near
      action.disabled = !near
      const key = near?.kind === 'prop' ? 'play' : near?.kind || (near?.name ? 'talk' : 'play')
      if (near?.menu) warm(near.id)
      action.innerHTML = icon(key)
      action.setAttribute('aria-label', near?.kind === 'prop' || near?.kind === 'story' ? label(near.title) : label(key))
      prompt.textContent =
        near?.kind === 'prop' || near?.kind === 'story'
          ? label(near.title)
          : near?.kind
            ? label(key)
            : near
              ? label(key) + ' · ' + (near.name || label(near.title))
              : ''
      prompt.dataset.id = near?.id || ''
    }
  }
  const project = (o) => new T.Vector3(o.x, o.name ? 1.1 : 0.66, o.z).project(cam)
  hud.onclick = (e) => {
    const b = e.target.closest('button')
    if (!running) return
    if (rig.clean) {
      if (!rig.dragged) rig.stop()
      return
    }
    if (rig.filming || b?.dataset.action === 'camera' || b?.dataset.cam) {
      rig.command(b?.dataset.cam || b?.dataset.action, yaw)
      return
    }
    if (b?.dataset.drop) return toggle(b.dataset.drop === 'prop' ? toys.held : gear[b.dataset.drop])
    if (b?.dataset.action) rig.stop()
    if (b === hint) hint.hidden = true
    else if (b === action || b === prompt) use(near)
    else if (b) callbacks.open(b.dataset.action)
    else if (e.target === hud && !rig.dragged) {
      const hit = points
        .filter(eligible)
        .map((o) => {
          const u = project(o)
          return [
            Math.abs(u.z) > 1
              ? Infinity
              : Math.hypot(
                  ((u.x + 1) * innerWidth) / 2 - e.clientX,
                  ((1 - u.y) * innerHeight) / 2 - e.clientY,
                ),
            o,
          ]
        })
        .sort((a, b) => a[0] - b[0])[0]
      if (hit && hit[0] < Math.max(44, innerHeight * 0.11)) use(hit[1])
    }
  }
  hud.oncontextmenu = (e) => e.preventDefault()
  function move(dt) {
    const [a, b] = controls.axes()
    const ca = Math.cos(rig.az),
      sa = Math.sin(rig.az)
    let dx = a * ca + b * sa,
      dz = b * ca - a * sa
    if ((a || b || path.length) && toys.held?.type === 'seat') toggle(toys.held)
    if (a || b) {
      path = []
      hint.hidden = true
      selected = null
    }
    const auto = path.length > 0
    const cycle = gear.bike.active
    if (cycle) {
      const boost = 1.58 + Math.max(0, 1 - Math.hypot(a, b) / 5) * 0.64
      dx *= boost
      dz *= boost
    }
    if (auto) {
      const [u, v] = path[0],
        l = Math.hypot(u - x, v - z),
        s = Math.min(cycle ? 7.3 : 4.45, l / dt)
      dx = ((u - x) * s) / (l || 1)
      dz = ((v - z) * s) / (l || 1)
      if (l <= dt * (cycle ? 7.3 : 4.45) + 0.001) path.shift()
    }
    const blend = auto ? 1 : 1 - Math.exp(-dt * (cycle ? 9 : 24))
    velX += (dx - velX) * blend
    velZ += (dz - velZ) * blend
    const px = x,
      pz = z
    const heading = Math.atan2(velX, velZ)
    const clear = (u, v) => {
      if (!street.free(u, v)) return false
      if (cycle && !gear.clearance(u, v, heading)) return false
      if (auto) return true
      for (const o of [...people, gear.bike]) {
        if (o.active) continue
        const dist = Math.hypot(o.x - u, o.z - v)
        if (dist < (o === gear.bike ? 0.61 : cycle ? 0.86 : 0.46) && dist < distance(o)) return false
      }
      return true
    }
    if (clear(x + velX * dt, z)) x += velX * dt
    if (clear(x, z + velZ * dt)) z += velZ * dt
    if (auto && !path.length) velX = velZ = 0
    const d = Math.hypot(x - px, z - pz)
    if (auto && cycle && d < 0.00001 && Math.hypot(dx, dz) > 0.02) {
      path = []
      hint.textContent = translate(['Jalur sempit. Turun dulu, yuk!', 'Narrow path. Dismount first.']) + ' ×'
      hint.hidden = false
    }
    if (d > 0.00001) yaw = Math.atan2(x - px, z - pz)
    walking += d
    if (walking > 0.79) {
      walking = 0
      callbacks.step()
    }
    const bridge = [16, 25, 35].some((a) => Math.abs(a - x) < 0.92)
    player.root.position.set(
      x,
      bridge ? 0.1 * T.MathUtils.smoothstep(Math.min(z - 5.78, 8.71 - z), 0, 0.42) : 0,
      z,
    )
    gear.update(t, player.root, d, false)
    const state = { ...gear.state(), ...toys.pose(player.root, t, dt) }
    if (near && d < 0.002) {
      const a = Math.atan2(near.x - x, near.z - z) - yaw
      state.lookAt = Math.sin(a)
      if (!state.mood && !gear.cat.active && !cycle && !state.item) state.mood = 'curious'
    }
    if (gear.cat.from && !gear.cat.active) state.mood = 'sad'
    player.animate(t, dt, d / dt, yaw, state)
    if (auto) rig.follow(yaw, dt)
    const follow = 1 - Math.exp(-dt * 8)
    fx += (player.root.position.x - fx) * follow
    fz += (player.root.position.z - fz) * follow
  }
  function draw(dt) {
    for (const [i, n] of people.entries()) {
      const prev = n.x
      if (distance(n) > 2.25 && [0, 2, 8, 9].includes(i)) {
        const goal = n.origin + Math.sin(t * 0.98 + i) * 0.87
        n.x += T.MathUtils.clamp(goal - n.x, -dt * 0.85, dt * 0.85)
      }
      n.rig.root.visible = rig.filming || distance(n) < (quality === 'low' ? 15 : 22)
      if (!n.rig.root.visible) continue
      n.rig.root.position.set(n.x, n.z < 0 ? 0.062 : 0, n.z)
      const speed = Math.abs(n.x - prev) / dt
      const nearPlayer = distance(n) < 3.2
      const act = [1, 6, 7].includes(i) ? 'vendor' : [8, 9].includes(i) ? 'watch' : 'chat'
      n.rig.animate(
        t + i * 2.37,
        dt,
        Math.min(speed, 0.65),
        distance(n) < 2.4
          ? Math.atan2(x - n.x, z - n.z)
          : speed > 0.08
            ? Math.sign(n.x - prev) * 1.3
            : Math.sin(t * 0.52 + i * 1.91) * 0.54,
        {
          talk: talking === n,
          activity: act,
          lookAt: nearPlayer ? Math.sin(Math.atan2(x - n.x, z - n.z) - n.rig.root.rotation.y) : undefined,
          mood: talking === n ? 'happy' : distance(n) < 2.4 ? ['shy', 'curious', 'happy'][i % 3] : undefined,
        },
      )
    }
    toys.draw(t, dt, player.root)
    storyWorld.update(t)
    rig.update(fx, fz, dt, player.root, talking)
    gear.update(t, player.root, 0, rig.filming || !!talking)
    for (const animate of motion) animate(t, cam.position, quality === 'low')
    // The short memory has its own blocking. Never move the saved player for a cut.
    memory.root.visible = rig.filming
    if (rig.filming) {
      const u = rig.phase
      const [px, py, pz, turn, speed] = [
        [11.96 + u * 1.46, 0, 2.27 - 1.05 * u, 2.23, 0.48],
        [25, 0.104, 6.21 + u * 2.02, 0.02, 0.49],
        [0.38, 0, 27.18, -2.32, 0],
      ][rig.shot]
      memory.root.position.set(px, py, pz)
      memory.root.rotation.y = turn
      if (rig.shot === 2 && u < 0.065) memory.greet()
      memory.animate(t, dt, speed, turn)
    }
    const night = sky.update(cam, z, rig.night, quality, t)
    focus()
    $('#place').dataset.time = night > 0.55 ? '18.25' : '16.45'
    if (near && !rig.clean && !rig.filming) {
      const v = project(near),
        w = prompt.offsetWidth / 2 + 6
      prompt.style.left = T.MathUtils.clamp(((v.x + 1) * innerWidth) / 2, w, innerWidth - w) + 'px'
      prompt.style.top = Math.max(92, innerHeight * 0.225) + 'px'
    }
    const scenery = pass.render(dt === 0.001) || 0
    if (location.search.includes('stats'))
      window.worldStats = {
        camera: opt.camera,
        fov: cam.fov,
        eye: cam.position.toArray(),
        az: rig.az,
        filming: rig.filming,
        night,
        ...pos(),
        path: path.length,
        quality,
        pointLights: sky.lanterns ? sky.lanterns.filter((l) => l.light.intensity > 0.01).length : 0,
        draws: renderer.info.render.calls,
        triangles: scenery + renderer.info.render.triangles,
        frames: [...frames],
        ...renderer.info.memory,
      }
  }
  function loop(now) {
    if (!running) return
    const elapsed = now - then,
      dt = Math.max(0.001, Math.min(0.085, elapsed * 0.001))
    then = now
    t += dt
    if (elapsed > 0) {
      frames.push(elapsed)
      if (frames.length > 90) frames.shift()
    }
    const n = Math.ceil(dt / 0.016)
    if (!rig.filming && !talking) for (let i = 0; i < n; i++) move(dt / n)
    draw(dt)
    raf = requestAnimationFrame(loop)
  }
  function pause() {
    running = false
    cancelAnimationFrame(raf)
    rig.enable(false)
    controls.enable(false)
    velX = velZ = 0
    hud.hidden = true
  }
  function resume(npc) {
    if (document.hidden || (running && talking === npc)) return
    if (running) pause()
    talking = npc
    resize()
    running = true
    zone = undefined
    previous = null
    hud.hidden = canvas.hidden = false
    hud.hidden = !!talking
    controls.enable(!talking)
    rig.enable(!talking)
    const { t: label } = menu(opt)
    translate = label
    gearButtons()
    updateQuestPill()
    hud
      .querySelectorAll('[data-action]')
      .forEach((b) => b.setAttribute('aria-label', label(b.dataset.action)))
    hint.textContent = label(navigator.maxTouchPoints ? 'touch' : 'hint') + '   ×'
    then = performance.now()
    loop(then)
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    paused = running
    pause()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    quality = null
    if (paused) resume()
  })
  let lastStory = null
  function updateQuestPill() {
    const pill = $('#quest-pill span')
    if (!pill) return
    const label = translate || menu(opt).t
    const prog = storyProgress(lastStory)
    const ch = chapters[prog.chapter - 1]
    pill.textContent = prog.done
      ? label(['Arsip Senja · 8/8 Lengkap', 'Dusk Archive · 8/8 Complete'])
      : label(ch.short) + ' · ' + label(prog.nextFrag.title) + ' (' + prog.found.length + '/8)'
  }
  return {
    pause,
    syncStory(saved) {
      lastStory = saved
      storyWorld.sync(saved?.found)
      updateQuestPill()
    },
    resume,
    gear: gear.items,
    props: toys.items,
    portrait(angle = 0, pitch = 0, zoom = 1) {
      // Reuse this world's WebGL context, with a separate studio scene and camera.
      const studio = new T.Scene()
      studio.background = new T.Color(0x496355)
      const key = new T.DirectionalLight(0xffdaac, 2.74)
      key.position.set(3, 5, 4)
      const rim = new T.DirectionalLight(0xffe7bd, 0.72)
      rim.position.set(-3, 3.2, -3.5)
      studio.add(key, rim, new T.HemisphereLight(0xfffbec, 0xffdfcd, 1.75))
      const lens = new T.PerspectiveCamera(36, innerWidth / innerHeight, 0.05, 20)
      const isPortrait = innerHeight > innerWidth
      const baseD = (isPortrait ? 6.02 : 3.27) / T.MathUtils.clamp(zoom || 1, 0.76, 1.28)
      const pRad = T.MathUtils.degToRad(T.MathUtils.clamp(pitch || 0, -24, 28))
      const targetY = 0.84
      lens.position.set(0, targetY + 0.36 + Math.sin(pRad) * baseD * 0.68, Math.cos(pRad) * baseD)
      lens.lookAt(0, targetY, 0)
      lens.setViewOffset(
        innerWidth,
        innerHeight,
        isPortrait ? 0 : innerWidth * 0.205,
        isPortrait ? innerHeight * 0.245 : 0,
        innerWidth,
        innerHeight,
      )
      const model = memory.root
      studio.add(model)
      model.traverse((o) => o.layers.set(0))
      model.visible = true
      model.position.set(0, 0, 0)
      model.rotation.y = (angle * Math.PI) / 180
      const mood = exprNames[opt.avatar?.expr] || 'happy'
      memory.animate(1, 0.6, 0, model.rotation.y, { mood, lookAt: 0 })
      memory.animate(1.01, 0.6, 0, model.rotation.y, { mood, lookAt: 0 })
      renderer.render(studio, lens)
      // Keep the preview separate from the scrolling form on composited mobile
      // canvases. Copy once per change, never allocate a second WebGL context.
      let frame = document.getElementById('dressing-room')
      if (!frame) {
        frame = document.createElement('canvas')
        frame.id = 'dressing-room'
        document.getElementById('app').prepend(frame)
      }
      frame.width = canvas.width
      frame.height = canvas.height
      frame.getContext('2d', { alpha: false }).drawImage(canvas, 0, 0)
      canvas.hidden = true
      actors.add(model)
      model.traverse((o) => (o.layers.mask = actors.layers.mask))
      model.visible = false
    },
    customize(config) {
      for (const o of [player, memory]) {
        o.root.removeFromParent()
        o.root.traverse((m) => {
          if (m.isMesh && !m.material.transparent) m.geometry.dispose()
        })
      }
      player = actor(actors, -1, config)
      player.root.rotation.y = yaw
      memory = actor(actors, -1, config)
      for (const o of [player, memory]) o.root.traverse((m) => (m.layers.mask = actors.layers.mask))
    },
    position: pos,
    trace: (dest) => street.route(x, z, dest),
    escape: rig.stop,
    landmarks,
    hide() {
      pause()
      canvas.hidden = true
    },
    start(p) {
      rig.stop()
      if (!p) p = lane
      if (!valid(p) || !street.free(p.x, p.z)) p = spawn
      gear.restore(p.gear)
      toys.restore(p.props)
      x = fx = p.x
      z = fz = p.z
      yaw = player.root.rotation.y = p.yaw
      path = []
      selected = null
      rig.align(Number.isFinite(p.cameraYaw) ? p.cameraYaw + Math.PI : p === lane ? p.yaw : Math.PI - 0.39)
      hint.hidden = p !== lane
      resume()
    },
    walk(id, instant) {
      const dest = [...games, ...landmarks, ...gear.items, ...toys.items, ...storyWorld.items].find((g) => g.id === id)
      if (!dest || dest.active) return false
      if (dest.kind === 'prop' && (gear.cat.active || gear.bike.active)) return false
      if (dest.menu) warm(dest.id)
      if (toys.held?.type === 'seat') toggle(toys.held)
      path = street.route(x, z, dest)
      hint.hidden = true
      if (!path.length) return false
      selected = dest.menu || dest.kind ? dest : null
      if (instant) {
        toys.settle()
        for (const o of gear.items) o.from = null
        const [u, v] = path.at(-1)
        x = fx = u
        z = fz = v
        yaw = player.root.rotation.y = Math.PI
        if (!dest.menu && !dest.kind)
          yaw = player.root.rotation.y =
            dest.id === 'bridge' ? 0.065 : dest.id === 'garden' ? 0 : dest.id === 'rice' ? -2.16 : 1.81
        rig.align(yaw)
        path = []
      }
      return true
    },
    report() {
      const r = renderer.info
      return { frames: [...frames], draws: r.render.calls, triangles: r.render.triangles, ...r.memory }
    },
    dispose() {
      pause()

      pass.dispose()
      renderer.dispose()
      removeEventListener('resize', resize)
      hud.remove()
      canvas.remove()
    },
  }
}
