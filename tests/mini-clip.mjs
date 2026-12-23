import { page, browser, errors } from './browser.mjs'
import { mkdirSync } from 'node:fs'
import { nodes, step,selectCourse } from '../src/pencil/track.js'
import assert from 'node:assert/strict'

// Capture real browser renders at fixed virtual intervals for visual comparison.
// This sequence is silent and must not be used as a throughput benchmark.
const bajaj=process.env.BAJAJ==='1'
if(bajaj)selectCourse((await import('../src/adventures/bajaj/course.js')).course)
const dir = process.env.FRAMES || 'evidence/race-frames'
mkdirSync(dir, { recursive: true })
page.setDefaultTimeout(90000)
const click = (s) => page.locator(s).evaluate((el) => el.click())
try {
  await page.setViewportSize({ width: 800, height: 450 })
  if(bajaj){
    await page.addInitScript(()=>{
      const raf=requestAnimationFrame
      window.requestAnimationFrame=fn=>document.querySelector('#hud')?0:raf(fn)
      localStorage['gnw:world:1']=JSON.stringify({version:1,position:{x:-10,z:27.25,yaw:Math.PI,cameraYaw:0},options:{quality:'mid'}})
    })
    await page.reload()
    await click('[data-act=continue]')
    await page.waitForSelector('#prompt[data-id=bajaj]',{state:'attached'})
  }else await click('[data-act=quick]')
  await page.evaluate(
    ([curve, spacing]) => {
      const raf = requestAnimationFrame
      let draw,
        time = 100
      window.requestAnimationFrame = (f) => {
        if (!document.querySelector('#pencil')) return raf(f)
        draw = f
        return 0
      }
      const key = (key, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key }))
      window.renderNext = (i) => {
        if (i===-1)time=performance.now()+1200
        const c = pencilStats().cars[0]
        const k = curve[Math.floor(((c.s + 3850) % 3850) / spacing)]
        const steer = k * c.v * c.v * 0.235 - c.d * 2 - c.side * 0.19
        key('a', steer < -1.5)
        key('d', steer > 1.5)
        key('w', true)
        key(' ', i >= 143 && i < 160)
        if ([98, 128, 142].includes(i)) {
          key('c', true)
          key('c', false)
        }
        draw((time += 1000 / 15))
      }
    },
    [nodes.map((n) => n.k), step],
  )
  await click(bajaj?'#prompt':'[data-game=mini4wd]')
  await page.waitForSelector('[data-do=start]', { state: 'attached' })
  await page.evaluate(() => document.fonts.ready)
  await click('[data-do=level2]')
  await click('[data-do=start]')
  if(bajaj)await page.evaluate(()=>renderNext(-1))
  for (let i = 0; i < 195; i++) {
    await page.evaluate((i) => renderNext(i), i)
    await page.screenshot({ path: dir + '/' + String(i).padStart(4, '0') + '.jpg', quality: 89 })
    if (i % 30 === 0) console.log(i, await page.evaluate(() => [pencilStats().time, pencilStats().cars[0].s]))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
