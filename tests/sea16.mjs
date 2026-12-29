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

await start(-25.9,3.7)
await page.keyboard.down('a');await until(()=>worldStats.water==='swim'&&worldStats.height<-.66&&worldStats.effort>.85&&Math.sin(worldStats.stroke)>.7)
await snap('renang');await page.keyboard.up('a');await until(()=>worldStats.effort<.12);await snap('float');console.log('swim',await stats())
await page.keyboard.down('d');await until(()=>!worldStats.water);await page.keyboard.up('d')
await start(-26.38,11.58)
await until(()=>worldStats.action==='surf')
await click('#action');await until(()=>worldStats.water==='surf')
await page.keyboard.down('a');await until(()=>worldStats.x< -31.4);await page.keyboard.up('a')
await snap('surf');await click('#action');await until(()=>worldStats.water==='swim')
await start(-30.27,16.84)
await until(()=>worldStats.action==='boat')
await click('#action');await until(()=>worldStats.water==='boat')
await page.keyboard.down('w');await until(()=>worldStats.z<11.7);await page.keyboard.up('w')
await wait(690);console.log('boat',await stats());await snap('kapal')
await click('#action');await until(()=>worldStats.water==='swim')
await start(-21.85,9.93)
await click('#action')
await until(()=>worldStats.vault>.42);await snap('vault');await until(()=>!worldStats.vault&&worldStats.x>-21)
console.log('landed',await stats())
await start(-19.83,1.5,3.14,undefined,-.157)
await until(()=>worldStats.action==='portal');await snap('door');await click('#action');await page.waitForSelector('[data-portal]');await wait(320);await snap('portal')
assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
