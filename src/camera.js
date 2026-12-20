import * as T from 'three'
import { icon, menu } from './menu.js'

const modes = {
  third: [4.06, 0.145, 1.24, 48],
  close: [2.36, 0.115, 1.28, 44],
  wide: [8.8, 0.72, 0.75, 52],
  cinema: [4.83, 0.095, 1.34, 37],
}
const { clamp, damp, smoothstep } = T.MathUtils
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const shots = [
  [
    [8.4, 1.47, 4.55],
    [10.65, 1.49, 3.8],
    [14, 1.36, -0.35],
    'Ibu titip beli gula. Uang kembaliannya boleh buat jajan.',
    'Mum sent me for sugar. I could spend the change on a treat.',
  ],
  [
    [20.7, 1.81, 5.77],
    [21.6, 1.64, 6.18],
    [26, 1.25, 7.92],
    'Di jembatan, kedengaran suara Dika. “Ke pasar, yuk!”',
    'At the bridge I heard Dika call, “Race you to the fair!”',
  ],
  [
    [5.1, 1.65, 31.5],
    [3.8, 1.38, 30.58],
    [0.55, 1.43, 26.1],
    'Satu kali lempar. Kalau menang, hadiahnya kita bagi dua.',
    'One throw. If we win, we split the prize.',
  ],
]

