import { page, browser } from './browser.mjs'
import fs from 'node:fs'
fs.mkdirSync('evidence', {recursive:true})
import assert from 'node:assert/strict'
import { quickGames as activities } from '../src/registry.js'
const data = []
try {
  await page.click('[data-act=quick]')
  for (const [width, height] of [
    [390, 844],
    [360, 800],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    const measured = await page.evaluate(async () => {
      await Promise.all(Array.from(document.querySelectorAll('#cards img'), (img) => img.decode()))
      const buttons = [...document.querySelectorAll('#cards button')]
      const bad = []
      for (const el of buttons) {
        el.scrollIntoView({ block: 'center' })
        const rect = el.getBoundingClientRect(),
          text = el.lastElementChild.getBoundingClientRect()
        if (
          rect.bottom < text.bottom ||
          el.scrollWidth > el.clientWidth + 1 ||
          !el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
        )
          bad.push(el.dataset.game)
      }
      document.querySelector('#cards').scrollTop = 0
      return { count: buttons.length, bad }
    })
    console.log(width, measured)
    data.push({ width, height, ...measured })
    if ([390, 1280, 844].includes(width))
      await page.screenshot({
        path: 'evidence/quick' + (width === 390 ? '' : width) + '.jpg',
        quality: 94,
      })
  }
  fs.writeFileSync('evidence/catalog.json', JSON.stringify(data, null, 2))
  assert(data.every((v) => v.count === activities.length && !v.bad.length))
  await page.click('[data-game=karung]')
  await page.waitForSelector('#runtime iframe[data-id="karung"]', { state: 'attached' })
  const f = page.frames()[1]
  await f.waitForSelector('#btn-kr-pvp:visible')
  await f.click('#btn-kr-pvp')
  assert(await f.isVisible('#btn-kr-pvp-start'))
  console.log('Karung 2P visible')
  await f.click('#btn-kr-pvp-cancel')
  await f.click('#btn-krm-back')
  await page.waitForSelector('#runtime', { state: 'hidden' })
  console.log('Original back OK')
} finally {
  await browser.close()
}
