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
 await size(1040,636)
 await start(2.61,1.925,0,'spring',-1.27)
 await until(()=>worldStats.yard?.loaded===2)
 const startAt=await check('yard')
 assert.equal(startAt.a,'sapu')
 await press('e');await until(()=>worldStats.flight?.y>3.6)
 const u=await check('aloft')
 assert.ok(u.f.cat&&u.f.broom&&u.f.seat<.001)
 assert.ok(u.h.every(n=>n!=null&&n<.004))
 await page.keyboard.down('w');await page.keyboard.down('r')
 await until(()=>worldStats.flight?.v>11)
 await check('fast');await page.keyboard.up('w');await page.keyboard.down('d')
 await until(()=>Math.abs(worldStats.flight?.roll)>.14)
 await check('turn');await page.keyboard.up('d');await page.keyboard.up('r')
 await page.keyboard.down('Space')
 await until(()=>worldStats.flight?.y>11)
 await check('climb')
 await size(450,314)
 await until(()=>worldStats.flight?.y>=74.95)
 await page.keyboard.up('Space')
 await size(1040,636)
 const sky=await check('sky')
 assert.ok(sky.far===450&&sky.fog<.005)
 await size(390,844);await check('tall')
 await size(1040,636)
 await click('[data-height=switch]')
 await size(432,303)
 await until(()=>!worldStats.flight);await wait(740);await check('landed')
 await press('t');await until(()=>worldStats.flight?.y>3)
 assert.ok(!await page.evaluate(()=>worldStats.flight?.broom))
 await check('copter');await press('t');await until(()=>!worldStats.flight)
 await size(980,600);await start(-11.89,4.21,Math.PI,'summer',.55)
 const phone=await check('payphone')
 assert.equal(phone.a,'telepon')
 await click('#action');await until(()=>worldStats.yard.called);await check('lifting')
 await until(()=>!worldStats.yard.called)
 assert.deepEqual(errors,[])
}catch(e){console.log(errors.slice(0,2));await check('err-yard').catch(()=>{});throw e}finally{await browser.close()}

