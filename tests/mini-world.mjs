import { page, browser, errors, wait } from './browser.mjs'
import assert from 'node:assert/strict'
page.setDefaultTimeout(90000)
const click = (sel) => page.locator(sel).evaluate((el) => el.click())
const state = () => page.evaluate(() => [worldStats.x, worldStats.z, worldStats.cameraYaw])
const launch = async () => {
  await click('#action')
  await page.waitForSelector('[data-do=start]')
}
try {
  await page.setViewportSize({ width: 650, height: 420 })
  await page.addInitScript(() => {
    localStorage['gnw:world:1'] = JSON.stringify({
      version: 1,
      options: { quality: 'low' },
      recent: ['air'],
      won: ['air'],
    })
  })
  await page.reload()
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage['gnw:world:1']).won), ['air'])
  await click('[data-act=explore]')
  await page.waitForSelector('#stick')
  await click('[data-action=map]')
  await click('[data-pin=toys]')
  await page.locator('#jump').evaluate((el) => (el.checked = true))
  await click('[data-route=mini4wd]')
  await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,'mini4wd',{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
  await page.screenshot({ path: 'evidence/mini-workshop.jpg', quality: 90, timeout: 90000 })
  const start = await state()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  await page.evaluate(() => {
    const raf = requestAnimationFrame,
      cancel = cancelAnimationFrame
    const queued = new Set(),
      contexts = new Set()
    window.requestAnimationFrame = (fn) => {
      // The hub draws synchronously on every resume. Hold subsequent hub-only
      // frames on SwiftShader while retaining the race and Bajaj callbacks.
      if (!document.querySelector('#pencil') && !document.querySelector('#hud').hidden) return 0
      const id = raf((t) => {
        queued.delete(id)
        fn(t)
      })
      if (document.querySelector('#pencil')) queued.add(id)
      return id
    }
    window.cancelAnimationFrame = (id) => {
      queued.delete(id)
      cancel(id)
    }
    const audio = window.AudioContext
    window.AudioContext = class extends audio {
      constructor() {
        super()
        contexts.add(this)
      }
    }
    window.countActive = () => [
      queued.size,
      [...contexts].filter((c) => c.state !== 'closed').length,
      document.querySelectorAll('#pencil,.drawing').length,
    ]
  })
  const counts = []
  for (let j = 0; j < 5; j++) {
    await launch()
    if (j === 0) {
      await click('[data-do=start]')
      await page.keyboard.press('Escape')
      await click('[data-do=exit]')
    } else if (j === 2) {
      await page.evaluate(() => history.back())
    } else if (j === 3) {
      await page.evaluate(() =>
        document
          .querySelector('.drawing')
          .getContext('webgl2')
          .getExtension('WEBGL_lose_context')
          .loseContext(),
      )
      await page.waitForFunction(() => pencilStats().state === 'lost')
      await click('[data-do=exit]')
    } else await page.keyboard.press('Escape')
    await page.waitForSelector('#pencil', { state: 'detached' })
    await page.waitForSelector('#stick')
    await wait(200)
    assert.deepEqual(await state(), start)
    await cdp.send('HeapProfiler.collectGarbage')
    const metrics = (await cdp.send('Performance.getMetrics')).metrics
    const count = metrics.find((m) => m.name === 'JSEventListeners').value
    counts.push(count)
    const active = await page.evaluate(() => countActive())
    console.log('exit', j + 1, 'position', start, 'RAF/audio/DOM', active, 'listeners', count)
    assert.deepEqual(active, [0, 0, 0])
  }
  assert(counts.at(-1) <= counts[0] + 1)
  const data = await page.evaluate(() => JSON.parse(localStorage['gnw:world:1']))
  assert.deepEqual(data.won, ['air'])
  assert.deepEqual(data.recent, ['mini4wd', 'air'])
  console.log('Five cycles, context loss, browser back and progress passed')
  await click('[data-action=map]')
  await click('[data-route=bajaj]')
  await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,'bajaj',{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
  const before = await state()
  await click('#action')
  await page.waitForSelector('.bajaj-prix[data-phase=menu]')
  await click('[data-do=start]')
  await page.waitForFunction(() => window.pencilStats?.().samples.length >= 3)
  await page.keyboard.press('Escape')
  await click('[data-do=exit]')
  await page.waitForSelector('#stick')
  assert.deepEqual(await state(), before)
  console.log('Bajaj round trip passed', before)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
