import {page, browser, errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=sel=>page.locator(sel).evaluate(el=>el.click())
const snap=async id=>{
  if(process.env.CAPTURES) await page.screenshot({path:process.env.CAPTURES+'/'+id+'.jpg',quality:94})
}
const change=async (season,period,quality='mid')=>{
  await click('[data-action=pause]')
  await click('[data-act=settings]')
  for (const [key,value] of Object.entries({season,timeOfDay:period,quality})) await page.selectOption('[data-opt='+key+']',value)
  await click('[data-act=close]')
  await click('[data-act=continue]')
  await page.waitForFunction(({season,quality})=>worldStats.season===season && worldStats.quality===quality,{season,quality})
}
async function route(game,instant){
  await click('[data-action=map]')
  await page.locator('#jump').evaluate((el,value)=>el.checked=value,instant)
  await click('[data-route="'+game+'"]')
  await page.waitForFunction(id=>worldStats.path===0 && document.getElementById('prompt').dataset.id===id,game)
}
async function measure(name) {
  const result=await page.evaluate(async ()=>{
    const frames=[]
    let start=performance.now(),last
    while(performance.now()-start<3500){
      const t=await new Promise(requestAnimationFrame)
      if(last) frames.push(t-last)
      last=t
    }
    const fps=1000*frames.length/frames.reduce((sum,v)=>sum+v,0)
    const {gait,quality,scale,night,draws,triangles}=worldStats
    return {gait,quality,scale,night:+night.toFixed(2),draws,triangles,fps:+fps.toFixed(1)}
  })
  console.log(name,JSON.stringify(result))
}
try{
  page.setDefaultTimeout(70000)
  await page.setViewportSize({width:1280,height:720})
  await snap('title')
  await click('[data-act=explore]')
  await page.waitForFunction(()=>window.worldStats?.gait==='Idle')
  assert.deepEqual(await page.evaluate(()=>[worldStats.residents,worldStats.companions,worldStats.markers]),[0,0,28])
  await page.waitForTimeout(1800)
  await measure('Jalan kampung')
  await snap('awal')
  await page.keyboard.down('KeyD')
  await page.waitForFunction(()=>worldStats.gait==='Walking')
  await page.keyboard.down('Shift')
  await page.waitForFunction(()=>worldStats.gait==='Running')
  await page.keyboard.up('KeyD')
  await page.keyboard.up('Shift')
  await page.waitForFunction(()=>worldStats.gait==='Idle')
  console.log('Walking, Running, Idle OK')
  await route('congklak',false)
  await page.waitForTimeout(700)
  await snap('congklak')
  console.log('Walk to Warung OK')
  await click('[data-action=camera]')
  await click('[data-cam=clean]')
  assert.ok(await page.locator('#hud.clean').count())
  await page.keyboard.press('Escape')
  await change('spring','noon')
  await route('layangan',true)
  await page.waitForTimeout(1300)
  await snap('sakura')
  await change('fall','evening')
  await route('sos',true)
  await page.waitForFunction(()=>worldStats.night>.18 && worldStats.night<.27)
  await snap('maple')
  await change('summer','night')
  await route('kaleng',true)
  await page.waitForFunction(()=>worldStats.night>.96)
  await measure('Pasar Malam')
  await snap('booth')
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(600)
  await snap('ponsel')
  await change('summer','morning','low')
  await page.waitForFunction(()=>worldStats.night<.05)
  await route('mini4wd',true)
  await measure('390x844')
  await snap('mini-portrait')
  assert.ok(await page.locator('#prompt.game-spot[data-id=mini4wd]').isVisible())
  await page.click('#prompt')
  await page.waitForSelector('#pencil [data-do="play:campaign"]')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#stick')
  console.log('Season, time, clean HUD, portrait interaction OK')
  assert.deepEqual(errors,[])
} catch(e) {
  console.log(await page.evaluate(()=>document.body.innerText.slice(-400)))
  await snap('error')
  throw e
} finally {await browser.close()}
