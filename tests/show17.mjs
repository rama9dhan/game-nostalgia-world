import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'17.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:39000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,gear,cameraYaw=0){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw,gear},options:{quality:'mid',season:'summer',timeOfDay:'evening',camera:'close',master:.27,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(850);console.log('start',await stats())
}
try{
 await start(14,3.23,Math.PI,undefined,-.12)
 await snap('buSari')
 await start(-14.4,28.57,Math.PI,undefined,.25)
 await snap('track')
 await start(-23,4.25,-1.57,{cat:{x:-24.65,z:4.6,yaw:1.57,wp:1}},-.53)
 await page.keyboard.down('w');await until(()=>worldStats.tracks.paw>3);await page.keyboard.up('w')
 console.log('paw',await page.evaluate(()=>worldStats.tracks))
 await snap('paws')
 assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
