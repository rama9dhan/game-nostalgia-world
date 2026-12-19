import { page, browser, errors } from './browser.mjs'
import fs from 'node:fs'
try {
  await page.setViewportSize({ width: 960, height: 630 })
  await page.addInitScript(() =>
    localStorage.setItem('gnw:world:1', JSON.stringify({ version: 1, options: { quality: 'low' } })),
  )
  await page.reload()
  const start = Date.now()
  await page.click('[data-act=explore]')
  await page.waitForSelector('#stick', { timeout: 60000 })
  const init = Date.now() - start
  const stats = await page.evaluate(async () => {
    const gl = document.querySelector('#game').getContext('webgl2')
    const frames = []
    const sample = async () => {
      await new Promise((r) => requestAnimationFrame(r))
      const a = performance.now()
      await new Promise((r) => requestAnimationFrame(r))
      frames.push(performance.now() - a)
    }
    for (let i = 0; i < 6; i++) await sample()
    const t = performance.now()
    for (let i = 0; i < 30; i++) await new Promise((r) => requestAnimationFrame(r))
    const avg = (performance.now() - t) / 30
    return {
      avg,
      fps: 1000 / avg,
      ...window.worldStats,
      heap: performance.memory?.usedJSHeapSize,
      gpu: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
    }
  })
  console.log(init, stats.avg, stats.fps, errors)
  fs.writeFileSync('evidence/low.json', JSON.stringify({ init, stats, errors }, null, 2))
} finally {
  await browser.close()
}
