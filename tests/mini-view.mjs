import { browser, page, wait, errors } from './browser.mjs'
page.setDefaultTimeout(60000)
const click = (sel) => page.locator(sel).evaluate((b) => b.click())
const snap = async (name) => {
  await wait(600)
  await page.screenshot({ path: 'evidence/mini-' + name + '.jpg', quality: 89, timeout: 60000 })
}
try {
  await page.setViewportSize({ width: 900, height: 540 })
  await click('[data-act=quick]')
  await click('[data-game=mini4wd]')
  await page.waitForSelector('[data-do=start]')
  await snap('menu')
  await click('[data-do=garage]')
  await snap('garage')
  await click('[data-do=start]')
  await snap('start')
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.pencilStats().time > 2)
  await snap('chase')
  await page.keyboard.press('c')
  await snap('onboard')
  await page.keyboard.press('c')
  await snap('bumper')
  await page.keyboard.press('c')
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('portrait')
  if (errors.length) throw Error(errors.join())
  console.log(await page.evaluate(() => pencilStats()), errors)
} finally {
  await browser.close()
}
