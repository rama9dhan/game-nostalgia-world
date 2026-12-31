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

try{
await size(1120,670)
await start(14.99,29.95,0,'summer',0)
await wait(1330)
await click('[data-action=camera]');await click('[data-clean]')
await wait(1000);await snap('booths');await page.mouse.click(475,303);await wait(625)
const get=()=>page.evaluate(()=>{let w=worldStats;return [w.x,w.z,w.action,w.midwaySite,w.cats.map(a=>[a.x,a.z,a.free]),w.seat,w.az,w.heading]})
console.log('plaza',JSON.stringify(await get()))
await click('[data-action=map]');await page.locator('#jump').check();await click('[data-object=balloons]')
await wait(1650);console.log('station',JSON.stringify(await get()));await snap('station')
assert.equal((await get())[2],'balloons')
await click('#action');await until(()=>worldStats.wheel);await wait(850);await snap('riding')
const r=await get();console.log('ride',JSON.stringify(r));assert.ok(Math.hypot(r[5][0]-22.34,r[5][2]-22.71)<2.91)
assert.deepEqual(r[3],[22.34,22.71,false])
await click('[data-land]');await until(()=>!worldStats.wheel)
await wait(630);await press('t');await until(()=>worldStats.flight?.y>6.63)
await page.mouse.move(640,216);await page.mouse.down();await page.mouse.move(640,482,{steps:5});await page.mouse.up()
await wait(900);await snap('aerial')
await start(31.5,35.24,0,'summer',.03);await wait(600);await snap('lawn')
const beach=await get()
assert.ok(Math.hypot(beach[0]-31.5,beach[1]-35.24)<.08)
assert.deepEqual(errors,[])
}catch(e){await snap("err-tour23").catch(()=>{});console.log(errors.slice(0,3));throw e}finally{await browser.close()}
