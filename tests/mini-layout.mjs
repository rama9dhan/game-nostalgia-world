import { page, browser, errors, wait } from './browser.mjs'
import assert from 'node:assert/strict'
page.setDefaultTimeout(90000)
const sizes = [
  [320, 568],
  [360, 640],
  [390, 844],
  [430, 932],
  [844, 390],
  [667, 375],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1920, 1080],
  [2560, 1080],
]
const click = (sel) => page.locator(sel).evaluate((el) => el.click())
const act = (k) => click('[data-do=' + k + ']')
const snap = async (name) => {
  await wait(250)
  await page.screenshot({ path: 'evidence/mini-' + name + '.jpg', quality: 89, timeout: 90000 })
}
const step = () => page.evaluate(() => advance())
const data = () => page.evaluate(() => pencilStats())
async function size(width, height) {
  await page.setViewportSize({ width, height })
  await wait(130)
  await step()
  const info = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.pages button,.dial,.board')].filter((el) => el.offsetWidth)
    const bad = []
    const card = document.querySelector('.pages .card')
    if (card && card.scrollWidth > card.clientWidth + 1) bad.push('horizontal scroll')
    for (const el of items) {
      const r = el.getBoundingClientRect()
      if (r.left < 0 || r.right > innerWidth + 1 || (!card && (r.top < 0 || r.bottom > innerHeight)))
        bad.push(el.outerHTML.slice(0, 60))
      if (el.offsetWidth < 44 || el.offsetHeight < 44) bad.push('target ' + el.innerText)
      if (!card)
        for (const other of items) {
          if (el === other) continue
          const s = other.getBoundingClientRect()
          if (r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top)
            bad.push('overlap ' + el.innerText + ' / ' + other.innerText)
        }
    }
    const cv = document.querySelector('.drawing')
    if (Math.abs(cv.width / cv.height - innerWidth / innerHeight) > 0.015)
      bad.push('aspect ' + cv.width + 'x' + cv.height)
    return { state: pencilStats().state, bad }
  })
  console.log(width, height, info)
  assert.deepEqual(info.bad, [])
}
try {
  await click('[data-act=quick]')
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 })
    const raf = window.requestAnimationFrame
    let fn,
      clock = 100
    window.requestAnimationFrame = (f) => {
      if (!document.querySelector('#pencil')) return raf(f)
      fn = f
      return 0
    }
    window.advance = () => fn((clock += 200))
  })
  await click('[data-game=mini4wd]')
  await page.waitForSelector('[data-do=start]', { state: 'attached' })
  await step()
  await page.evaluate(() => document.fonts.ready)
  for (const sizePair of [
    [1080, 720],
    [320, 568],
    [844, 390],
    [768, 1024],
  ]) {
    await size(...sizePair)
    await snap('menu-' + sizePair[0])
  }
  await act('garage')
  for (const sizePair of [
    [844, 390],
    [320, 568],
    [1280, 720],
  ]) {
    await size(...sizePair)
    await snap('garage-' + sizePair[0])
  }
  for (const key of Object.keys((await import('../src/pencil/setup.js')).parts)) {
    await page.evaluate((key) => {
      const el = document.querySelector('[data-part=' + key + ']')
      el.value = '1'
      el.dispatchEvent(new Event('change', { bubbles: true }))
    }, key)
    assert.equal((await data()).settings[key], 1)
  }
  await step()
  await snap('custom')
  await act('stock')
  await act('menu')
  await page.keyboard.press('2')
  await size(390, 844)
  await act('start')
  await page.keyboard.down('w')
  await page.evaluate(() => {
    for (let i = 0; i < 19; i++) advance()
  })
  assert((await data()).cars[0].v > 0)
  await page.keyboard.press('c')
  await size(320, 568)
  assert.equal((await data()).mode, 1)
  await page.keyboard.press('c')
  await page.keyboard.press('c')
  for (const [w, h] of sizes) {
    await size(w, h)
    if ([320, 390, 844, 768, 1280].includes(w)) await snap('race-' + w)
  }
  const client = await page.context().newCDPSession(page)
  await client.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await size(390, 844)
  const points = await page.evaluate(() =>
    ['right', 'gas'].map((k, id) => {
      const b = document.querySelector('[data-hold=' + k + ']').getBoundingClientRect()
      return { x: b.left + 18, y: b.top + 23, id }
    }),
  )
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points })
  await step()
  assert.equal((await data()).controls.throttle, 1)
  assert.equal((await data()).controls.steer, 1)
  await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
  await step()
  assert.equal((await data()).controls.throttle, 0)
  assert.equal((await data()).controls.steer, 0)
  await page.keyboard.press('m')
  assert.equal((await data()).settings.mute, 1)
  await page.keyboard.press('m')
  await page.evaluate(() => {
    const buttons = Array.from({ length: 16 }, () => ({ value: 0, pressed: false }))
    buttons[7].value = 0.8
    buttons[4].pressed = true
    navigator.getGamepads = () => [{ buttons, axes: [-0.85], mapping: 'standard' }]
    advance()
  })
  assert.equal((await data()).mode, 1)
  assert.equal((await data()).controls.steer, -0.85)
  await page.evaluate(() => {
    navigator.getGamepads = () => []
    advance()
  })
  assert.equal((await data()).controls.throttle, 0)
  await page.evaluate(() => dispatchEvent(new Event('blur')))
  const before = await data()
  await step()
  assert.equal((await data()).time, before.time)
  assert.equal(before.state, 'paused')
  await act('resume')
  await page.keyboard.press('r')
  assert.equal((await data()).state, 'confirm')
  await act('start')
  assert((await data()).time < 0)
  await page.keyboard.press('Escape')
  await act('exit')
  console.log('Touch, cancellation, simulated gamepad, mute, focus, restart passed', errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
