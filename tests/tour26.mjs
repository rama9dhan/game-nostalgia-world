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
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:135000});assert.ok(await page.evaluate(()=>!!window.worldStats))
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
// Photographs for the offline album. Only the HUD is hidden during capture.
const photo=async name=>{
 const sheet=await page.addStyleTag({content:'#hud{visibility:hidden!important}'})
 await wait(500);await snap(name)
 await sheet.evaluate(o=>o.remove())
}
try{
 await size(1280,760)
 await start(1.84,29.6,Math.PI,'spring',.37,'id',{quality:'high',timeOfDay:'night'})
 await wait(1400);await photo('fair')
 await click('[data-action=map]');await page.locator('#jump').check();await click('[data-object=coaster]')
 await until(()=>worldStats.action==='coaster')
 await click('#action');await until(()=>worldStats.wheel)
 await wait(2450);await photo('train')
 await wait(3440);await photo('bank')
 await click('[data-lens]');await until(()=>worldStats.wheel.pov);await wait(1400);await photo('ride')
 await size(1160,704);await start(-24.36,4.34,-1.57,'summer',.89,'id',{timeOfDay:'evening',quality:'high'})
 await until(()=>worldStats.action==='crab0');await press('e');await until(()=>worldStats.crabs[0][3])
 await page.mouse.move(485,366)
 for(let i=0;i<5;i++)await page.mouse.wheel(0,-295)
 await wait(1670);await photo('beach')
 await press('f');await until(()=>!worldStats.crabs[0][3])
 await start(25,9.85,Math.PI,'summer',.44,'id',{timeOfDay:'evening',quality:'high'})
 await wait(1230);await photo('bridge')
 await start(0,4.17,Math.PI,'spring',.18,'id',{timeOfDay:'morning',quality:'high'})
 await wait(1130);await photo('home')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
