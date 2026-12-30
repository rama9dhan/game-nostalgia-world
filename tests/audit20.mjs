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
await size(390,844)
await start(-18.1,4.55,0,'fall',-.5,'id',{camera:'wide'})
await log('post',true)
assert(await page.evaluate(()=>Math.hypot(worldStats.x-worldStats.eye[0],worldStats.height+1-worldStats.eye[1],worldStats.z-worldStats.eye[2])>1.85))
await click('[data-action=camera]');await click('[data-clean]');await until(()=>document.querySelector('#hud.clean'))
await page.mouse.click(230,425);await until(()=>!document.querySelector('#hud.clean'))
await click('#switchEye');await until(()=>worldStats.pov&&!worldStats.body)
await click('#switchEye');await press('t');await until(()=>worldStats.flight?.y>6.6)
await log('air',true)
await click('#place');await click('#hint');assert(await page.locator('#hint').isHidden())
await pause();assert.equal(await page.locator('[data-torch]').count(),0);await cont()

await size(742,410);await start(0,4.75,0,'fall')
await press('t');await until(()=>worldStats.flight?.y>5.92)
await pause();await until(()=>worldStats.preview==='pause')
await log("lostBefore",true)
const ext=await page.evaluate(()=>{
 const c=[...document.querySelectorAll("canvas")].find(c=>c.getContext("webgl2"))
 if(!c)return false;let test=c.getContext("webgl2").getExtension('WEBGL_lose_context')
 if(!test)return false
 window.extension=test
 c.addEventListener("webglcontextlost",()=>window.lost=true)
 c.addEventListener("webglcontextrestored",()=>window.restored=true)
 test.loseContext()
 return true
})
console.log('context test',ext)
if(ext){
 await until(()=>window.lost)
 await wait(900);await page.evaluate(()=>window.extension.restoreContext());await until(()=>window.restored)
 await wait(2400)
 await log('lostAfter',true);await page.keyboard.down('w');await wait(1900);await page.keyboard.up('w')
 await log('movedPaused',true)
 assert(await page.evaluate(()=>worldStats.preview==='pause'&&Math.abs(worldStats.z-4.75)<.01));await cont();await wait(1250);await log('afterRestore',true)
}

assert.deepEqual(errors,[])
}catch(e){await snap("err-audit20").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
