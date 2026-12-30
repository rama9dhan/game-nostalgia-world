import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:43000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'high',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:35000});assert.ok(await page.evaluate(()=>!!window.worldStats))
 await wait(850);console.log('start',await stats())
}

const orbit=async (dx,dy)=>{
 await page.mouse.move(650,398);await page.mouse.down()
 await page.mouse.move(650+dx,398+dy,{steps:7});await page.mouse.up()
 await wait(1400)
}
try{
 await page.setViewportSize({width:1392,height:848})
 await start(-18.1,4.55,0,'fall',-.5)
 await page.keyboard.press('t');await until(()=>worldStats.flight?.y>6.77)
 await orbit(6,-149)
 for(let i=0;i<6;i++)await page.mouse.wheel(0,-300)
 await wait(1500);await snap('copter')
 assert.equal(await page.locator('#loads button:visible').count(),0)
 await orbit(214,-43);await snap('profile')
 await orbit(-363,252);await snap('overhead')
 await page.keyboard.press('y');await until(()=>worldStats.pov)
 await orbit(410,-111);await snap('sky')
 await start(0,4.75,Math.PI,'winter',Math.PI-.252)
 await page.keyboard.press('t');await until(()=>worldStats.flight?.y>6.79)
 await wait(1400);await snap('frost')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
