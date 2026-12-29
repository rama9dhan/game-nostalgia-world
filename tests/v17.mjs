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
 await start(-1.8,1.33,1.9,undefined,-.7)
 await snap('park');await page.keyboard.press('v')
 await until(()=>worldStats.bike?.id==='vespa')
 await wait(900);console.log('mounted',await page.evaluate(()=>worldStats.bike));await snap('vespa');assert.ok((await page.evaluate(()=>Math.max(...worldStats.bike.error)))<.01)
 await page.keyboard.down('d');await page.keyboard.down('w');await until(()=>worldStats.bike?.travel>1.1);await page.keyboard.up('d');await page.keyboard.up('w');console.log('turn',await page.evaluate(()=>worldStats.bike.error));await snap('turn')
 await page.keyboard.press('k');await click('#action');await until(()=>!worldStats.bike)
 await start(.11,-.54,3.1)
 const light=async()=>{
  await click('[data-action=pause]');await click('[data-torch]');await until(()=>worldStats.action?.startsWith('fuel'))
  const right=await page.evaluate(()=>worldStats.handContact[1])
  console.log('torch contact error (m)',right)
  assert.ok(Number.isFinite(right)&&right<.0005)
  await click('#action');await until(()=>worldStats.fire.count>0)
 }
 await light()
 await until(()=>worldStats.fire.count>=2)
 console.log('fire',await page.evaluate(()=>worldStats.fire))
 await page.keyboard.down('s');await until(()=>worldStats.z>1.8);await page.keyboard.up('s');await snap('chaos');await click('[data-flame=reset]');await until(()=>!worldStats.fire.count&&!worldStats.fire.shelter)
 await page.keyboard.down('w');await until(()=>worldStats.z<-.47);await page.keyboard.up('w')
 await light()
 await click('[data-action=pause]');await click('[data-weather=rain]')
 await until(()=>!worldStats.fire.count)
 console.log('rain',await page.evaluate(()=>worldStats.fire))
 assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
