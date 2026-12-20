import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
const click = (s) => page.locator(s).evaluate((b) => b.click())
page.setDefaultTimeout(65000)
try {
  await page.setViewportSize({ width: 900, height: 640 })
  await click('[data-act=explore]')
  await page.waitForSelector('#stick')
  await click('[data-action=map]')
  assert.equal(await page.locator('[data-route]').count(), 27)
  assert.equal(await page.locator('[data-pin]').count(), 11)
  for (const [width, height] of [
    [1280, 800],
    [768, 1024],
    [844, 390],
    [390, 844],
    [360, 740],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    const buttons = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-pin]'), (el) => {
        const b = el.getBoundingClientRect()
        return (
          document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('button')?.dataset.pin ===
          el.dataset.pin
        )
      }),
    )
    console.log(width, height, buttons.filter(Boolean).length)
    await page.screenshot({ path: 'evidence/atlas' + width + '.jpg', quality: 94 })
    assert(buttons.every(Boolean))
    await page.click('[data-pin=fair]')
    assert.equal(await page.locator('[data-route]:visible').count(), 4)
    assert(await page.locator('#traced').getAttribute('points'))
    await page.click('[data-pin=fair]')
    assert.equal(await page.locator('[data-route]:visible').count(), 27)
  }
  await page.click('[data-pin=bridge]')
  await page.check('#jump')
  await page.click('[data-route=bridge]')
  await page.waitForFunction(() => worldStats.zone === 'bridge')
  assert.deepEqual(errors, [])
  console.log('Bridge travel via marker and destination list passed')
} finally {
  await browser.close()
}
