import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:200000})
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

const check=async(tag)=>{
 const r=await page.evaluate(()=>{const w=worldStats;return {at:[w.x,w.z],f:w.flight,cam:w.eye,far:w.far,fog:w.fog,h:w.handContact,a:w.action,yard:w.yard}})
 console.log(tag,JSON.stringify(r));await snap(tag)
 return r
}
try{
 await size(910,602)
 await start(-2.32,3.11,Math.PI,'summer',1.25)
 await press('v');await until(()=>worldStats.bike?.id==='vespa')
 await page.mouse.move(466,270)
 await wait(740);await check('scooter')
 for(let i=0;i<8;i++)await page.mouse.wheel(0,285)
 await wait(1100);await check('scooter-far')
 await press('v');await until(()=>!worldStats.bike)
 await click('[data-action=map]');await page.locator('#jump').check();await click('[data-object=cups]')
 await until(()=>worldStats.action==='cups')
 await click('#action');await until(()=>worldStats.wheel)
 await wait(1100);await snap('cups')
 await click('[data-lens]');await until(()=>worldStats.wheel.pov);await wait(870);await snap('cups-pov')
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,options:{master:0,quality:'low',timeOfDay:'morning',season:'summer'},position:{x:.5,z:2.59,yaw:0,cameraYaw:.67,gear:{cat:{x:.5,z:3.12,yaw:Math.PI,wp:1}}}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats&&document.querySelector('#prompt')?.dataset.id==='cat')
 await click('#prompt')
 await until(()=>worldStats.cats[0].clip==='Carry')
 for(let i=0;i<7;i++)await page.mouse.wheel(0,-294)
 await wait(1420);await check('carry')
 assert.deepEqual(errors,[])
}catch(e){await check('err-ride').catch(()=>{});throw e}finally{await browser.close()}
