import * as T from 'three'
import { icon, menu } from './menu.js'

const modes = {
  third: [6.4, 0.29, 1.18, 48],
  close: [6.4, 0.29, 1.18, 48],
  wide: [8.6, 0.46, 0.95, 50],
  cinema: [6.8, 0.26, 1.22, 46],
}
const { clamp, damp } = T.MathUtils
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function cameraRig(cam, hud, opt, solids, save, onPhoto = () => {}) {
  const panel = document.createElement('div')
  panel.id = 'lens'
  panel.hidden = true
  hud.append(panel)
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
  let dragging = false,
    active = false
  const touches = new Map()
  const origin = new T.Vector3(),
    dir = new T.Vector3(),
    hit = new T.Vector3()
  const ray = new T.Ray(origin, dir)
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
      '<div class="zoom"><button data-cam="wave">' +
      t('poseWave') +
      '</button><button data-cam="peace">' +
      t('posePeace') +
      '</button></div>' +
      '<button data-cam="polaroid" class="polaroid-btn">' +
      icon('camera') +
      ' ' +
      t('polaroid') +
      '</button>' +
      '<button data-cam="clean">' +
      t('clean') +
      '</button>'
    panel.querySelector('input').oninput = (e) => {
      opt.sensitivity = Number(e.target.value)
      save()
    }
  }
  function stop() {
    const busy = !panel.hidden || clean
    clean = false
    hud.classList.remove('clean')
    panel.hidden = true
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
    } else if (k === 'polaroid') {
      panel.hidden = true
      onPhoto('snap')
    } else if (k === 'wave' || k === 'peace') {
      onPhoto(k)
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
    if (!active || e.target !== hud) return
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
    if (!active || e.target !== hud) return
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
      return false
    },
    get shot() {
      return 0
    },
    get phase() {
      return 0
    },
    get night() {
      return null
    },
    update(x, z, dt, hero, npc) {
      if (npc) {
        const mx = (hero.position.x + npc.x) * 0.5
        const mz = (hero.position.z + npc.z) * 0.5
        origin.set(mx, 1.12, mz)
        const talkTilt = 0.29
        dir.set(Math.sin(az) * Math.cos(talkTilt), Math.sin(talkTilt), Math.cos(az) * Math.cos(talkTilt))
        let reach = 5.8
        for (const box of solids)
          if (ray.intersectBox(box, hit))
            reach = Math.min(reach, Math.max(4.4, hit.distanceTo(origin) - 0.16))
        cam.position.copy(origin).addScaledVector(dir, reach)
        cam.lookAt(origin)
        cam.fov = 48 + clamp(1 - cam.aspect, 0, 0.55) * 24
        hero.visible = true
      } else {
        const m = mode(),
          portrait = clamp(1 - cam.aspect, 0, 0.62)
        const ease = (a, b) => (dt <= 0.001 ? b : damp(a, b, opt.camera === 'cinema' ? 4 : 10, dt))
        const cycling = hero.userData.riding && opt.camera === 'third'
        range = ease(range, (m[0] + (cycling ? 0.46 : 0)) * zoom)
        tilt = ease(tilt, clamp(m[1] + pitch, 0.035, 1.13))
        height = ease(height, cycling ? 1.02 : m[2])
        fov = ease(fov, m[3])
        cam.fov = fov + portrait * 29
        origin.set(x, height, z)
        dir.set(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt))
        let reach = range + portrait * 1.4
        for (const box of solids)
          if (ray.intersectBox(box, hit))
            reach = Math.min(reach, Math.max(0.84, hit.distanceTo(origin) - 0.16))
        arm = reach < arm ? reach : ease(arm, reach)
        cam.position.copy(origin).addScaledVector(dir, arm)
        cam.lookAt(origin)
        hero.visible = arm > 1.05
      }
      cam.updateProjectionMatrix()
    },
  }
}
