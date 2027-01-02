import { page, browser, wait, errors } from './browser.mjs'
import { act } from './actions.mjs'
import { games } from '../src/registry.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('evidence', {recursive:true})
const filter = process.argv.slice(2)
const mode = process.env.MODE
const results = []
const click = (sel) => page.locator(sel).evaluate((el) => el.click())
const snap = (name) => page.screenshot({ path: 'evidence/' + name + '.jpg', quality: 91, timeout: 60000 })
const state = () =>
  page.evaluate(() => {
    const { x, z, yaw, zone } = window.worldStats
    return { x, z, yaw, zone }
  })
page.setDefaultTimeout(65000)
for (const path of ['quick', 'world']) {
  if (mode && path !== mode) continue
  if (path === 'quick') await page.click('[data-act=quick]')
  else {
    if (await page.isVisible('.quick')) await page.click('[data-act=close]')
    await click('[data-act=settings]')
    await page.selectOption('[data-opt=quality]', 'low')
    await click('[data-act=close]')
    await page.setViewportSize({ width: 640, height: 420 })
    await page.click('[data-act=explore]')
    await page.waitForFunction(()=>window.worldStats && !document.querySelector('#hud').hidden,null,{timeout:90000})
    // Optional still-frame test mode for virtualized software renderers. The world
    // renders on every resume and fast travel. No throttling inside the game frames.
    if (process.env.STILL)
      await page.evaluate(() => {
        const raf = requestAnimationFrame
        window.requestAnimationFrame = (f) =>
          raf((t) => {
            if (!document.getElementById('hud')) f(t)
          })
      })
  }
  for (const g of games) {
    if (filter.length && !filter.includes(g.id)) continue
    const row = { id: g.id, path },
      before = errors.length
    results.push(row)
    try {
      if (path === 'world') {
        await click('[data-action=map]')
        await page.locator('#jump').evaluate((el) => (el.checked = true))
        await click('[data-route=' + g.id + ']')
        await page.waitForFunction(id=>window.worldStats?.action===id && !worldStats.preview,g.id)
        await page.waitForSelector('#action:not([hidden]):not(:disabled)')
        row.at = await state()
        assert.equal(row.at.zone, g.zone)
        assert(Math.hypot(row.at.x - g.x, row.at.z - g.z) < 2.14)
      if(process.env.CAPTURES && ['kelereng','gasing','ulartangga'].includes(g.id))await page.screenshot({path:process.env.CAPTURES+'/'+g.id+'.jpg',quality:92})
        await page.keyboard.press('KeyE')
      } else await click('[data-game=' + g.id + ']')
      // V5's iris wipe schedules the iframe mount after the click.
      await page.waitForSelector('#runtime iframe[data-id="' + g.id + '"]', { state: 'attached' })
      await page.waitForSelector('#runtime section', { state: 'detached', timeout: 22000 })
      const f = page.frames()[1]
      await f.waitForSelector('.gn-hero-main-btn:visible')
      row.menu = await f.evaluate(() => activeView)
      assert.equal(row.menu, g.menu)
      await f.locator('.gn-hero-main-btn:visible').evaluate((b) => b.click())
      await wait(840)
      row.view = await f.evaluate(() => activeView)
      assert.equal(g.view, row.view)
      row.engines = await f.evaluate(() => [..._gnLoadedGames])
      // The coach can arrive after activeView, especially on software WebGL.
      const skip = f.locator('#btn-gn-coach-skip')
      if (path === 'quick' || !results.some((r) => r.id === g.id && r.tutorial)) {
        await skip.waitFor({ state: 'visible', timeout: g.id==='karung'?18000:10000 }).catch((e) => {
          if (e.name !== 'TimeoutError') throw e
        })
      }
      if (g.id === 'catur') {
        await page.setViewportSize({ width: 1080, height: 720 })
        await wait(1100)
      }
      row.tutorial = await skip.isVisible()
      if (row.tutorial) await skip.evaluate((b) => b.click())
      await wait(420)
      if (g.id === 'kelereng' && path === 'quick') await snap('marbles')
      row.action = await f.evaluate(act, g.id)
      await click('#leave')
      assert.equal(page.frames().length, 1)
      if (path === 'world') {
        await page.waitForSelector('#stick', { timeout: 60000 })
        assert.deepEqual(await state(), row.at)
        assert(await page.isVisible('#stick'))
        if (g.id === 'catur') await snap('return')
      } else assert(await page.isVisible('[data-game=' + g.id + ']'))
      row.returned = true
      if (errors.length > before) row.errors = errors.slice(before)
    } catch (e) {
      if(path==='world')row.observed=await page.evaluate(()=>[window.worldStats?.x,window.worldStats?.z,window.worldStats?.action,window.worldStats?.preview])
      row.failure = e.message.slice(0, 230)
      await snap('debug-' + path + g.id).catch(() => {})
      if (await page.isVisible('#leave')) await click('#leave')
    }
    console.log(JSON.stringify(row))
    fs.writeFileSync('evidence/' + (process.env.OUT || 'flows') + '.json', JSON.stringify(results, null, 2))
  }
}
await browser.close()
if (results.some((r) => !r.returned || r.errors)) process.exitCode = 1
