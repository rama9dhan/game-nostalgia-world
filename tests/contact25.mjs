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
 await size(1050,670)
 await start(-11.89,4.21,Math.PI,'summer',1.32)
 await click('#action')
 const t=await page.evaluate(()=>worldStats.fire.clock)
 await page.waitForFunction(t=>worldStats.fire.clock-t>.84,t)
 assert.ok((await check('receiver')).yard.called)
 await until(()=>!worldStats.yard.called)
 await start(18.34,12.5,Math.PI,'summer',1.52)
 await press('g')
 await until(()=>worldStats.cabDoor>.97)
 await check('open')
 await until(()=>worldStats.bike?.id==='bajaj');await wait(500);await check('driver')
 assert.equal(await page.evaluate(()=>worldStats.cabDoor),0)
 await press('g');await until(()=>worldStats.cabDoor>.95);await check('exit')
 await until(()=>!worldStats.bike&&!worldStats.pickup);await check('closed')
 assert.equal(await page.evaluate(()=>worldStats.cabDoor),0)
 await start(2.51,3.45,0,'fall',.4,'id',{avatar:{gender:1,hairColor:2,suit:2}})
 await page.mouse.move(510,320)
 for(let i=0;i<9;i++)await page.mouse.wheel(0,-300)
 await wait(1310);await check('close')
 const near=await page.evaluate(()=>worldStats.zoom20)
 for(let i=0;i<17;i++)await page.mouse.wheel(0,300)
 await wait(1420);await check('wide')
 assert.ok((await page.evaluate(()=>worldStats.zoom20))>near*2)
 assert.deepEqual(errors,[])
}catch(e){await check('err-contact').catch(()=>{});throw e}finally{await browser.close()}
