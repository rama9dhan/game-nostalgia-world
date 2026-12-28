import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'16.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:39000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,gear,cameraYaw=0){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw,gear},options:{quality:'high',season:'summer',timeOfDay:'evening',camera:'close',master:.27,weather:'clear',wet:true}})
 await page.setViewportSize({width:1060,height:660});await page.goto(page.url().split('?')[0]+'?stats&cinema');await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(850);console.log('start',await stats())
}
try{

await start(0,4.16,.52,undefined,.39)
await wait(1600);await snap('evening')
console.log('renderer',await page.evaluate(()=>[worldStats.draws,worldStats.triangles,worldStats.frames.slice(-5)]))
await click('#place');await click('#place');await click('#place');await until(()=>worldStats.clock==='16.45')
await wait(1600);await snap('golden')
await page.mouse.move(600,365);await page.mouse.down();await page.mouse.move(453,370,{steps:3});await page.mouse.up()
await wait(850)
await page.mouse.wheel(0,-320);await wait(1400)
await snap('close')
console.log('rotation',await stats())
assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
