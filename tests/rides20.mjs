import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:75000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'low',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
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
await size(984,577)
await start(0,4.65,Math.PI,'summer',0)
for(const id of (process.argv.length>2?process.argv.slice(2):['coaster','balloons','cups','wheel'])){
 await click('[data-action=map]');await page.locator('#jump').check();await click('[data-object='+id+']')
 await wait(1500);await log('gate-'+id,true)
 assert.equal(await page.evaluate(()=>worldStats.action),id)
 await click('#action');await until(()=>worldStats.wheel);await wait(1260);await snap(id)
 const sample=()=>page.evaluate(()=>{let {wheel,handContact,body}=worldStats;return {wheel,handContact,body}})
 console.log('ride',await sample())
 await click('[data-lens]');await until(()=>worldStats.wheel.pov);await wait(1000);assert.equal((await sample()).body,false);await snap('eye-'+id)
 await click('[data-ridephone]');await click('#phone [data-live]');await until(()=>worldStats.lensLive)
 await click('[data-view]');await until(()=>worldStats.selfie);await wait(750);await snap('self-'+id)
 await press('Escape');await wait(420);if(await page.locator('#phone').count())await press('Escape')
 await until(()=>!worldStats.preview)
 await click('[data-rest]');await until(()=>worldStats.preview==='pause');await cont();await click('[data-land]');await until(()=>!worldStats.wheel)
 console.log('back',id,await stats())
}
assert.deepEqual(errors,[])
}catch(e){await snap("err-rides20").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
