import { page, browser, wait, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
page.setDefaultTimeout(60000)
const results = []
const ok = (s) => {
  results.push(s)
  console.log(s)
  fs.writeFileSync('evidence/checks.json', JSON.stringify({ results, errors }, null, 2))
}
const click = (s) =>
  page
    .locator(s)
    .first()
    .evaluate((b) => b.click())
const act = (k) => click('[data-act=' + k + ']')
const snap = (name) => page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 90 })
const state = () => page.evaluate(() => window.worldStats)
const key = 'gnw:world:1'
try {
  await page.evaluate((key) => {
    localStorage.setItem(key, '{')
    localStorage.setItem('gn_settings_v1', 'sentinel')
  }, key)
  await page.reload()
  assert(!(await page.isVisible('[data-act=continue]')))
  ok('Malformed save ignored')
  for (const [width, height] of [
    [1920, 1080],
    [1280, 800],
    [1024, 768],
    [768, 1024],
    [844, 390],
    [360, 800],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    const buttons = await page
      .locator('nav button')
      .evaluateAll((btns) => btns.map((b) => b.getBoundingClientRect().toJSON()))
    assert(buttons.every((b) => b.left >= 0 && b.right <= width && b.bottom <= height && b.top >= 0))
    await act('quick')
    assert.equal(await page.locator('[data-game]').count(), 24)
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    await page.selectOption('#filter', 'duo')
    assert.equal(await page.locator('[data-game]').count(), 14)
    await page.fill('#query', 'kelereng')
    assert.equal(await page.locator('[data-game]').count(), 1)
    await act('close')
    ok([width, height].join('x') + ' title bounds, catalog, duo and search')
  }
  await act('settings')
  await page.selectOption('[data-opt=lang]', 'en')
  await page.selectOption('[data-opt=quality]', 'low')
  await act('close')
  assert.equal(await page.locator('[data-act=explore]').innerText(), 'Explore World')
  ok('Switch to English')
  await act('quick')
  await page.route('**/legacy/index.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<p>Offline simulation</p>' }),
  )
  await click('[data-game=air]')
  await page.waitForSelector('#runtime section button')
  await page.unroute('**/legacy/index.html')
  await click('#runtime section button')
  await page.waitForSelector('#runtime section', { state: 'detached' })
  let f = page.frames()[1]
  assert.equal(await f.evaluate(() => settings.lang), 'en')
  await f.waitForSelector('.gn-hero-main-btn:visible')
  await snap('lobby-phone')
  ok('Timeout, retry and English lobby')
  await page.evaluate(() => history.back())
  await page.waitForSelector('#runtime', { state: 'hidden', timeout: 3500 })
  assert(await page.isVisible('.quick'))
  assert.equal(page.frames().length, 1)
  ok('Browser Back removes runtime')
  await page.evaluate(() => {
    const b = document.querySelector('[data-game=kelereng]')
    b.click()
    b.click()
  })
  await page.waitForSelector('#runtime section', { state: 'detached' })
  assert.equal(page.frames().length, 2)
  f = page.frames()[1]
  await f.waitForSelector('.gn-hero-main-btn:visible')
  await f.locator('.gn-hero-main-btn:visible').evaluate((b) => b.click())
  await wait(1150)
  if (await f.isVisible('#btn-gn-coach-skip'))
    await f.locator('#btn-gn-coach-skip').evaluate((b) => b.click())
  await wait(430)
  assert.equal(await f.evaluate(() => activeView), 'game')
  await snap('round-phone')
  await page.keyboard.press('Escape')
  assert(await f.isVisible('#btn-pause-resume'))
  await page.keyboard.press('Escape')
  await click('#leave')
  await act('close')
  ok('Double launch guard, phone round, Escape pause and resume')
  await act('explore')
  await page.waitForSelector('#stick')
  await page.waitForFunction(() => window.worldStats?.frames?.length > 2)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 3 })
  let r = await page.locator('#stick').boundingBox()
  const a = { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 0 },
    b = { x: a.x + 42, y: a.y, id: 0 },
    c = { x: 348, y: a.y, id: 1 }
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const origin = await state()
  await touch('touchStart', a)
  await touch('touchMove', b)
  await page.waitForFunction((o) => Math.hypot(worldStats.x - o.x, worldStats.z - o.z) > 0.12, origin)
  await touch('touchStart', b, c)
  await touch('touchCancel')
  await wait(720)
  assert(await page.evaluate(() => !document.querySelector('#stick i').style.transform))
  ok('Joystick movement, multitouch and touchCancel')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.keyboard.down('Shift')
  await page.keyboard.down('ArrowUp')
  const start = await state()
  await page.waitForFunction((z) => worldStats.z < z - 0.15, start.z)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.keyboard.up('ArrowUp')
  await page.keyboard.up('Shift')
  await wait(520)
  await page.keyboard.press('Escape')
  await page.waitForSelector('.pause')
  const saved = await state()
  await act('continue')
  await page.keyboard.press('Escape')
  await act('title')
  await page.reload()
  await act('continue')
  await page.waitForSelector('#stick')
  const restored = await state()
  assert(Math.hypot(saved.x - restored.x, saved.z - restored.z) < 0.005)
  ok('Landscape, Shift+Arrow, blur, pause and saved position after reload')
  await click('[data-action=map]')
  await click('[data-route=air]')
  await page.waitForFunction(() => worldStats.path === 0, null, { timeout: 180000 })
  assert.equal(await page.locator('#prompt').getAttribute('data-id'), 'air')
  ok('Walk to Gelang Air via map')
  await click('[data-action=quick]')
  await click('[data-game=air]')
  await page.waitForSelector('#runtime section', { state: 'detached' })
  await click('#leave')
  assert(await page.isVisible('.quick'))
  await act('close')
  await click('[data-action=pause]')
  await act('settings')
  await act('reset')
  await act('cancel')
  await act('reset')
  await act('yes')
  await page.waitForSelector('[data-act=explore]')
  assert.equal(await page.evaluate(() => localStorage.gn_settings_v1), 'sentinel')
  assert(await page.evaluate(() => !Object.keys(localStorage).some((k) => k.startsWith('gnw:'))))
  ok('World Quick Play, reset cancel and confirm, existing production key preserved')
} finally {
  await browser.close()
}
