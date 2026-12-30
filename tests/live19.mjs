import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'mid',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(850);console.log('start',await stats())
}

try{
 await page.setViewportSize({width:950,height:594})
 await start(14,3.61,Math.PI,'spring',-.12)
 for(const [l,season] of [['en','fall'],['id','summer']]){
  await click('[data-action=pause]');await click('.pause [data-act=settings]')
  await page.selectOption('[data-opt=lang]',l)
  await click('[data-act=close]')
  await click('[data-season='+season+']')
  await click('.pause [data-act=continue]')
  await page.waitForFunction(([l,s])=>worldStats.signs.lang===l&&worldStats.season===s,[l,season],{timeout:15000})
  await wait(700);console.log(await page.evaluate(()=>[worldStats.signs,worldStats.season]))
  await snap(l)
 }
 await page.setViewportSize({width:390,height:808})
 await start(-12.66,24.65,Math.PI,'summer')
 await until(()=>worldStats.fire.ready);await click('[data-action=pause]');await click('[data-torch]')
 await until(()=>worldStats.fire.torch);await click('#action')
 await until(()=>worldStats.wheel?.height>0)
 assert.ok(!await page.evaluate(()=>worldStats.fire.torch))
 await snap('cabin')
 await click('[data-shot]');await page.waitForSelector('#polaroid-modal:not([hidden])')
 await snap('photograph');await click('[data-pclose]')
 await click('[data-rest]');await until(()=>worldStats.preview==='pause');await snap('pause')
 await click('.pause [data-act=continue]');await until(()=>!worldStats.preview)
 await click('[data-land]');await until(()=>!worldStats.wheel)
 assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors,await page.evaluate(()=>document.body.innerText.slice(-400)));await snap('failed-live');throw e}finally{await browser.close()}
