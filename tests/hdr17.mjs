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
 await page.addInitScript(()=>{
  const original=WebGL2RenderingContext.prototype.getExtension
  WebGL2RenderingContext.prototype.getExtension=function(name){
   if(name==='EXT_color_buffer_half_float'||name==='EXT_color_buffer_float'){window.noHdr=true;return null}
   return original.call(this,name)
  }
 })
 await page.setViewportSize({width:760,height:500})
 await page.goto(page.url()+'&cinema')
 await start(-25.9,3.7)
 assert.ok(await page.evaluate(()=>window.noHdr))
 await page.keyboard.down('a');await until(()=>worldStats.water==='swim'&&worldStats.effort>.85&&Math.sin(worldStats.stroke)>.55)
 await snap('swim');await page.keyboard.up('a');await until(()=>worldStats.effort<.16);await snap('drift')
 console.log('swim',await stats())
 await page.setViewportSize({width:970,height:650})
 await start(-19.83,1.5,3.14,undefined,-.157)
 await until(()=>worldStats.action==='portal');await snap('door');await click('#action');await page.waitForSelector('[data-portal]');await wait(320);await snap('portal')
 assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
