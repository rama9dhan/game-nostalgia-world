import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:75000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'low',season,lang,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false,...extra}})
 await page.reload();await page.evaluate(()=>sessionStorage.removeItem('qa16'));await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:69000});assert.ok(await page.evaluate(()=>!!window.worldStats))
 await wait(850);console.log('start',await stats())
}


const press=s=>page.keyboard.press(s)
const hold=async(key,f)=>{await page.keyboard.down(key);try{await until(f)}finally{await page.keyboard.up(key)}}
const log=async (tag,shot=false)=>{
 let data=await page.evaluate(()=>{
 const w=worldStats
 const tags=Array.from(document.querySelectorAll('#hud button')).filter(el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden').map(el=>{
 const r=el.getBoundingClientRect(),label=el.dataset.action||el.dataset.height||el.ariaLabel||el.textContent.trim()||el.id||el.className
 const front=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
 return [label,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),el.contains(front)?'ok':'blocked']
 })
 return {pos:[w.x,w.z,w.height,w.yaw,w.az],flight:w.flight,dive:w.diving,eye:w.eye,pov:w.pov,swim:w.water,preview:w.preview,torch:w.fire?.torch,loc:document.querySelector('#place')?.innerText,title:document.title,labels:tags,text:document.body.innerText.slice(-360)}
 })
 console.log(tag,JSON.stringify(data))
 if(shot)await snap(tag)
}
const pause=()=>page.locator('[data-action=pause]').first().click({timeout:4500})
const cont=()=>page.locator('.pause [data-act=continue]').first().click({timeout:4500})
const size=async (width,height)=>{await page.setViewportSize({width,height});await wait(550)}


const see=async tag=>{
 const info=await page.evaluate(()=>{const w=worldStats;return [w.x,w.z,w.yaw,w.az,w.action,w.clock,w.eye,w.free24,w.bike,w.handContact,w.plankton,w.yard.called]})
 console.log(tag,JSON.stringify(info))
 await snap(tag)
 return info
}
try{
 await size(886,535)
 await start(-11.39,4.02,Math.PI,'summer',1.37)
 const phone=await see('phone')
 assert.equal(phone[4],'telepon')
 await click('#action');await until(()=>worldStats.yard.called);await see('lift')
 await until(()=>!worldStats.yard.called)
 await page.keyboard.down('a');await wait(970);await page.keyboard.up('a')
 await see('booth')
 await start(-16.37,13.79,Math.PI,'fall',.22);await see('gable')
 await start(-8.08,7.15,-1.58,'summer',1.32);await see('side')
 await start(-11.88,13.97,Math.PI,'spring',.1)
 await press('t');await until(()=>worldStats.flight?.y>2.37);await see('class')
 await start(22.06,12.3,0,'summer',1.24)
 let river=await see('river')
 assert.ok(river[7]&&Math.abs(river[0]-22.06)<.12&&Math.abs(river[1]-12.3)<.12)
 await start(30,12.25,0,'summer',-.4)
 river=await see('river2')
 assert.ok(river[7]&&Math.abs(river[0]-30)<.12&&Math.abs(river[1]-12.25)<.12)
 await start(18.34,12.5,Math.PI,'summer',1.32)
 await press('g');await until(()=>worldStats.bike?.id==='bajaj')
 await wait(600);await see('driver')
 assert.deepEqual(errors,[])
}catch(e){await see('err-plaza').catch(()=>{});throw e}finally{await browser.close()}

