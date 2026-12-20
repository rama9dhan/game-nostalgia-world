import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows = []
try {
  await page.click('[data-act=quick]')
  await page.waitForTimeout(1350)
  for (const id of ['congklak', 'air', 'gelang', 'congklak', 'gelang', 'air']) {
    const sel = '[data-game=' + id + ']'
    await page.locator(sel).scrollIntoViewIfNeeded()
    await page.hover(sel)
    await page.waitForTimeout(250)
    const t = await page.evaluate((sel) => {
      const start = performance.now()
      document.querySelector(sel).click()
      return new Promise((resolve) => {
        const mo = new MutationObserver(() => {
          if (!document.querySelector('#runtime section')) {
            mo.disconnect()
            resolve(Math.round(performance.now() - start))
          }
        })
        mo.observe(document.querySelector('#runtime'), { childList: true })
      })
    }, sel)
    assert(await page.frames()[1].isVisible('.gn-hero-main-btn:visible'))
    rows.push({ id, ms: t })
    await page.locator('#leave').evaluate((e) => e.click())
  }
  console.log(rows)
  assert.deepEqual(errors, [])
  fs.writeFileSync('evidence/lobby-' + process.argv[2] + '.json', JSON.stringify(rows, null, 2))
} finally {
  await browser.close()
}
