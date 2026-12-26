import {page,browser,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=sel=>page.locator(sel).first().evaluate(el=>el.click())
const wait=t=>page.waitForTimeout(t)
const snap=async k=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+k+'.jpg',quality:94})}
try{
 page.setDefaultTimeout(42000)
 await page.addInitScript(()=>{if(window===top&&sessionStorage.preset)localStorage.setItem('gnw:world:1',sessionStorage.preset)})
 async function spawn(x,z,yaw,weather='clear',timeOfDay='morning',season='summer',gear){
  await page.evaluate(data=>sessionStorage.preset=JSON.stringify(data),{version:1,options:{master:0,quality:'low',weather,timeOfDay,season},position:{x,z,yaw,cameraYaw:yaw,gear}})
  await page.reload()
  await click('[data-act=continue]')
  await page.waitForFunction(()=>window.worldStats?.fauna?.length===6)
  await wait(1850)
 }
 await spawn(10.17,2.86,0)
 await click('[data-action=pause]')
 for(const season of ['spring','summer','fall','winter'])for(const weather of ['clear','rain','storm','cloud']){
   await click('[data-season='+season+']');await click('[data-weather='+weather+']')
   await page.waitForFunction(([s,w])=>worldStats.preview==='pause'&&worldStats.weather===w&&worldStats.season===s,[season,weather])
   if(weather==='clear'||season==='summer')await snap(season+weather)
 }
 console.log('16 combinations OK')
 await click('[data-season=summer]');await click('[data-weather=clear]');await click('[data-act=continue]')
 for(const [id,x,z] of [['hen0',10.15,2.85],['bird3',-4.1,3.34]]){
   await spawn(x,z,0)
   await snap(id+'-before')
   console.log(await page.evaluate(()=>[worldStats.fauna,document.querySelector('#prompt').dataset.id]))
   await page.waitForFunction(id=>document.querySelector('#prompt').dataset.id===id,id)
   await page.keyboard.press('KeyE')
   await page.waitForFunction(id=>worldStats.fauna.find(a=>a[0]===id)[3],id)
   await click('[data-action=camera]')
   for(let j=0;j<5;j++)await click('[data-cam=in]')
   await click('[data-cam=clean]');await wait(1100);await snap(id)
   await page.keyboard.press('Escape');await page.keyboard.press('KeyF')
   await page.waitForFunction(id=>!worldStats.fauna.find(a=>a[0]===id)[3],id)
   console.log(id,'hold, release OK')
 }
 await spawn(0,2.3,0,'clear','morning','summer',{cat:{x:0,z:2.91,yaw:3.14}})
 await page.keyboard.press('KeyP')
 await wait(425);await snap('pet')
 await wait(1000);await page.keyboard.press('KeyE')
 await click('[data-action=camera]')
 for(let j=0;j<5;j++)await click('[data-cam=in]')
 await click('[data-cam=clean]');await wait(1250)
 await snap('cat')
 await page.keyboard.press('Escape')
 await page.setViewportSize({width:360,height:760})
 await wait(360);await snap('mobile')
 const [l,r]=await page.evaluate(()=>[document.querySelector('#place').getBoundingClientRect().right,document.querySelector('.hudtop').getBoundingClientRect().left])
 assert(l<=r)
 assert.deepEqual(errors,[])
 console.log('Climate, animals, phone HUD OK')
}catch(e){console.log(await page.evaluate(()=>document.body.innerText.slice(-430)));await snap('error');throw e}finally{await browser.close()}
