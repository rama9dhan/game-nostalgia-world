import * as T from 'three'
import { terrain, garden } from './land.js'
import { createPass } from './renderer.js'
import { details } from './details.js'
import { places } from './places.js'
import { actor } from './actor.js'
import { spawn, valid, streets, input } from './motion.js'
import { games, zones } from './registry.js'
import { residents } from './labels.js'
import { icon, menu } from './menu.js'
export function createWorld(opt, callbacks) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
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
    '<span></span></div><div class="hudtop"><button class="round" data-action="map">' +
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
    fades = []
  function hide(g, r, h) {
    g.traverse((m) => {
      if (m.isMesh) m.material = m.material.clone()
    })
    fades.push({ g, r, h, opacity: 1 })
  }
  scene.background = new T.Color(0xb1d65f)
  scene.add(new T.HemisphereLight(0xfff6ed, 0xffd8c4, 1.74))
  const sun = new T.DirectionalLight(0xfff4d0, 2.05)
  sun.position.set(-18, 37, 29)
  sun.target.position.z = 13
  scene.add(sun, sun.target)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -31, right: 31, top: 31, bottom: -31, near: 0.1, far: 88 })
  sun.shadow.bias = -0.00043
  sun.shadow.normalBias = 0.034
  sun.shadow.radius = 2
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  terrain(scene)
  garden(scene, street.block, hide, detail)
  places(scene, street.block, hide)
  const motion = details(scene, street.block)
  const actors = new T.Group()
  scene.add(actors)
  const player = actor(actors)
  const people = residents.map((n) => ({ ...n, rig: actor(actors, n.look), origin: n.x }))
  const pass = createPass(renderer, scene, cam, actors)
  const points = [...games, ...people]
  const az = -0.39,
    ca = Math.cos(az),
    sa = Math.sin(az),
    elev = 0.687
  const view = new T.Vector3(sa * Math.cos(elev), Math.sin(elev), ca * Math.cos(elev))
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
    quality,
    frames = [],
    paused = false
  const pos = () => ({ x, z, yaw, zone: zone?.id })
  let selected = null,
    translate
  const controls = input(hud, () => use(near))
  let oldW = 0,
    oldH = 0
  function resize() {
    controls.reset()
    if (oldW === innerWidth && oldH === innerHeight && quality === opt.quality) return
    oldW = innerWidth
    oldH = innerHeight
    const a = innerWidth / innerHeight,
      q = ['low', 'mid', 'high'].indexOf(opt.quality)
    const h = Math.min(18, Math.max(8.12, Math.min(10.6, 17 / a), 8.32 / a))
    Object.assign(cam, { left: (-h * a) / 2, right: (h * a) / 2, top: h / 2, bottom: -h / 2 })
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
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
      sun.shadow.mapSize.setScalar(q === 2 ? 4096 : 2048)
      renderer.shadowMap.needsUpdate = true
      detail.forEach((o) => (o.visible = q > 0))
    }
  }
  addEventListener('resize', resize)
  const distance = (o) => Math.hypot(o.x - x, o.z - z)
  const eligible = (o) => {
    if (distance(o) > (o.name ? 1.9 : 2.14)) return false
    for (let i = 0.1; i < 1 - (o.name ? 0.15 : 1.15) / distance(o); i += 0.1)
      if (!street.free(x + (o.x - x) * i, z + (o.z - z) * i)) return false
    return true
  }
  function use(o) {
    if (!running || !o || !eligible(o)) return
    player.greet()
    o.rig?.greet()
    path = []
    hint.hidden = true
    callbacks.use(o)
  }
  function focus() {
    const next = zones.reduce((best, v) => (distance(v) < distance(best) ? v : best))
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
      const key = near?.name ? 'talk' : 'play'
      action.innerHTML = icon(key)
      action.setAttribute('aria-label', label(key))
      prompt.textContent = near ? label(key) + ' · ' + (near.name || label(near.title)) : ''
      prompt.dataset.id = near?.id || ''
    }
  }
  const project = (o) => new T.Vector3(o.x, o.name ? 1.1 : 0.66, o.z).project(cam)
  hud.onclick = (e) => {
    const b = e.target.closest('button')
    if (!running) return
    if (b === hint) hint.hidden = true
    else if (b === action || b === prompt) use(near)
    else if (b) callbacks.open(b.dataset.action)
    else if (e.target === hud) {
      const hit = points
        .filter(eligible)
        .map((o) => {
          const u = project(o)
          return [
            Math.hypot(
              ((u.x + 1) * innerWidth) / 2 - e.clientX,
              ((1 - u.y) * innerHeight) / 2 - e.clientY,
            ),
            o,
          ]
        })
        .sort((a, b) => a[0] - b[0])[0]
      if (hit && hit[0] < Math.max(44, (innerHeight / cam.top) * 0.46)) use(hit[1])
    }
  }
  hud.oncontextmenu = (e) => e.preventDefault()
  function move(dt) {
    const [a, b] = controls.axes()
    let dx = a * ca + b * sa,
      dz = b * ca - a * sa
    if (a || b) {
      path = []
      selected = null
    }
    const auto = path.length > 0
    if (auto) {
      const [u, v] = path[0],
        l = Math.hypot(u - x, v - z),
        s = Math.min(4.45, l / dt)
      dx = ((u - x) * s) / (l || 1)
      dz = ((v - z) * s) / (l || 1)
      if (l <= dt * 4.45 + 0.001) path.shift()
    }
    const blend = auto ? 1 : 1 - Math.exp(-dt * 24)
    velX += (dx - velX) * blend
    velZ += (dz - velZ) * blend
    const px = x,
      pz = z
    if (street.free(x + velX * dt, z)) x += velX * dt
    if (street.free(x, z + velZ * dt)) z += velZ * dt
    if (auto && !path.length) velX = velZ = 0
    const d = Math.hypot(x - px, z - pz)
    if (d > 0.00001) yaw = Math.atan2(x - px, z - pz)
    walking += d
    if (walking > 0.79) {
      walking = 0
      callbacks.step()
    }
    player.root.position.set(x, 0, z)
    player.animate(t, dt, d / dt, yaw)
    const follow = 1 - Math.exp(-dt * 8)
    fx += (x - fx) * follow
    fz += (z - fz) * follow
  }
  function draw(dt) {
    for (const animate of motion) animate(t)
    for (const [i, n] of people.entries()) {
      const prev = n.x
      if (distance(n) > 2.25 && [0, 2, 8, 9].includes(i)) {
        const goal = n.origin + Math.sin(t * 0.98 + i) * 0.87
        n.x += T.MathUtils.clamp(goal - n.x, -dt * 0.85, dt * 0.85)
      }
      n.rig.root.position.set(n.x, 0.025, n.z)
      const speed = Math.abs(n.x - prev) / dt
      n.rig.animate(
        t + i,
        dt,
        Math.min(speed, 0.65),
        distance(n) < 2.4
          ? Math.atan2(x - n.x, z - n.z)
          : speed > 0.08
            ? Math.sign(n.x - prev) * 1.3
            : Math.sin(t * 0.59 + i) * 0.58,
      )
    }
    const look = new T.Vector3(T.MathUtils.clamp(fx, -19, 19), 0.88, T.MathUtils.clamp(fz, -5.8, 31.8))
    cam.position.copy(look).addScaledVector(view, 34)
    cam.lookAt(look)
    cam.updateMatrixWorld()
    let invalidate = false
    for (const f of fades) {
      const a = f.g.position.x - x,
        b = f.g.position.z - z
      const front = a * sa + b * ca,
        right = a * ca - b * sa
      const cut = front > 0.4 && front < (f.h + 1.58) / Math.tan(elev) + 0.45 && Math.abs(right) < f.r + 1
      const goal = cut ? 0.12 : 1
      if (f.opacity !== goal) {
        invalidate = true
        f.opacity =
          dt <= 0.001
            ? goal
            : T.MathUtils.clamp(f.opacity + Math.sign(goal - f.opacity) * dt * 5, 0.12, 1)
        f.g.traverse((m) => {
          if (m.isMesh) {
            m.material.transparent = f.opacity < 1
            m.material.opacity = f.opacity
            m.material.depthWrite = true
          }
        })
      }
    }
    focus()
    if (near) {
      const v = project(near),
        w = prompt.offsetWidth / 2 + 6
      prompt.style.left = T.MathUtils.clamp(((v.x + 1) * innerWidth) / 2, w, innerWidth - w) + 'px'
      prompt.style.top =
        Math.max(78, ((1 - v.y) * innerHeight) / 2 - Math.min(136, innerHeight * 0.15)) + 'px'
    }
    const cachedTriangles = pass.render(invalidate)
    if (location.search.includes('stats'))
      window.worldStats = {
        cachedTriangles,
        ...pos(),
        path: path.length,
        draws: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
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
    for (let i = 0; i < n; i++) move(dt / n)
    draw(dt)
    raf = requestAnimationFrame(loop)
  }
  function pause() {
    running = false
    cancelAnimationFrame(raf)
    controls.enable(false)
    velX = velZ = 0
    hud.hidden = true
  }
  function resume() {
    if (running || document.hidden) return
    resize()
    running = true
    zone = previous = undefined
    hud.hidden = canvas.hidden = false
    controls.enable(true)
    const { t: label } = menu(opt)
    translate = label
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
  return {
    pause,
    resume,
    position: pos,
    hide() {
      pause()
      canvas.hidden = true
    },
    start(p) {
      if (!valid(p) || !street.free(p.x, p.z)) p = spawn
      x = fx = p.x
      z = fz = p.z
      yaw = player.root.rotation.y = p.yaw
      path = []
      selected = null
      hint.hidden = p !== spawn
      resume()
    },
    walk(id, instant) {
      const dest = games.find((g) => g.id === id)
      path = street.route(x, z, dest)
      hint.hidden = true
      if (!path.length) return false
      selected = dest
      if (instant) {
        const [u, v] = path.at(-1)
        x = fx = u
        z = fz = v
        yaw = player.root.rotation.y = Math.PI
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
