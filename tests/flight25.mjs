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
 await size(412,840)
 await start(2.61,1.925,0,'fall',-1.27)
 await press('e');await until(()=>worldStats.flight?.y>3.4)
 assert.ok(await page.evaluate(()=>worldStats.markersUp&&worldStats.flight.cat&&worldStats.rotor===0))
 await click('[data-action=pause]');await click('[data-torch]')
 await until(()=>worldStats.airCast&&worldStats.fire.on)
 await click('[data-flame=ice]');await until(()=>worldStats.fire.mode==='ice')
 await page.keyboard.down('e');await until(()=>worldStats.fire.strength>.94)
 await check('air-ice');await page.keyboard.up('e')
 await until(()=>worldStats.fire.casting)
 await wait(550);await check('air-burst')
 for(const b of ['thaw','reset']){
  await page.locator('[data-flame='+b+']').click({timeout:4000})
  await wait(350)
 }
 assert.ok(await page.evaluate(()=>worldStats.fire.on&&worldStats.fire.frozen===0))
 await size(640,400)
 await hold('w',()=>Math.abs(worldStats.x-2.61)>2.6||Math.abs(worldStats.z-1.925)>2.6)
 await press('t');await until(()=>!worldStats.flight);await wait(930)
 await check('air-landed')
 const state=await page.evaluate(()=>[worldStats.parking.sapu,worldStats.fire.on,JSON.parse(localStorage['gnw:world:1']).position.rides.sapu])
 console.log('landing',state)
 assert.equal(state[1],true)
 assert.deepEqual(state[0],state[2])
 assert.ok(Math.hypot(state[0].x-2.54,state[0].z-1.12)>1.2)
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats?.parking?.sapu)
 assert.deepEqual(await page.evaluate(()=>worldStats.parking.sapu),state[0])
 await check('air-reload')
 assert.deepEqual(errors,[])
}catch(e){await check('err-flight').catch(()=>{});throw e}finally{await browser.close()}
