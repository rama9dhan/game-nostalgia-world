import { page } from './browser.mjs'
import { nodes, step } from '../src/pencil/track.js'
export async function raceTo(metres) {
  const result = await page.evaluate((metres) => {
    // Run unmodified production game callbacks with a virtual clock. Suppress GPU
    // work only between captures. All inputs are browser events, no state writes.
    let i = 0
    const proto = WebGL2RenderingContext.prototype
    const saved = {}
    for (const k of ['drawArrays', 'drawElements', 'clear']) {
      saved[k] = proto[k]
      proto[k] = () => {}
    }
    const send = (key, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key }))
    try {
      while (i++ < 2300) {
        const r = pencilStats(),
          c = r.cars[0]
        if (c.s >= metres || r.state === 'results') break
        const n = Math.floor(((c.s + 3850) % 3850) / window.step)
        const force = window.curve[n] * c.v * c.v * 0.235 - c.d * 2 - c.side * 0.19
        send('w', true)
        send('a', force < -2)
        send('d', force > 2)
        send(' ', c.s > 120 && c.s < 270)
        window.advance()
      }
    } finally {
      Object.assign(proto, saved)
    }
    const r = pencilStats()
    return {
      state: r.state,
      s: r.cars[0].s,
      t: r.time,
      laps: r.cars.map((c) => c.laps),
      gate: r.cars[0].gate,
      boost: r.cars[0].boost,
    }
  }, metres)
  console.log('virtual RAF', result)
  return result
}
export async function clock() {
  await page.evaluate(
    ([curve, step]) => {
      window.curve = curve
      window.step = step
      const raf = window.requestAnimationFrame
      let now = performance.now() + 100,
        cb
      window.requestAnimationFrame = (fn) => {
        if (!document.querySelector('#pencil')) return raf(fn)
        cb = fn
        return 0
      }
      window.advance = () => {
        if (window.pencilStats?.().state === 'boarding') now = Math.max(now, performance.now())
        cb((now += 200))
      }
    },
    [nodes.map((n) => n.k), step],
  )
}
