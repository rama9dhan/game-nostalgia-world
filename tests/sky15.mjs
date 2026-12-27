import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'15.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:38000})
try{
 await page.addInitScript(()=>localStorage.setItem('gnw:world:1',JSON.stringify({version:1,position:{x:-23.65,z:17.75,yaw:-1.35},options:{quality:'mid',camera:'close',master:.15}})))
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats);await wait(2400)
 await snap('sun');console.log(await page.evaluate(()=>[worldStats.x,worldStats.z,worldStats.period,worldStats.eye]))
 await page.evaluate(()=>{const btn=document.querySelector('#place');btn.click()})
 await wait(1650);await snap('time')
 assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>document.body.innerText.slice(-220)));await snap('bad');throw e}finally{await browser.close()}
