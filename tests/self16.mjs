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

page.on('dialog', d=>d.accept())
await start(.5,2.38,0,{cat:{x:.5,z:3.12,yaw:Math.PI,wp:1}})
await until(()=>worldStats.action==='cat')
await click('#prompt');await until(()=>worldStats.cats[0].clip==='Carry');await wait(1300)
await snap('angkat');await click('[data-action=phone]');await click('#phone [data-live]');await click('[data-view]')
await until(()=>worldStats.selfie&&worldStats.cats[0].held)
await wait(1500);console.log('selfie',await stats());await snap('cat')
await page.selectOption('[data-retro]','Nostalgia 2000-an')
await page.locator('.optics input').evaluate(e=>{e.value='1.2';e.dispatchEvent(new Event('input'))})
await wait(500);await click('[data-capture]');await page.waitForSelector('#phone img');await snap('catfilm')
await click('#phone [data-erase]');await click('#phone [data-no]');await click('#phone [data-erase]');await click('#phone [data-yes]');await page.waitForSelector('#phone img',{state:'detached'})
await click('#phone [data-live]');await click('#phone [data-mode=video]');await wait(750);await click('[data-capture]')
await wait(1600);await click('[data-view]');await until(()=>!worldStats.selfie);await wait(1400);await click('[data-view]')
await until(()=>worldStats.selfie);await wait(2100);await click('[data-capture]')
await until(()=>document.querySelector('#phone video')?.videoWidth>0)
await snap('record');await click('#phone [data-close]');await until(()=>!worldStats.preview&&worldStats.cats[0].held)
console.log('flip, gallery and delete OK')
assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
