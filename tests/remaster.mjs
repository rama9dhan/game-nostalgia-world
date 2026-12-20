import { page, browser, wait, errors } from './browser.mjs'
import assert from 'node:assert/strict'
const click = (s) => page.locator(s).evaluate((b) => b.click())
const snap = async (name) => {
  await page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 93, timeout: 90000 })
  console.log(
    name,
    await page.evaluate(() => {
      const s = window.worldStats
      return s && [s.x, s.z, s.camera, s.draws, s.triangles, s.frames.at(-1)]
    }),
  )
}
page.setDefaultTimeout(60000)
const travel = async (id) => {
  await click('[data-action=map]')
  await page.locator('#jump').evaluate((b) => (b.checked = true))
  await click('[data-route=' + id + ']')
  assert(!(await page.isVisible('.map')), id)
}
try {
  await page.setViewportSize({ width: 1200, height: 720 })
  await page.evaluate(() => document.fonts.ready)
  await snap('start')
  await click('[data-act=explore]')
  await page.waitForSelector('#stick')
  await page.waitForFunction(() => window.worldStats?.frames.length >= 2)
  await snap('lane')
  if (!process.env.SHORT) {
    await click('[data-action=camera]')
    assert((await page.textContent('[data-cam=close]')).includes('Close Follow'))
    await snap('selector')
    await click('[data-cam=exit]')
    for (const name of ['bridge', 'rice', 'garden', 'congklak', 'gelang', 'kelereng', 'gimbot']) {
      await travel(name)
      await snap('walk-' + name)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await travel('bridge')
    await snap('portrait')
    await click('[data-action=camera]')
    await snap('portrait-selector')
    await click('[data-cam=exit]')
    await page.setViewportSize({ width: 844, height: 390 })
    await travel('gelang')
    await snap('landscape')
    await page.setViewportSize({ width: 1024, height: 768 })
    await travel('congklak')
    await snap('tablet')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
