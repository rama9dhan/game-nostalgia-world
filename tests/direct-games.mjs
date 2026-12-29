import './stub.mjs'
// Exercise the actual world, shell and original menus. No debug teleport APIs.
// Set CHROMIUM_PATH and URL as in tests/browser.mjs. Arguments filter game IDs.
import assert from 'node:assert/strict'
import { page, browser, errors } from './browser.mjs'
import { games, mini, bajajGame, tokoSpots } from '../src/registry.js'
import { approach } from '../src/spots.js'

const all = [...games, mini, bajajGame, ...tokoSpots]
const ids = process.argv.slice(2)
const filter = ids.length ? all.filter(g => ids.includes(g.routeId || g.id)) : all
const click = selector => page.locator(selector).evaluate(el => el.click())
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('gnw:world:1')))
const pose = () => page.evaluate(() => {
  const { x, z, yaw, cameraYaw } = window.worldStats
  return { x, z, yaw, cameraYaw }
})
const capture = async id => {
  if (process.env.CAPTURES) {
    await page.waitForFunction(() => {
      const iris = document.getElementById('iris')
      return !iris || getComputedStyle(iris).opacity === '0'
    })
    await page.screenshot({ path: process.env.CAPTURES + '/' + id + '.png', timeout: 60000 })
  }
}
try {
  assert.equal(new Set(all.map(g => g.id)).size, 26)
  assert.ok(filter.length)
  page.setDefaultTimeout(154000)
  await page.setViewportSize({ width: 780, height: 510 })
  await page.addInitScript(() => {
    if (window !== window.top) return
    localStorage.setItem('gnw:world:1', JSON.stringify({
      version: 1,
      options: { quality: 'low', lang: 'id', master: 0 },
      position: { x: 9.78, z: 4.32, yaw: Math.PI, cameraYaw: 0 },
      won: ['air'],
      recent: ['air'],
    }))
  })
  await page.reload()
  console.log('Loading saved v8 position')
  await click('[data-act=continue]')
  await page.waitForSelector('#stick')
  await page.waitForFunction(()=>window.worldStats&&document.querySelector('[data-action=map]')&&!document.querySelector('#postcard'))
  assert.deepEqual(await pose(), { x: 9.78, z: 4.32, yaw: Math.PI, cameraYaw: 0 })
  assert.equal(await page.evaluate(()=>worldStats.residents),0)
  for (const [i, g] of filter.entries()) {
    const route = g.routeId || g.id
    console.log('Approach', route)
    await click('[data-action=map]')
    assert.equal(await page.locator('[data-route="' + route + '"]').count(), 1)
    await page.locator('#jump').evaluate(el => { el.checked = true })
    await click('[data-route="' + route + '"]')
    await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,g.id,{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
    assert.equal(await page.locator('.hm-stage').count(), 0)
    const at = await pose()
    assert.ok(Math.hypot(at.x - g.x, at.z - g.z - approach(g)) < 0.22, g.id)
    if (['congklak','layangan','bajaj','mini4wd','kaleng','sos'].includes(g.id)) await capture(route)
    if (i % 3 === 0) await page.keyboard.press('KeyE')
    if (i % 3 === 1) await page.locator('#action').click()
    if (i % 3 === 2) await page.locator('#action').click()
    if (g.native) {
      const start = '#pencil [data-do="play:campaign"]'
      await page.waitForSelector(start,{timeout:95000})
      if(g.id==='bajaj'){
        await page.waitForFunction(()=>window.pencilStats?.().draw.fleet?.length===8)
        const fleet=await page.evaluate(()=>pencilStats().draw.fleet)
        assert.equal(new Set(fleet.map(([l])=>l)).size,8)
        assert.deepEqual(fleet.map(([,rider])=>rider),[true,false,false,false,false,false,false,false])
        await capture('garage')
      }
      assert.equal(await page.locator('#pencil.bajaj-prix').count(), +(g.id === 'bajaj'))
      await click(start)
      await page.waitForFunction(() => window.pencilStats?.().samples.length >= 3)
      // Check actual acceleration, then leave after the native menu debounce.
      await page.keyboard.down('ArrowUp')
      await page.waitForFunction(() => window.pencilStats().cars[0].v > 1)
      if(g.id==='bajaj'){
        await page.waitForTimeout(1100)
        await capture('street')
      }
      await page.keyboard.up('ArrowUp')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#pencil[data-phase=paused]')
      await page.waitForTimeout(210)
      await click('#pencil [data-do=exit]')
      await page.waitForSelector('#pencil', { state: 'detached' })
    } else {
      await page.waitForSelector('#runtime iframe[data-id="' + g.id + '"]', { state: 'attached' })
      await page.waitForSelector('#runtime section', { state: 'detached' })
      const frame = page.frames()[1]
      await frame.waitForSelector('.gn-hero-main-btn:visible')
      assert.equal(await frame.evaluate(() => activeView), g.menu)
      await frame.locator('.gn-hero-main-btn:visible').evaluate(el => el.click())
      await frame.waitForFunction(view => activeView === view, g.view)
      await click('#leave')
      assert.equal(page.frames().length, 1)
    }
    await page.waitForSelector('#stick')
    assert.deepEqual(await pose(), at, 'returned pose of ' + g.id)
    const saved = await save()
    assert.equal(saved.recent[0], g.id)
    assert.ok(saved.won.includes('air'))
    for (const key of Object.keys(at)) assert.equal(saved.position[key], at[key])
    console.log(g.id, 'launch + return OK', at.x, at.z)
  }
  assert.deepEqual(errors, [])
  console.log(filter.length, 'direct game routes passed')
} catch (error) {
  console.error(await page.evaluate(() => ({
    prompt: document.getElementById('prompt')?.outerHTML,
    view: document.body.innerText.slice(-450),
  })))
  await capture('failed')
  throw error
} finally {
  await browser.close()
}
