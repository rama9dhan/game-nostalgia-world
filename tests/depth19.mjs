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
 await page.setViewportSize({width:914,height:547})
 await start(-25.41,4.3,0,'fall',0)
 await page.keyboard.down('a');await until(()=>worldStats.x< -31);await page.keyboard.up('a')
 await shot('beach')
 await toggle();await until(()=>worldStats.diving>3.95)
 await wait(800);await shot('reef')
 await click('[data-action=camera]');await snap('lens')
 assert.equal(await page.locator('#lens [data-cam]').count(),3)
 await click('[data-cam=pov]');await until(()=>worldStats.pov);await wait(700)
 await shot('dive-eye')
 await page.keyboard.down('Shift');await until(()=>worldStats.diving>5.95);await page.keyboard.up('Shift')
 await shot('deep')
 await key('y');await toggle();await until(()=>!worldStats.diving);await shot('surface')
 await page.keyboard.down('d');await until(()=>!worldStats.water);await page.keyboard.up('d')
 await shot('returned')
 assert.deepEqual(errors,[])
}catch(e){console.log(await report().catch(()=>[]),errors);await snap('error');throw e}finally{await browser.close()}
