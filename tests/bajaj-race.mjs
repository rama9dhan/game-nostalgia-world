import { page, browser, errors, wait } from './browser.mjs'
import { clock, raceTo } from './race-clock.mjs'
import { selectCourse, nodes } from '../src/pencil/track.js'
import { course } from '../src/adventures/bajaj/course.js'
import assert from 'node:assert/strict'
selectCourse(course)
console.log(
  'Track bounds',
  Math.max(...nodes.map((n) => Math.abs(n.p.x))),
  Math.max(...nodes.map((n) => Math.abs(n.p.z))),
  Math.max(...nodes.map((n) => Math.abs(n.k))),
)
page.setDefaultTimeout(90000)
const click = (sel) => page.locator(sel).evaluate((el) => el.click())
const snap = async (name) => {
  await page.evaluate(() => advance())
  await wait(350)
  await page.screenshot({ path: 'evidence/prix-' + name + '.jpg', quality: 90 })
}
try {
  await page.setViewportSize({ width: 690, height: 412 })
  await page.addInitScript(() => {
    const frame = requestAnimationFrame
    window.requestAnimationFrame = (fn) => {
      if (document.getElementById('hud') && !document.getElementById('pencil')) return 0
      return frame(fn)
    }
    localStorage['gnw:world:1'] = JSON.stringify({
      version: 1,
      position: { x: -10, z: 27.25, yaw: Math.PI, cameraYaw: 0 },
      options: { quality: 'low' },
      recent: ['air'],
    })
    localStorage['gnw:adventure:bajaj:1'] = '{"id":"broken"}'
  })
  await page.reload()
  await click('[data-act=continue]')
  await page.waitForSelector('#stick', { state: 'attached' })
  console.log('Hub ready', await page.locator('#prompt').getAttribute('data-id'))
  assert.equal(await page.locator('#prompt').getAttribute('data-id'), 'bajaj')
  await click('[data-action=map]')
  await page.locator('#jump').evaluate((el) => (el.checked = true))
  await click('[data-route=bajaj]')
  await page.waitForSelector('#prompt[data-id=bajaj]', { state: 'attached' })
  console.log('Arrived')
  await clock()
  await click('#prompt')
  await page.waitForSelector('[data-do=start]', { state: 'attached' })
  console.log('Menu ready')
  await page.evaluate(() => document.fonts.ready)
  await snap('menu')
  await click('[data-do=garage]')
  assert.equal(await page.locator('[data-skin]').inputValue(), 'classic-orange')
  await page.evaluate(() => {
    for (const option of [...document.querySelector('[data-skin]').options]) {
      const el = document.querySelector('[data-skin]')
      el.value = option.value
      el.dispatchEvent(new Event('change', { bubbles: true }))
    }
  })
  await page.locator('[data-paint="0"]').evaluate((b) => {
    b.value = '#bb5cf0'
    b.dispatchEvent(new Event('input', { bubbles: true }))
  })
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage['gnw:adventure:bajaj:1']).colors[0]),
    '#bb5cf0',
  )
  await snap('custom')
  await click('[data-do=stock]')
  await click('[data-do=start]')
  assert.equal(await page.evaluate(() => pencilStats().state), 'boarding')
  await page.evaluate(() => {
    for (let i = 0; i < 10 && pencilStats().state === 'boarding'; i++) advance()
  })
  assert.equal(await page.evaluate(() => pencilStats().state), 'running')
  await snap('start')
  await raceTo(45)
  await snap('chase')
  console.log('Draw', await page.evaluate(() => pencilStats().draw))
  await page.keyboard.press('c')
  await snap('cab')
  await page.keyboard.press('c')
  await page.keyboard.press('c')
  await page.setViewportSize({ width: 390, height: 844 })
  await raceTo(182)
  await snap('portrait')
  await page.setViewportSize({ width: 690, height: 412 })
  const r = await raceTo(1e6)
  assert.equal(r.gate, 105)
  assert.equal(r.state, 'results')
  await snap('results')
  await click('[data-do=exit]')
  await page.waitForSelector('#stick', { state: 'attached' })
  const data = await page.evaluate(() => ({
    world: JSON.parse(localStorage['gnw:world:1']),
    best: JSON.parse(localStorage['gnw:bajaj-race:1']).bests[0],
    toy: localStorage['gnw:mini4wd:1'],
  }))
  assert.equal(data.toy, undefined)
  assert.deepEqual(data.world.recent, ['air'])
  assert.deepEqual([data.world.position.x, data.world.position.z], [-10, 27.25])
  assert.equal(data.best.length, 1)
  assert.deepEqual(errors, [])
  console.log('Pangkalan, skin, boarding, 3 laps, leaderboard, village return passed', data.best)
} finally {
  await browser.close()
}
