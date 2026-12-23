import { page, browser, errors, wait } from './browser.mjs'
import assert from 'node:assert/strict'
page.setDefaultTimeout(90000)
const click = (sel) => page.locator(sel).evaluate((b) => b.click())
const snap = async (name) => {
  await wait(580)
  await page.screenshot({ path: 'evidence/mini-' + name + '.jpg', quality: 90, timeout: 90000 })
}
import { raceTo, clock } from './race-clock.mjs'
try {
  await page.setViewportSize({ width: 667, height: 375 })
  await click('[data-act=quick]')
  await click('[data-game=mini4wd]')
  await page.waitForSelector('[data-do=start]')
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.evaluate(
    () => (localStorage['gnw:world:1'] = JSON.stringify({ version: 1, options: { quality: 'low' } })),
  )
  await page.context().setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await click('[data-act=quick]')
  await clock()
  await click('[data-game=mini4wd]')
  await page.waitForSelector('[data-do=start]', { state: 'attached' })
  await click('[data-do=start]')
  console.log('Offline reload and launch passed')
  await raceTo(178)
  await page.evaluate(() => advance())
  await snap('bolt')
  await raceTo(407)
  await page.evaluate(() => advance())
  await snap('curve')
  const r = await raceTo(1e6)
  assert.equal(r.state, 'results')
  assert.equal(r.gate, 105)
  await snap('results')
  await page.setViewportSize({ width: 320, height: 568 })
  await page.evaluate(() => advance())
  await snap('results-phone')
  const best = await page.evaluate(() => JSON.parse(localStorage['gnw:mini4wd:1']).bests[0])
  assert.equal(best.length, 1)
  await click('[data-do=start]')
  assert(await page.evaluate(() => pencilStats().time < 0 && !pencilStats().cars[0].gate))
  await page.keyboard.press('Escape')
  await click('[data-do=exit]')
  console.log('Offline results, leaderboard, retry and return passed', best, errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
