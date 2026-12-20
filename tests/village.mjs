import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
const click = (s) => page.evaluate((s) => document.querySelector(s).click(), s)
const snap = (k) => page.screenshot({ path: 'evidence/' + k + '.jpg', quality: 94, timeout: 120000 })
const travel = async (id, prop = false) => {
  const result = await page.evaluate(
    ({ id, prop }) => {
      document.querySelector('[data-action=map]').click()
      document.querySelector('#jump').checked = true
      document.querySelector('.gear-links details').open = true
      document.querySelector('[data-' + (prop ? 'object' : 'route') + '=' + id + ']').click()
      return [!document.querySelector('.map'), document.querySelector('#prompt').dataset.id]
    },
    { id, prop },
  )
  assert(result[0], id)
  if (prop) assert.equal(result[1], id)
}
page.setDefaultTimeout(120000)
try {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => {
    const raf = window.requestAnimationFrame
    window.requestAnimationFrame = (f) =>
      document.querySelector('#game') ? ((window.frame = f), -1) : raf(f)
  })
  await click('[data-act=explore]')
  await page.waitForFunction(() => window.worldStats, null, { polling: 250 })
  await snap('lane-phone')
  for (const id of ['bridge', 'congklak', 'rice', 'gelang']) {
    await travel(id)
    await snap(id === 'bridge' ? 'portrait' : id + '-phone')
    if (id === 'bridge') {
      await click('[data-action=camera]')
      await snap('portrait-selector')
      await click('[data-cam=exit]')
    }
  }
  await page.setViewportSize({ width: 960, height: 576 })
  for (const id of ['gelang', 'bridge', 'congklak']) {
    await travel(id)
    await snap('walk-' + id)
  }
  for (const id of [
    'bunny',
    'stoolL',
    'stoolR',
    'bench',
    'beep',
    'beepFair',
    'football',
    'wind',
    'chime',
    'kite',
    'lamp',
    'shutter',
  ]) {
    await travel(id, true)
    await click('#action')
    const state = await page.evaluate(
      (id) => JSON.parse(localStorage.getItem('gnw:world:1')).position.props[id],
      id,
    )
    assert(state.on, id)
    console.log(id, 'interacted', state.active)
    if (['stoolL', 'bunny'].includes(id)) {
      await page.evaluate(() => {
        const now = performance.now()
        for (let i = 0; i < 9; i++) window.frame(now + 90 * i)
      })
      await snap(id)
    }
    if (state.active) await click('[data-drop=prop]')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
