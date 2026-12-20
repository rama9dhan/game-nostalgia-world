import { browser, page, errors } from './browser.mjs'
import assert from 'node:assert/strict'
const click = (s) => page.locator(s).evaluate((b) => b.click())
const snap = (k) => page.screenshot({ path: 'evidence/' + k + '.jpg', quality: 90 })
page.setDefaultTimeout(90000)
try {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() =>
    localStorage.setItem('gnw:world:1', JSON.stringify({ version: 1, options: { quality: 'low' } })),
  )
  await page.reload()
  await click('[data-act=explore]')
  await page.waitForSelector('#stick')
  await click('[data-action=pause]')
  await click('[data-act=avatar]')
  await snap('mobile-first')
  const check = () =>
    page.evaluate(() =>
      document
        .elementsFromPoint(185, 131)
        .map((e) => [
          e.tagName,
          e.className,
          getComputedStyle(e).backgroundColor,
          e.offsetWidth,
          e.offsetHeight,
        ]),
    )
  console.log(await check())
  await page.selectOption('[data-dress=suit]', '4')
  await snap('mobile-second')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(900)
  await snap('mobile-rotated')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(1100)
  await snap('mobile-return')
  console.log(await check())
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
