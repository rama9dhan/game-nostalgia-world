import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:43000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'low',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:35000});assert.ok(await page.evaluate(()=>!!window.worldStats))
 await wait(850);console.log('start',await stats())
}

const report=()=>page.evaluate(()=>{const {x,z,height,water,eye,diving,reef,pov,draws,triangles,flight,cats}=worldStats;return {x,z,height,water,eye,diving,reef,pov,draws,triangles,flight,cat:cats[0].clip}})
const shot=async name=>{console.log(name,await report());await snap(name)}
const key=async s=>page.keyboard.press(s)
const toggle=()=>click('[data-height=switch]')

try{
 await page.setViewportSize({width:924,height:568})
 await start(-7,4.4,0,'fall',0)
 await shot('autumn')
 await toggle();await until(()=>worldStats.flight?.y>4.5)
 await until(()=>worldStats.flight.y>6.7);await wait(650);await shot('hover')
 await page.keyboard.down('Space');await until(()=>worldStats.flight?.y>12);await page.keyboard.up('Space')
 await page.keyboard.down('d');await until(()=>worldStats.x>-.3);await shot('flying');await page.keyboard.up('d')
 await key('y');await until(()=>worldStats.pov);await shot('air-eye')
 await key('y');await toggle();await until(()=>!worldStats.flight);await shot('landed')
 await key('y');await until(()=>worldStats.pov);await shot('walk-eye')
 await key('y');await key('v');await until(()=>worldStats.bike?.id==='vespa')
 await key('y');await until(()=>worldStats.pov);await shot('ride-eye')
 await key('t');await until(()=>worldStats.flight?.y>2);assert.ok(!await page.evaluate(()=>worldStats.bike))
 await shot('dismount')
 assert.deepEqual(errors,[])
}catch(e){console.log(await report().catch(()=>[]),errors);await snap('error-air');throw e}finally{await browser.close()}