export function cameraRig(cam, hud, opt, solids, save) {
  const panel = document.createElement('div')
  panel.id = 'lens'
  panel.hidden = true
  hud.append(panel)
  const film = document.createElement('div')
  film.id = 'film'
  film.innerHTML = '<span></span><button></button>'
  hud.append(film)
  const hint = hud.querySelector('#hint')
  const mode = () => modes[opt.camera] || modes.third
  let clean = false,
    az = 0,
    pitch = 0,
    zoom = 1,
    range,
    tilt,
    height,
    fov,
    arm = 100
  let time = -1,
    shot = 0,
    dragging = false,
    active = false
  const touches = new Map()
  const origin = new T.Vector3(),
    dir = new T.Vector3(),
    hit = new T.Vector3()
  const ray = new T.Ray(origin, dir)
  const cut = new T.Vector3()
  function align(yaw) {
    az = wrap(yaw - Math.PI)
    pitch = 0
    zoom = 1
    ;[range, tilt, height, fov] = mode()
    arm = range
  }
  function paint() {
    const { t } = menu(opt)
    panel.innerHTML =
      '<header>' +
      t('camera') +
      '<button data-cam="exit" aria-label="' +
      t('close') +
      '">' +
      icon('close') +
      '</button></header>' +
      Object.keys(modes)
        .map(
          (k) =>
            '<button data-cam="' +
            k +
            '" aria-pressed="' +
            (k === opt.camera) +
            '">' +
            icon(k === 'close' ? 'follow' : k) +
            ' ' +
            t(k === 'close' ? 'follow' : k) +
            '</button>',
        )
        .join('') +
      '<div class="zoom"><button data-cam="out" aria-label="Zoom out">−</button><button data-cam="reset">' +
      t('recenter') +
      '</button><button data-cam="in" aria-label="Zoom in">+</button></div>' +
      '<label>' +
      t('sensitivity') +
      '<input type="range" min="0" max="1" step=".05" value="' +
      opt.sensitivity +
      '"></label>' +
      '<button data-cam="clean">' +
      t('clean') +
      '</button>' +
      '<button data-cam="story">' +
      icon('continue') +
      ' ' +
      t('story') +
      '</button>'
    panel.querySelector('input').oninput = (e) => {
      opt.sensitivity = Number(e.target.value)
      save()
    }
    film.lastElementChild.textContent = t('skip') + '  ›'
  }
  function stop() {
    const busy = time >= 0 || !panel.hidden || clean
    clean = false
    hud.classList.remove('clean')
    panel.hidden = true
    time = -1
    hud.classList.remove('watching')
    return busy
  }
  const adjust = (n) => (zoom = clamp(zoom * n, 0.7, 1.65))
  function command(k, yaw) {
    hint.hidden = true
    if (k === 'clean') {
      clean = true
      panel.hidden = true
      hud.classList.add('clean')
    } else if (k === 'camera') {
      if (clean) stop()
      if (panel.hidden) paint()
      panel.hidden = !panel.hidden
    } else if (k === 'story') {
      panel.hidden = true
      time = 0
      hud.classList.add('watching')
    } else if (k === 'reset') align(yaw)
    else if (k === 'out' || k === 'in') adjust(k === 'in' ? 0.85 : 1.18)
    else if (Object.hasOwn(modes, k)) {
      opt.camera = k
      zoom = 1
      pitch = 0
      panel.hidden = true
      save()
    } else stop()
  }
  const pinch = () => {
    const [a, b] = touches.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  hud.onpointerdown = (e) => {
    if (!active || time >= 0 || e.target !== hud) return
    panel.hidden = true
    if (!touches.size) dragging = false
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
    hud.setPointerCapture(e.pointerId)
  }
  hud.onpointermove = (e) => {
    const pt = touches.get(e.pointerId)
    if (!pt) return
    const d = touches.size === 2 && pinch()
    const dx = e.clientX - pt.x,
      dy = e.clientY - pt.y
    if (!dragging && Math.abs(dx) + Math.abs(dy) < 4) return
    dragging = hint.hidden = true
    pt.x = e.clientX
    pt.y = e.clientY
    if (d) adjust(d / Math.max(1, pinch()))
    else {
      const factor = ((0.45 + opt.sensitivity * 1.3) * 3.7) / Math.min(970, innerWidth)
      az = wrap(az - dx * factor)
      pitch = clamp(pitch + dy * factor * 0.63, 0.04 - mode()[1], 1.13 - mode()[1])
    }
  }
  hud.onlostpointercapture = hud.onpointercancel = hud.onpointerup = (e) => touches.delete(e.pointerId)
  hud.onwheel = (e) => {
    if (!active || e.target !== hud || time >= 0) return
    e.preventDefault()
    adjust(Math.exp(clamp(e.deltaY * 0.001, -0.3, 0.3)))
  }
  return {
    align,
    command,
    stop,
    follow(yaw, dt) {
      if ((opt.camera === 'third' || opt.camera === 'close') && !touches.size)
        az = wrap(az + wrap(yaw - Math.PI - az) * (1 - Math.exp(-dt * 2.7)))
    },
    enable(on) {
      active = on
      touches.clear()
      dragging = false
      if (!on) panel.hidden = true
    },
    get az() {
      return az
    },
    get clean() {
      return clean
    },
    get dragged() {
      return dragging
    },
    get filming() {
      return time >= 0
    },
    get shot() {
      return shot
    },
    get phase() {
      return clamp(time / 4.3 - shot, 0, 1)
    },
    get night() {
      return time >= 0 ? shot === 2 : null
    },
    update(x, z, dt, hero, npc) {
      if (npc) {
        const wide = cam.aspect > 1 && innerHeight < 561
        const facing = Math.atan2(hero.position.x - npc.x, hero.position.z - npc.z)
        const y = npc.rig.root.scale.x * 1.36 + npc.rig.root.position.y
        origin.set(npc.x, y - 0.25, npc.z)
        dir.set(Math.sin(facing + 0.18), 0.17, Math.cos(facing + 0.18)).normalize()
        let reach = wide ? 1.72 : 2.1
        for (const box of solids)
          if (ray.intersectBox(box, hit))
            reach = Math.min(reach, Math.max(0.48, hit.distanceTo(origin) - 0.14))
        cam.position.copy(origin).addScaledVector(dir, reach)
        if (wide) origin.addScaledVector(cut.set(dir.z, 0, -dir.x), reach * 0.38)
        cam.lookAt(origin)
        cam.fov = wide ? 38 : 46
        hero.visible = false
      } else if (time >= 0) {
        shot = Math.floor(time / 4.3)
        const u = time / 4.3 - shot
        const [start, end, focus, id, en] = shots[shot]
        cam.position.fromArray(start).lerp(cut.fromArray(end), smoothstep(u, 0, 1))
        cam.lookAt(cut.fromArray(focus))
        cam.fov = cam.aspect < 1 ? 58 : 39
        film.firstChild.textContent = opt.lang === 'en' ? en : id
        film.style.setProperty('--fade', 1 - smoothstep(Math.min(u, 1 - u), 0, 0.085))
        hero.visible = false
        time += dt
        if (time >= shots.length * 4.3) stop()
      } else {
        const m = mode(),
          portrait = clamp(1 - cam.aspect, 0, 0.62)
        const ease = (a, b) => (dt <= 0.001 ? b : damp(a, b, opt.camera === 'cinema' ? 4 : 10, dt))
        // Include both tyres in the default side view without changing the saved lens.
        const cycling = hero.userData.riding && opt.camera === 'third'
        range = ease(range, (m[0] + (cycling ? 0.46 : 0)) * zoom)
        tilt = ease(tilt, clamp(m[1] + pitch, 0.035, 1.13))
        height = ease(height, cycling ? 1.02 : m[2])
        fov = ease(fov, m[3])
        cam.fov = fov + portrait * 29
        origin.set(x, height, z)
        dir.set(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt))
        let cap = range
        for (const box of solids) {
          if (ray.intersectBox(box, hit)) cap = Math.min(cap, Math.max(0.19, hit.distanceTo(origin) - 0.16))
        }
        arm = Math.min(cap, ease(arm, cap))
        cam.position.copy(origin).addScaledVector(dir, arm)
        cam.lookAt(origin)
        hero.visible = arm > 0.68
      }
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
    },
  }
}
