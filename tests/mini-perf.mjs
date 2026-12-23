import assert from 'node:assert/strict'
import { page, browser, errors } from './browser.mjs'
page.setDefaultTimeout(90000)
const button = (key) => page.locator('[data-do=' + key + ']')
const click = (selector) => page.locator(selector).evaluate((el) => el.click())
try {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.addInitScript(() => {
    if (!sessionStorage.first) {
      localStorage['gnw:world:1'] = JSON.stringify({ version: 1, options: { quality: 'low' } })
      sessionStorage.first = 1
    }
  })
  await page.reload()
  await click('[data-act=quick]')
  assert.equal(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((e) => e.name.includes('/assets/game-')),
    ),
    false,
  )
  const start = Date.now()
  await click('[data-game=mini4wd]')
  await page.waitForFunction(() => window.pencilStats?.().draw.calls > 0)
  console.log('First render observed in', Date.now() - start, 'ms')
  await button('start').click()
  await page.keyboard.down('w')
  await page.waitForFunction(() => pencilStats().samples.length >= 95)
  const measurement = await page.evaluate(() => {
    const ctx = document.querySelector('.drawing').getContext('webgl2')
    const debug = ctx.getExtension('WEBGL_debug_renderer_info')
    const { samples, draw, state, sound, settings } = pencilStats()
    const a = samples.slice(15).sort((a, b) => a - b)
    return {
      renderer: debug && ctx.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      ua: navigator.userAgent,
      state,
      sound,
      quality: settings.quality,
      frames: a.length,
      p50: a[Math.floor(0.5 * a.length)],
      p95: a[Math.floor(0.95 * a.length)],
      draw,
      heap: performance.memory?.usedJSHeapSize,
    }
  })
  console.log(measurement)
  assert.equal(measurement.sound, 'running')
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await button('menu').click()
  await button('level2').click()
  await button('garage').click()
  await page.selectOption('[data-part=shell]', '2')
  await page.selectOption('[data-part=roller]', '1')
  await page.reload()
  await click('[data-act=quick]')
  await click('[data-game=mini4wd]')
  await button('start').click()
  const c = await page.evaluate(() => pencilStats().cars[0])
  assert.equal(c.setup.level, 2)
  assert.equal(c.setup.shell, 2)
  assert.equal(c.setup.roller, 1)
  assert.equal(c.tune.wall, 0.82)
  console.log('Audio unlock, lazy code, tuning and difficulty after reload passed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
