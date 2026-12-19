import { page, browser, wait } from './browser.mjs'
const snap = async (name) => {
  await wait(450)
  await page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 93 })
}
await page.setViewportSize({ width: 1280, height: 800 })
await snap('title')
await page.setViewportSize({ width: 390, height: 844 })
await snap('phone')
await page.click('[data-act=quick]')
await snap('quick')
await browser.close()
