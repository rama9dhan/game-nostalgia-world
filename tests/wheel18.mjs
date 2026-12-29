import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'18.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,gear,cameraYaw=0){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw,gear},options:{quality:'low',season:'summer',timeOfDay:'evening',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(850);console.log('start',await stats())
}
try{
 await page.setViewportSize({width:806,height:522})
 await start(-12.66,24.65,Math.PI)
 await snap('gate')
 await until(()=>worldStats.action==='wheel')
 await click('#action');await until(()=>worldStats.wheel?.height>0)
 const contacts=()=>page.evaluate(()=>worldStats.handContact)
 const verify=async()=>{const hands=await contacts();console.log("rail contact error (m)",hands);assert.ok(hands.every(v=>Number.isFinite(v)&&v<.0005))}
 await wait(750);await verify();console.log(await page.evaluate(()=>worldStats.wheel));await snap('car')
 await click('[data-lens]');await until(()=>worldStats.wheel.pov)
 await page.mouse.move(180,230);await page.mouse.down();await page.mouse.move(63,204,{steps:3});await page.mouse.up()
 await snap('seat')
 await until(()=>worldStats.wheel.height>4.6)
 assert.ok(await page.evaluate(()=>Math.abs(worldStats.wheel.az)<.15))
 console.log(await page.evaluate(()=>worldStats.wheel))
 await verify();await snap('pov');await click('[data-lens]');await wait(600);await snap('riding');await verify()
 await page.keyboard.press('c');await until(()=>worldStats.wheel.pov)
 await page.keyboard.press('c');await until(()=>!worldStats.wheel.pov)
 await click('[data-land]');await until(()=>!worldStats.wheel)
 console.log('land',await stats())
 assert.ok(await page.evaluate(()=>Math.hypot(worldStats.x+12.66,worldStats.z-24.65)<.01&&worldStats.visible))
assert.deepEqual(errors,[])
}catch(e){console.log(await stats().catch(()=>[]),errors);await snap('error'+process.argv[1].split(/[\\/]/).pop()).catch(()=>{});throw e}finally{await browser.close()}