import { page, browser, wait, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
page.setDefaultTimeout(45000)
await page.setViewportSize({ width: 768, height: 540 })
const log = []
const pass = (s) => {
  log.push(s)
  console.log(s)
  fs.writeFileSync('evidence/walk.json', JSON.stringify({ log, errors }, null, 2))
}
try {
  await page.addInitScript(() =>
    localStorage.setItem(
      'gnw:world:1',
      JSON.stringify({ version: 1, position: { x: -1.3, z: 1.84, yaw: 0 }, options: { quality: 'low' } }),
    ),
  )
  await page.reload()
  await page.click('[data-act=continue]')
  await page.waitForSelector('#stick')
  await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,'kelereng',{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
  await page.keyboard.press('Space')
  await page.waitForSelector('[data-act=later]')
  await page.screenshot({ path: 'evidence/dika.jpg' })
  await page.click('[data-act=later]')
  pass('NPC Dika, Space and cancel')
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => worldStats.x >= 0.1)
  await page.keyboard.up('ArrowRight')
  await wait(580)
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(() => worldStats.z < 0.34)
  await page.keyboard.up('ArrowUp')
  await wait(450)
  const position = await page.evaluate(() => ({ ...worldStats }))
  pass('Camera-relative keyboard and moving follow ' + JSON.stringify([position.x, position.z]))
  await page.keyboard.press('Escape')
  await page.click('[data-act=title]')
  await page.addInitScript(() => {
    const d = JSON.parse(localStorage['gnw:world:1'])
    d.position = { x: 0, z: -4, yaw: 1 }
    localStorage['gnw:world:1'] = JSON.stringify(d)
  })
  await page.reload()
  await page.click('[data-act=continue]')
  await page.waitForSelector('#stick')
  assert(await page.evaluate(() => worldStats.x === 0 && worldStats.z === 1.64))
  await page.keyboard.press('KeyE')
  assert.equal(page.frames().length, 1)
  pass('Blocked save returns to spawn, no remote launch')
} finally {
  await browser.close()
}
