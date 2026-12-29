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
 await start(0,-.75,Math.PI)
 await click('#action');await until(()=>window.roomStats?.z<.87);await wait(650);await snap('kamar')
 await page.mouse.move(320,253);await page.mouse.down();await page.mouse.move(470,250,{steps:6});await page.mouse.up()
 await wait(450);console.log('angle',await page.evaluate(()=>roomStats));await snap('posters')
 for(const x of [674,485,548,610])for(const y of [153,174]){
  if(await page.locator('[data-pick]').count())break
  await page.mouse.click(x,y)
 }
 await until(()=>document.querySelector('[data-pick]'))
 assert.equal(await page.locator('#readable nav button').count(),9)
 await page.locator('#readable nav button').last().evaluate(e=>e.click())
 await page.locator('#readable input').setInputFiles('public/rumahku.webp')
 await until(()=>document.querySelector('#readable [role=status]').textContent.includes('tersimpan'))
 await snap('foto');await click('[data-restore]');await wait(750);await click('[data-dismiss]')
 assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
