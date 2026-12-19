import { page, browser, wait, errors } from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out = []
try {
  await page.click('[data-act=quick]')
  const session = await page.context().newCDPSession(page)
  await session.send('Performance.enable')
  for (const id of [
    'kelereng',
    'air',
    'gimbot',
    'karung',
    'domino',
    'sos',
    'bebek',
    'karambol',
    'gearclash',
    'congklak',
  ]) {
    await page.locator('[data-game=' + id + ']').evaluate((b) => b.click())
    const f = page.frames()[1]
    await f.waitForSelector('.gn-hero-main-btn:visible')
    const shop = f.locator('.gn-lobby-tab[data-ltab=shop]:visible')
    await shop.first().click()
    const count = await f.locator('.shop-items :visible').count()
    const panel = await f.locator('.gn-lobby-tab[data-ltab=shop]:visible').first().getAttribute('class')
    let party = false
    if (id === 'kelereng') {
      await f.locator('.gn-hero-pvp-btn:visible').first().click()
      await wait(300)
      party = await f.isVisible('#btn-party-start')
      if (party) await f.click('#btn-party-cancel')
    }
    await page.click('#leave')
    await wait(110)
    assert.equal(page.frames().length, 1)
    await session.send('HeapProfiler.collectGarbage')
    const metrics = Object.fromEntries(
      (await session.send('Performance.getMetrics')).metrics
        .filter((m) =>
          ['Documents', 'JSHeapUsedSize', 'JSEventListeners', 'Frames', 'Nodes'].includes(m.name),
        )
        .map((m) => [m.name, m.value]),
    )
    out.push({ id, count, panel, party, ...metrics })
    console.log(out.at(-1))
    fs.writeFileSync('evidence/resources.json', JSON.stringify({ out, errors }, null, 2))
  }
} finally {
  await browser.close()
}
