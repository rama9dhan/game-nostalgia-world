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
await size(974,601)
await start(.2,12.91,0,'spring',0)
const pose=()=>page.evaluate(()=>{let w=worldStats;return {x:w.x,z:w.z,az:w.az,h:w.heading,g:w.gait,yaw:w.yaw,skate:w.skate}})
const dist=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
async function run(key,shift=false,shot=''){
 let a=await pose()
 if(shift)await page.keyboard.down('Shift')
 await page.keyboard.down(key)
 await page.waitForFunction(([x,z])=>Math.hypot(worldStats.x-x,worldStats.z-z)>.28,[a.x,a.z],{timeout:9000})
 let b=await pose()
 if(shot)await snap(shot)
 await page.keyboard.up(key);if(shift)await page.keyboard.up('Shift')
 const delta=dist(Math.atan2(b.x-a.x,b.z-a.z),a.h+(key==='d'?-Math.PI/2:0))
 console.log('control',key,JSON.stringify([a,b]),delta)
 assert.ok(delta<.025&&dist(a.h,b.h)<.01)
 await wait(680)
}
await wait(1170);await snap('idle')
await run('w',false,'walk')
for(const [i,dx] of [245,-371,220].entries()){
 await page.mouse.move(505,275);await page.mouse.down();await page.mouse.move(505+dx,286,{steps:5});await page.mouse.up()
 await wait(760);let a=await pose();await wait(550)
 assert.ok(dist(a.h,(await pose()).h)<.01&&dist(a.h,a.az+Math.PI)<.002)
 await run(i===1?'d':'w',i===1,i===1?'run':'')
}
await start(-1.42,3.55,Math.PI,'spring',2.85)
await press('b');await until(()=>worldStats.skate);await wait(1390);await snap('board')
console.log('board',await pose())
await page.keyboard.down('w');await wait(950);await snap('glide');await page.keyboard.up('w')
await press('b')
await start(12.1,32.04,Math.PI,'summer',0)
await wait(920);await snap('night')
console.log('night',await pose())
assert.deepEqual(errors,[])
}catch(e){await snap("err-pilot23").catch(()=>{});console.log(errors.slice(0,3));throw e}finally{await browser.close()}
