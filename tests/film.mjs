// Capture actual world frames on the software WebGL runner, sampled at 15 Hz.
// Run against a production preview with URL set as in tests/browser.mjs.
import { page, browser, errors } from './browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const dir = '/tmp/nostalgia-film'
mkdirSync(dir, { recursive: true })
let n = 0
const snap = async (name) =>
  page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 94, timeout: 120000 })
const click = (s) => page.evaluate((s) => document.querySelector(s).click(), s)
async function next(count, name) {
  for (let i = 0; i < count; i++) {
    const data = await page.evaluate(() => {
      const fn = window.nextFrame
      fn((window.clockMs += 1000 / 15))
      return document.getElementById('game').toDataURL('image/jpeg', 0.946).split(',')[1]
    })
    writeFileSync(dir + '/' + n++ + '.jpg', Buffer.from(data, 'base64'))
  }
  if (name) {
    await snap(name)
    console.log(
      name,
      n,
      await page.evaluate(() => [worldStats.x, worldStats.z, document.querySelector('#prompt').dataset.id]),
    )
  }
}
async function begin(position) {
  await page.evaluate(
    (p) =>
      sessionStorage.setItem(
        'film',
        JSON.stringify({ version: 1, options: { quality: 'low', master: 0 }, position: p }),
      ),
    position,
  )
  await page.reload()
  await page.evaluate(() => {
    const raf = window.requestAnimationFrame
    window.requestAnimationFrame = (fn) => {
      if (!document.querySelector('#game')) return raf(fn)
      window.nextFrame = fn
      window.clockMs ??= performance.now()
      return -2
    }
  })
  await click('[data-act=continue]')
  await page.waitForFunction(() => window.worldStats && window.nextFrame, null, {
    polling: 300,
    timeout: 120000,
  })
}
try {
  await page.addInitScript(() => localStorage.setItem('gnw:world:1', sessionStorage.getItem('film')))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => document.fonts.ready)
  await snap('title-phone')
  await page.setViewportSize({ width: 768, height: 432 })
  await begin({ x: 2.07, z: 1.04, yaw: 0.09, cameraYaw: -0.63 })
  await next(5, 'home-front')
  await click('#action')
  await next(21, 'cuddle')
  assert(await page.evaluate(() => worldStats.gear.cat.active))
  await click('#action')
  await next(16, 'basket')
  assert(await page.evaluate(() => worldStats.gear.bike.active))
  const gear = await page.evaluate(() => worldStats.gear)
  await begin({ x: 16.3, z: 4.37, yaw: -Math.PI / 2, cameraYaw: 0.03, gear })
  await next(8, 'side')
  await page.keyboard.down('KeyA')
  await next(22, 'ride-side')
  await page.keyboard.up('KeyA')
  await next(6)
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '15',
    '-i',
    dir + '/%d.jpg',
    '-frames:v',
    String(n),
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'libx264',
    '-threads',
    '2',
    '-crf',
    '18',
    '-movflags',
    '+faststart',
    'evidence/gameplay.mp4',
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
