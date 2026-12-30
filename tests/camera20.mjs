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
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:75000});assert.ok(await page.evaluate(()=>!!window.worldStats))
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
await size(800,486)
async function record(id,button='[data-action=phone]'){
 await click(button)
 await click('#phone [data-live]');await until(()=>worldStats.lensLive)
 if(!await page.evaluate(()=>worldStats.selfie))await click('[data-view]')
 await until(()=>worldStats.selfie);await wait(850);await snap(id+'-self')
 await click('[data-capture]');await until(()=>document.querySelector('#phone img')?.naturalWidth>0)
 await click('#phone [data-live]');await click('[data-mode=video]');await wait(520)
 await click('[data-capture]');await wait(3320)
 await until(()=>/REC\s+\d+:0[3-9]|REC\s+\d+:[1-5]\d/.test(document.querySelector('#phone')?.innerText))
 await click('[data-capture]')
 await until(()=>document.querySelector('#phone video')?.videoWidth>0)
 console.log('camera photo, decoded clip',id,await page.evaluate(async()=>{
   const v=document.querySelector('#phone video'),b=await fetch(v.src).then(r=>r.blob())
   return [v.videoWidth,v.videoHeight,b.type,b.size]
 }))
 await snap(id+'-video')
 await press('Escape');await wait(350);if(await page.locator('#phone').count())await press('Escape')
 await until(()=>!worldStats.preview)
}
await start(0,4.65,0,'spring',.19)
await press('t');await until(()=>worldStats.flight?.y>5.91)
await record('flight');assert(await page.evaluate(()=>worldStats.flight?.y>4))
await press('t');await until(()=>!worldStats.flight)
for(const id of ['coaster','cups','balloons','wheel']){
 await click('[data-action=map]');await page.locator('#jump').check();await click('[data-object='+id+']')
 await until(()=>!!worldStats.action&&!worldStats.preview)
 await click('#action');await until(()=>!!worldStats.wheel)
 await record(id,'[data-ridephone]')
 assert.equal(await page.evaluate(()=>worldStats.wheel.type),id)
 await click('[data-land]');await until(()=>!worldStats.wheel)
}
await start(-25.4,4.35);await hold('a',()=>worldStats.x< -31.3);await press('t');await until(()=>worldStats.diving>4.1)
await record('dive')
assert.ok(await page.evaluate(()=>worldStats.diving>3.8))
assert.deepEqual(errors,[])
}catch(e){await snap("err-camera20").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
