export function controls(root, signal, action, unlock) {
  const keys = new Set(),
    held = new Map()
  let prior = [],
    pad
  function clear() {
    keys.clear()
    held.clear()
    pad = null
    root.querySelectorAll('.down').forEach((el) => el.classList.remove('down'))
  }
  const on = (el, event, fn) => el.addEventListener(event, fn, { signal })
  const shortcuts = {
    c: 'cam',
    t: 'reset',
    m: 'mute',
    r: 'restart',
    1: 'level0',
    2: 'level1',
    3: 'level2',
    enter: 'accept',
  }
  on(window, 'keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.tagName === 'SELECT') return
    const k = e.key.toLowerCase()
    if ((k === 'enter' || k === ' ') && e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible'))
      return
    if (
      !shortcuts[k] &&
      !['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'a', 's', 'd', 'w', ' '].includes(k)
    )
      return
    e.preventDefault()
    if (!e.repeat) {
      unlock()
      keys.add(k)
      if (shortcuts[k]) action(shortcuts[k])
    }
  })
  on(window, 'keyup', (e) => keys.delete(e.key.toLowerCase()))
  on(root, 'pointerdown', (e) => {
    unlock()
    const b = e.target.closest('[data-hold]')
    if (!b) return
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    held.set(e.pointerId, b)
    b.classList.add('down')
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    on(root, type, (e) => {
      const b = held.get(e.pointerId)
      held.delete(e.pointerId)
      if (b && ![...held.values()].includes(b)) b.classList.remove('down')
    })
  for (const type of ['blur', 'orientationchange', 'gamepaddisconnected', 'resize']) on(window, type, clear)
  function poll() {
    pad = Array.from(navigator.getGamepads?.() || []).find((g) => g?.mapping === 'standard')
    if (!pad) {
      prior = []
      return
    }
    const current = pad
    for (const [b, k] of [
      [0, 'accept'],
      [1, 'back'],
      [4, 'cam'],
      [9, 'pause'],
    ]) {
      const down = current.buttons[b]?.pressed
      if (down && !prior[b]) {
        unlock()
        action(k)
      }
      prior[b] = down
    }
  }
  function read(p) {
    const down = (k, a, b) =>
      keys.has(a) || keys.has(b) || [...held.values()].some((el) => el.dataset.hold === k)
    const axis = pad?.axes[0] || 0
    const steer =
      (+down('right', 'd', 'arrowright') - down('left', 'a', 'arrowleft') ||
        (Math.abs(axis) > 0.16 ? axis : 0)) * [0.75, 1, 1.22][p.sensitivity]
    const brake = +down('brake', 's', 'arrowdown') || pad?.buttons[6]?.value || 0
    return {
      steer,
      brake,
      throttle: brake ? 0 : p.auto || +down('gas', 'w', 'arrowup') || pad?.buttons[7]?.value || 0,
      boost: down('boost', ' ') || !!pad?.buttons[5]?.pressed,
    }
  }
  return { poll, read, clear }
}
