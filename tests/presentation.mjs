import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const click = (s) => page.locator(s).evaluate((el) => el.click())
const choose = async (k) => {
  await click('[data-action=camera]')
  await click('[data-cam=' + k + ']')
}
const snap = async (name) =>
  page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 94, timeout: 80000 })
const log = []
const ok = (m) => {
  log.push(m)
  console.log(m)
  fs.writeFileSync('evidence/presentation.json', JSON.stringify({ log, errors }, null, 2))
}
const start = async (k) => {
  await click('[data-act=' + k + ']')
  await page.waitForFunction(() => window.worldStats?.frames.length > 1)
}
page.setDefaultTimeout(95000)
try {
  await page.setViewportSize({ width: 720, height: 440 })
  await page.evaluate(() =>
    localStorage.setItem('gnw:world:1', JSON.stringify({ version: 1, options: { quality: 'low' } })),
  )
  await page.reload()
  await start('explore')
  await page.keyboard.press('KeyC')
  await page.waitForSelector('#lens')
  await page.locator('#lens input').evaluate((el) => {
    el.value = 0.8
    el.dispatchEvent(new Event('input'))
  })
  await click('[data-cam=close]')
  await page.waitForFunction(() => worldStats.camera === 'close' && worldStats.fov < 45)
  await snap('follow')
  await choose('wide')
  await page.waitForFunction(() => worldStats.camera === 'wide' && worldStats.fov > 51.9)
  await snap('wide')
  await choose('third')
  await page.waitForFunction(() => worldStats.camera === 'third')
  await choose('cinema')
  await page.waitForFunction(() => worldStats.camera === 'cinema')
  await page.reload()
  await start('continue')
  const stats = await page.evaluate(() => worldStats)
  assert.equal(stats.camera, 'cinema')
  assert.equal(await page.evaluate(() => JSON.parse(localStorage['gnw:world:1']).options.sensitivity), 0.8)
  ok('All four modes, sensitivity and camera preference across reload')
  await choose('clean')
  assert(!(await page.isVisible('#stick')))
  await snap('cinema')
  await page.mouse.click(362, 189)
  assert(await page.isVisible('#stick'))
  await page.mouse.move(390, 211)
  await page.mouse.down()
  await page.mouse.move(478, 227)
  await page.mouse.up()
  await page.waitForFunction((az) => Math.abs(worldStats.az - az) > 0.08, stats.az)
  await page.keyboard.press('KeyR')
  await page.waitForFunction((az) => Math.abs(worldStats.az - az) < 0.003, stats.az)
  ok('Clean HUD, mouse orbit and keyboard reset')
  await choose('story')
  await page.waitForFunction(
    () =>
      worldStats.filming && Number(document.querySelector('#film').style.getPropertyValue('--fade')) < 0.03,
  )
  await snap('cutscene')
  await click('#film button')
  await page.waitForFunction(() => !worldStats.filming)
  const after = await page.evaluate(() => worldStats)
  for (const field of ['x', 'z', 'yaw', 'camera', 'az']) assert.equal(after[field], stats[field])
  assert(await page.isVisible('#stick'))
  assert.deepEqual(errors, [])
  ok('In-game film, skip, restored player and camera')
} finally {
  await browser.close()
}
