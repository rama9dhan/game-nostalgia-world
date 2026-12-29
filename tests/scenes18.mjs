import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'18.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,gear,cameraYaw=0){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw,gear},options:{quality:'mid',season:'summer',timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(850);console.log('start',await stats())
}
try{
 await page.setViewportSize({width:864,height:566})
 await start(14.27,2.49,Math.PI,undefined,.24)
 await snap('warung')
 await page.keyboard.press('j');await until(()=>worldStats.jump&&worldStats.height-worldStats.ground>.38);await snap('jump')
 await start(-30.27,16.84,0,undefined,-1.23)
 await until(()=>worldStats.action==='boat')
 await click('#action');await until(()=>worldStats.water==='boat')
 await wait(1300)
 const pins=await page.evaluate(()=>worldStats.handContact)
 console.log('helm contact error (m)',pins)
 assert.ok(pins.every(v=>Number.isFinite(v)&&v<.0005))
 await snap('boat')
 await start(-25.87,6.15,0,undefined,1.54)
 await click('[data-action=phone]');await click('#phone [data-live]')
 await until(()=>worldStats.lensLive)
 await until(()=>worldStats.dolphins.air>=2&&worldStats.dolphins.first[1]>.78)
 console.log('dolphins',await page.evaluate(()=>worldStats.dolphins))
 await snap('dolphin')
assert.deepEqual(errors,[])
}catch(e){console.log(await stats().catch(()=>[]),errors);await snap('error'+process.argv[1].split(/[\\/]/).pop()).catch(()=>{});throw e}finally{await browser.close()}