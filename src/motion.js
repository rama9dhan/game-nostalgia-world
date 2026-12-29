import {lampBounds} from './lamps.js'
import {coastalEdge} from './shore.js'
import { approach } from './spots.js'
export const spawn = { x: 0, z: 1.64, yaw: -0.29 }
export const lane = { x: 9.78, z: 4.32, yaw: 1.98 }
export function valid(p) {
  return (
    p &&
    [p.x, p.z, p.yaw].every(Number.isFinite) &&
    coastalEdge(p.x,p.z)
  )
}
export function streets() {
  const cells = new Map()
  lampBounds({block})
  function block(x, z, w, d) {
    const r = { l: x - w / 2 - 0.32, r: x + w / 2 + 0.32, t: z - d / 2 - 0.32, b: z + d / 2 + 0.32 }
    for (let i = Math.floor(r.l); i <= r.r; i++)
      for (let j = Math.floor(r.t); j <= r.b; j++) {
        const key = i * 128 + j
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(r)
      }
  }
  function free(x, z) {
    return (
      coastalEdge(x,z) &&
      !cells.get(Math.floor(x) * 128 + Math.floor(z))?.some((r) => x > r.l && x < r.r && z > r.t && z < r.b)
    )
  }
  function route(x, z, to, clear=free) {
    const targetZ = to.z + (to.parking?0:approach(to))
    const k = (x, z) => Math.round(x * 4) * 512 + Math.round(z * 4)
    const todo = [k(x, z)],
      prev = new Map([[todo[0], null]])
    const read = (n) => [Math.floor((n + 128) / 512) / 4, (n - Math.floor((n + 128) / 512) * 512) / 4]
    for (let i = 0; i < todo.length; i++) {
      const key = todo[i],
        [a, b] = read(key)
      if (Math.hypot(a - to.x, b - targetZ) < 0.22 && clear(a,b)) {
        const path = []
        for (let h = key; h !== null; h = prev.get(h)) path.push(read(h))
        return path.reverse()
      }
      for (const off of [1, -1, 512, -512]) {
        const n = key + off
        if (!prev.has(n) && clear(...read(n))) {
          todo.push(n)
          prev.set(n, key)
        }
      }
    }
    // A parked bike or stall can have a fence directly in front. Pick a reachable side.
    if (to.kind || clear!==free) {
      let best,
        distance = ['cat','pet'].includes(to.kind)?.82:1.85
      for (const key of todo) {
        const [a, b] = read(key)
        const d = Math.hypot(a - to.x, b - to.z)
        if (!clear(a,b) || d >= distance || d < (['cat','pet'].includes(to.kind)?.35:.82)) continue
        if (!free((a * 3 + to.x) / 4, (b * 3 + to.z) / 4)) continue
        distance = d
        best = key
      }
      if (best != null) {
        const path = []
        for (let h = best; h !== null; h = prev.get(h)) path.push(read(h))
        return path.reverse()
      }
    }
    return []
  }
  return { free, block, route }
}
export function input(el, interact, escape) {
  const keys = new Set()
  let dx = 0,
    dz = 0,
    ptr = null,
    enabled = false
  const stick = el.querySelector('#stick'),
    knob = stick.firstElementChild
  function reset() {
    keys.clear()
    dx = dz = 0
    ptr = null
    knob.style.transform = ''
  }
  function drag(e) {
    if (e.pointerId !== ptr || !enabled) return
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      reset()
      return
    }
    const { x, y, width: w } = stick.getBoundingClientRect()
    if (!w) {
      reset()
      return
    }
    const a = e.clientX - x - w / 2,
      b = e.clientY - y - w / 2
    const len = Math.hypot(a, b),
      v = Math.min(1, len / (w * 0.38))
    dx = v < 0.15 || !len ? 0 : (v * a) / len
    dz = v < 0.15 || !len ? 0 : (v * b) / len
    knob.style.transform = 'translate(' + dx * w * 0.32 + 'px,' + dz * w * 0.32 + 'px)'
  }
  stick.onpointerdown = (e) => {
    if (!enabled) return
    if (ptr !== null && ptr !== e.pointerId) reset()
    ptr = e.pointerId
    e.preventDefault()
    try {
      stick.setPointerCapture(ptr)
    } catch {}
    drag(e)
  }
  const release = (e) => {
    if (ptr !== null && (e.pointerId === undefined || e.pointerId === ptr)) reset()
  }
  stick.onpointermove = drag
  stick.onlostpointercapture = stick.onpointercancel = stick.onpointerup = release
  addEventListener('pointermove', drag)
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)
  addEventListener('touchend', (e) => {
    if (ptr !== null && e.touches.length === 0) reset()
  })
  addEventListener('touchcancel', reset)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset()
  })
  addEventListener('keydown', (e) => {
    if (!enabled || e.altKey || e.metaKey || e.ctrlKey) return
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ShiftLeft',
        'ShiftRight',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
      ].includes(e.code)
    ) {
      keys.add(e.code)
      e.preventDefault()
    } else if (['KeyE', 'Space'].includes(e.code)) {
      e.preventDefault()
      if (!e.repeat) interact()
    }
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  for (const event of ['blur', 'resize', 'pagehide']) addEventListener(event, reset)
  const held = (...codes) => Number(codes.some((k) => keys.has(k)))
  return {
    enable(v) {
      enabled = v
      reset()
    },
    reset,
    axes() {
      let a = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
        b = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
      if (!a && !b) return [dx * 4.95, dz * 4.95]
      const s = (held('ShiftLeft', 'ShiftRight') ? 5.2 : 2.74) / Math.hypot(a, b)
      return [a * s, b * s]
    },
  }
}
