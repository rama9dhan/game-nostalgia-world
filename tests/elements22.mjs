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
await size(390,844)
await start(3.28,2.48,2.46,'spring',-.53)
await until(()=>worldStats.animals?.length===7)
console.log('animals',await page.evaluate(()=>worldStats.animals))
await pause();await click('[data-torch]');await click('[data-flame=ice]');await wait(600);await snap('pose')
for(let k=0;k<4;k++){await click('#action');await wait(310);console.log('frost',await page.evaluate(()=>worldStats.fire))}
await snap('frost')
await click('[data-flame=flame]')
for(let k=0;k<5;k++){await click('#action');await wait(210)}
console.log('fire',await page.evaluate(()=>worldStats.fire))
await snap('full')
const hudCheck=async()=>{const boxes=await page.evaluate(()=>{
 const nodes=document.querySelectorAll('#torch17 button:not([hidden]),#switchEye,#heights button:not([hidden]),#place')
 return Array.from(nodes,n=>{const b=n.getBoundingClientRect();return [n.id||n.getAttribute("data-flame"),b.left,b.top,b.right,b.bottom]}).filter(b=>b[3]>b[1])
})
console.log('bounds',boxes)
for(let i=0;i<boxes.length;i++)for(let j=0;j<i;j++){
 const a=boxes[i],b=boxes[j];assert.ok(a[1]>=b[3]||a[2]>=b[4]||a[3]<=b[1]||a[4]<=b[2],JSON.stringify([a,b]))
}}
await hudCheck()
if(await page.locator('[data-flame=reset]').isVisible()){
 await click('[data-flame=reset]');await wait(340);assert.ok(await page.evaluate(()=>worldStats.fire.on&&!worldStats.fire.count))
}
await size(1024,616);await hudCheck();await snap('wide')
await click('[data-flame=ice]');await click('#action');await wait(480);await snap('cast')
assert.ok(await page.evaluate(()=>{
 const a=worldStats.animals
 return a.length===7&&a.every((o,i)=>o[6]&&a.every((p,j)=>i===j||Math.hypot(o[1]-p[1],o[2]-p[2])>=1.599))
}))
assert.deepEqual(errors,[])
}catch(e){await snap("err-elements22").catch(()=>{});console.log(errors.slice(0,3));throw e}finally{await browser.close()}
