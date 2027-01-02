export function controls(root, signal, action, unlock) {
  const keys = new Set(),
    held = new Map(),
    screenSteer = new Map()
  let prior = [],
    pad,
    boostQueued = false
  function clear() {
    keys.clear()
    held.clear()
    screenSteer.clear()
    boostQueued = false
    pad = null
    root.querySelectorAll('.down').forEach((el) => el.classList.remove('down'))
  }
  const on = (el, event, fn) => el.addEventListener(event, fn, { signal })
  // Block iOS/iPadOS Safari pinch-zoom WITHOUT blocking clicks on buttons/menus/HUD tools!
  const preventGesture = (e) => e.preventDefault()
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) {
    root.addEventListener(ev, preventGesture, { signal, passive: false })
    document.addEventListener(ev, preventGesture, { signal, passive: false })
  }
  root.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) {
      e.preventDefault()
      return
    }
    // Never preventDefault on buttons/menus/HUD icons so Safari always fires click!
    if (e.target.closest('button, [data-do], .hud-top-tools, .hud-ico, .card, select, input')) return
    if (root.dataset.phase === 'running' && !e.target.closest('[data-hold]')) e.preventDefault()
  }, { signal, passive: false })
  root.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) {
      e.preventDefault()
      return
    }
    if (e.target.closest('.card, select, input')) return
    if (root.dataset.phase === 'running') e.preventDefault()
  }, { signal, passive: false })

  const shortcuts = {
    c: 'cam',
    t: 'reset',
    m: 'mute',
    r: 'restart',
    enter: 'accept',
  }
  on(window, 'keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.('input,select,textarea')) return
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
      if (k === ' ') boostQueued = true
      if (shortcuts[k]) action(shortcuts[k])
    }
  })
  on(window, 'keyup', (e) => keys.delete(e.key.toLowerCase()))
  on(root, 'pointerdown', (e) => {
    unlock()
    if (e.target.closest('[data-do], .hud-top-tools, .hud-ico')) return
    const b = e.target.closest('[data-hold]')
    if (b) {
      e.preventDefault()
      held.set(e.pointerId, b)
      b.classList.add('down')
      if (b.dataset.hold === 'boost') boostQueued = true
      return
    }
    // Direct screen-half touch steering while racing (touch left half = steer left, right half = steer right)
    if (root.dataset.phase === 'running' && !e.target.closest('button, select, input, .card, .hud-top-tools')) {
      e.preventDefault()
      const rect = root.getBoundingClientRect()
      const side = e.clientX - rect.left < rect.width * 0.5 ? -1 : 1
      screenSteer.set(e.pointerId, side)
    }
  })
  on(window, 'pointermove', (e) => {
    if (!screenSteer.has(e.pointerId)) return
    const rect = root.getBoundingClientRect()
    screenSteer.set(e.pointerId, e.clientX - rect.left < rect.width * 0.5 ? -1 : 1)
  })
  for (const type of ['pointerup', 'pointercancel'])
    on(window, type, (e) => {
      screenSteer.delete(e.pointerId)
      const b = held.get(e.pointerId)
      held.delete(e.pointerId)
      if (b && ![...held.values()].includes(b)) b.classList.remove('down')
    })
  // Never clear active holds on window resize (iOS Safari fires resize when toolbars animate mid-race)
  for (const type of ['blur', 'orientationchange', 'gamepaddisconnected']) on(window, type, clear)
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
    let touchSide = 0
    for (const v of screenSteer.values()) touchSide += v
    if (touchSide !== 0) touchSide = Math.sign(touchSide)
    const btnSteer = +down('right', 'd', 'arrowright') - +down('left', 'a', 'arrowleft')
    const rawSteer = btnSteer || touchSide || (Math.abs(axis) > 0.16 ? axis : 0)
    const steer = rawSteer * [0.75, 1, 1.22][p.sensitivity]
    const brake = +down('brake', 's', 'arrowdown') || pad?.buttons[6]?.value || 0
    const boost = boostQueued || down('boost', ' ') || !!pad?.buttons[5]?.pressed
    boostQueued = false
    return {
      steer,
      brake,
      throttle: brake ? 0 : p.auto || +down('gas', 'w', 'arrowup') || pad?.buttons[7]?.value || 0,
      boost,
    }
  }
  return { poll, read, clear }
}
