import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const until=f=>page.waitForFunction(f,null,{timeout:96000})
async function shot(id){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 console.log(id,await page.evaluate(()=>[worldStats.clock,worldStats.quality,worldStats.scale,worldStats.period]))
 if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+id+'18.jpg',quality:94})
}
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa18)localStorage.setItem('gnw:world:1',sessionStorage.qa18)})
async function visit(x,z,cameraYaw,quality='mid',wet=false){
 await page.evaluate(data=>sessionStorage.qa18=JSON.stringify(data),{version:1,position:{x,z,yaw:3.14,cameraYaw},options:{quality,season:'summer',camera:'close',master:0,weather:'clear',wet}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(950)
}
try{
 await page.setViewportSize({width:916,height:573})
 await page.goto(page.url()+'&cinema')
 await visit(14.27,2.49,.24)
 await shot('daylight')
 await visit(-25.87,10.8,1.25,'high')
 await click('[data-action=phone]');await click('#phone [data-live]');await until(()=>worldStats.lensLive)
 await wait(900);await shot('gold')
 await click('#phone [data-close]');await until(()=>!worldStats.preview)
 await visit(-12.66,24.65,0,'mid',true)
 await until(()=>worldStats.action==='wheel')
 await shot('festival')
 await click('#action');await until(()=>worldStats.wheel?.height>2.7)
 await shot('lantern');await click('[data-lens]');await until(()=>worldStats.wheel.pov)
 await shot('moon');await click('[data-land]');await until(()=>!worldStats.wheel)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
