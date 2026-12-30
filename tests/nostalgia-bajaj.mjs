import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
const click = (selector) => page.locator(selector).evaluate((el) => el.click())
const save = () => page.evaluate(() => JSON.parse(localStorage['gnw:world:1']))
const visible = (selector) => page.waitForSelector(selector, { timeout: 90000 })
page.setDefaultTimeout(90000)
try {
  await page.setViewportSize({ width: 520, height: 360 })
  await page.addInitScript(() => {
    if (sessionStorage.tested) return
    sessionStorage.tested = 1
    localStorage['gnw:world:1'] = JSON.stringify({
      version: 1,
      options: { lang: 'en', quality: 'low', timeOfDay: 'morning' },
      position: { x: 14, z: 0.84, yaw: Math.PI, cameraYaw: 0 },
    })
  })
  await page.reload()
  await click('[data-act=continue]')
  await visible('#stick')
  await click('#prompt')
  await visible('.hm-name-pill')
  assert.equal(await page.locator('.hm-name-pill').textContent(), 'Bu Sari')
  await click('[data-act=later]')
  console.log('NPC dialogue OK')
  await click('[data-action=pause]')
  await click('[data-act=avatar]')
  await page.selectOption('[data-dress=gender]', '1')
  await page.selectOption('[data-dress=suit]', '2')
  await click('[data-act=close]')
  await click('[data-act=continue]')
  await click('#place')
  assert.equal((await save()).options.timeOfDay, 'noon')
  console.log('wardrobe/time OK')
  await click('[data-action=map]')
  await page.locator('#jump').evaluate((b) => (b.checked = true))
  await click('[data-object=cat]')
  await visible('#prompt[data-id=cat]')
  await click('#action')
  await visible('[data-drop=cat]')
  await click('[data-action=map]')
  await click('[data-route=bajaj]')
  await visible('#prompt[data-id=bajaj]')
  assert.equal(await page.locator('#prompt').textContent(), 'Jakarta Bajaj Racing')
  await click('#prompt')
  await visible('.bajaj-prix [data-do=start]')
  assert.match(await page.locator('.bajaj-prix').textContent(), /Your cat waits/)
  await click('[data-do=exit]')
  await visible('#stick')
  await visible('[data-drop=cat]')
  const data = await save()
  assert.equal(data.options.avatar.suit, 2)
  assert.equal(data.options.avatar.gender, 1)
  assert.equal(data.position.gear.cat.active, true)
  console.log('English, cat, appearance and return OK')
  await page.keyboard.press('e')
  await visible('.bajaj-prix [data-do=start]')
  await page.evaluate(() => {
    window.loss = document.querySelector('#game').getContext('webgl2').getExtension('WEBGL_lose_context')
    window.loss.loseContext()
  })
  await page.waitForSelector('.bajaj-prix', { state: 'detached' })
  await page.evaluate(() => window.loss.restoreContext())
  await visible('#stick')
  console.log('context loss closes session and restores controls')
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(
    await page.evaluate(() => [
      document.querySelector('#prompt')?.textContent,
      document.body.innerText.slice(-240),
    ]),
  )
  throw e
} finally {
  await browser.close()
}
