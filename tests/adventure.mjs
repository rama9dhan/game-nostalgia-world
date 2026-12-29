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
  await click('[data-action=pause]')
  await act('avatar')
  await snap('boy')
  for (const [k, v] of Object.entries({
    gender: '1',
    suit: '2',
    hair: '2',
    skin: '1',
    glasses: '1',
    bag: '1',
    hat: '2',
  }))
    await page.selectOption('[data-dress=' + k + ']', v)
  await page.locator('[data-tint="0"]').evaluate((b) => {
    b.value = '#3f728e'
    b.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await snap('avatar')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(450)
  await snap('avatar-phone')
  await page.setViewportSize({ width: 814, height: 548 })
  await page.locator('#spin').evaluate((el) => {
    el.value = -64
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await snap('avatar-turned')
  await act('close')
  await act('continue')
  ok('All seven avatar choices and turntable')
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
  assert.equal(await page.evaluate(() => JSON.parse(localStorage['gnw:world:1']).options.avatar.hat), 2)
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage['gnw:world:1']).options.avatar.tint[0]),
    0x3f728e,
  )
  ok('Carry cat, mount bike, ride and continue with saved gear and outfit')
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
