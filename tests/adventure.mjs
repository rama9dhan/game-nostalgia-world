import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const click = (s) => page.locator(s).evaluate((el) => el.click())
const act = (k) => click('[data-act=' + k + ']')
const snap = (k) => page.screenshot({ path: 'evidence/' + k + '.jpg', quality: 93 })
const state = () => page.evaluate(() => worldStats)
const start = async (k) => {
  await act(k)
  await page.waitForFunction(() => window.worldStats?.frames.length > 2)
}
const gear = async (k) => {
  await click('[data-action=map]')
  await page.locator('#jump').evaluate((el) => (el.checked = true))
  await click('[data-object=' + k + ']')
  await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,k,{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
  await click('#action')
  await page.waitForSelector('[data-drop=' + k + ']')
}
page.setDefaultTimeout(65000)
const log = []
const ok = (m) => {
  console.log(m)
  log.push(m)
  fs.writeFileSync('evidence/adventure.json', JSON.stringify({ log, errors }, null, 2))
}
try {
  await page.setViewportSize({ width: 814, height: 548 })
  await page.evaluate(() =>
    localStorage.setItem('gnw:world:1', JSON.stringify({ version: 1, options: { quality: 'low' } })),
  )
  await page.reload()
  await start('explore')
  await gear('cat')
  await page.waitForFunction(() => worldStats.gear.cat.active)
  await page.waitForFunction(() => worldStats.frames.length >= 10)
  await snap('cat')
  await gear('bike')
  await page.waitForFunction(() => worldStats.gear.bike.active)
  await page.waitForTimeout(3500)
  await snap('cycle')
  const p = await state()
  await page.keyboard.down('KeyS')
  await page.waitForFunction((z) => worldStats.z > z + 0.29, p.z)
  await page.keyboard.up('KeyS')
  await page.keyboard.press('KeyR')
  await snap('riding')
  await click('[data-action=pause]')
  await act('title')
  await page.reload()
  await start('continue')
  const s = await state()
  assert(s.gear.cat.active && s.gear.bike.active)
  ok('Carry cat, mount bike, ride and continue with saved gear')
  await click('[data-drop=bike]')
  await page.waitForFunction(() => !worldStats.gear.bike.active)
  await page.keyboard.press('KeyF')
  await page.waitForFunction(() => !worldStats.gear.cat.active)
  await click('[data-action=map]')
  await snap('dropped')
  await act('close')
  assert.deepEqual(errors, [])
  ok('Dismount, put down cat and reopen map')
} catch (e) {
  await snap('adventure-error')
  throw e
} finally {
  await browser.close()
}
