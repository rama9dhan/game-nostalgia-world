import { page, browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'

page.setDefaultTimeout(90000)
const click = sel => page.locator(sel).evaluate(b => b.click())
const arrive = async () => {
  await click('[data-act=continue]')
  await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,'bajaj',{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
  await click('#action')
  await page.waitForSelector('.bajaj-prix[data-phase=menu]')
}
try {
  await page.setViewportSize({width:844,height:390})
  await page.addInitScript(() => {
    if (sessionStorage.seeded) return
    localStorage['gnw:world:1'] = JSON.stringify({
      version:1, position:{x:-10,z:27.25,yaw:Math.PI,cameraYaw:0}, options:{quality:'low'}
    })
    sessionStorage.seeded = 'yes'
  })
  await page.reload()
  await arrive()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.selectOption('[data-skin]','hijau-betawi')
  await page.evaluate(() => {
    document.querySelector('[data-do=start]').click()
    if (pencilStats().state !== 'boarding') throw Error('Boarding did not begin')
    dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  })
  await page.waitForSelector('#stick')
  await page.context().setOffline(true)
  await page.reload({waitUntil:'domcontentloaded'})
  await arrive()
  assert.equal(await page.locator('[data-skin]').inputValue(),'hijau-betawi')
  await click('[data-do=start]')
  await page.waitForSelector('.bajaj-prix[data-phase=running]')
  await page.keyboard.down('w')
  await page.waitForFunction(() => pencilStats().samples.length >= 95)
  const result = await page.evaluate(() => {
    const {samples,draw,cars} = pencilStats()
    const a = samples.slice(15).sort((a,b) => a-b)
    return {frames:a.length,p50:a[Math.floor(.5*a.length)],p95:a[Math.floor(.95*a.length)],draw,s:cars[0].s}
  })
  console.log(result)
  assert(result.s>0)
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await click('[data-do=exit]')
  await page.waitForSelector('#stick')
  assert.deepEqual(errors,[])
  console.log('Cancel, offline reload, saved livery, race and return passed')
} finally { await browser.close() }
