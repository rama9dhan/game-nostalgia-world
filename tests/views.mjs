import { page, browser, wait, errors } from './browser.mjs'
import fs from 'node:fs'
page.setDefaultTimeout(90000)
const snap = async (name) => {
  await wait(400)
  await page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 94 })
}
await page.setViewportSize({ width: 960, height: 630 })
const start = Date.now()
await page.click('[data-act=explore]')
await page.waitForSelector('#stick')
const init = Date.now() - start
await page.waitForFunction(() => window.worldStats?.frames.length >= 10)
const stats = await page.evaluate(() => {
  let g = document.querySelector('#game').getContext('webgl2')
  return {
    ...worldStats,
    gpu: g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
    heap: performance.memory?.usedJSHeapSize,
  }
})
console.log({ init, stats })
fs.writeFileSync('evidence/performance.json', JSON.stringify({ init, stats }, null, 2))
// Limit GPU backlog while taking stills on software WebGL. Never alter simulation or rendering code.
await page.evaluate(() => {
  const raf = requestAnimationFrame
  window.requestAnimationFrame = (f) =>
    raf((t) => {
      if (!window.still) f(t)
    })
  window.still = true
})
await snap('street')
const click = (s) => page.locator(s).evaluate((e) => e.click())
for (const [name, id, w, h] of [
  ['street-phone', null, 390, 844],
  ['warung', 'congklak'],
  ['field', 'kelereng'],
  ['school', 'sos'],
  ['fair', 'botol'],
  ['toys', 'beyblade'],
  ['club', 'hockey'],
  ['post', 'catur'],
]) {
  await click('[data-action=map]')
  await page.setViewportSize({ width: w || 960, height: h || 630 })
  if (id) {
    await page.locator('#jump').evaluate((e) => (e.checked = true))
    await click('[data-route=' + id + ']')
  } else await click('[data-act=close]')
  await snap(name)
}
await browser.close()
