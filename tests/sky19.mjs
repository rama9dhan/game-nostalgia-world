import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:43000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'mid',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]');await wait(220);await snap('loader')
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:35000});assert.ok(await page.evaluate(()=>!!window.worldStats))
 await wait(850);console.log('start',await stats())
}


try{
 await page.setViewportSize({width:1170,height:684})
 await start(0,4.75,Math.PI,'fall',Math.PI-.252)
 await click('[data-height=switch]');await until(()=>worldStats.flight?.y>6.8);await wait(820)
 await snap('rise')
 await page.keyboard.down('Space');await until(()=>worldStats.flight?.y>15);await page.keyboard.up('Space')
 await wait(1500);await snap('island')
 await page.keyboard.down('a');await until(()=>worldStats.x>4.5)
 await snap('bank');await page.keyboard.up('a')
 await page.keyboard.press('y');await until(()=>worldStats.pov);await snap('birds-eye')
 await page.keyboard.press('y');await click('[data-height=switch]');await until(()=>!worldStats.flight)
 console.log('clear landing',await stats())
 assert.deepEqual(errors,[])
}catch(e){console.log(errors);await snap('error');throw e}finally{await browser.close()}
