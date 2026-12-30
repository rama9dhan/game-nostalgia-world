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
await size(1024,588)
const hide=async()=>{await click('[data-action=camera]');await click('[data-clean]');await wait(550)}
const show=async()=>{await page.mouse.click(438,270);await wait(350)}
await start(22.6,30.38,Math.PI,'summer',-.6)
await press('t');await until(()=>worldStats.flight?.y>6.55);await hide();await wait(700);await snap('canopy')
await show();await page.mouse.wheel(0,-220);await wait(690)
const small=await page.evaluate(()=>worldStats.zoom20)
await page.mouse.wheel(0,310);await wait(740)
assert.ok(await page.evaluate(()=>worldStats.zoom20)>small)
await press('y');await until(()=>worldStats.pov&&!worldStats.body)
const vertical=async(d)=>{
 await page.mouse.move(370,d>0?102:450);await page.mouse.down();await page.mouse.move(370,d>0?580:4,{steps:6});await page.mouse.up()
 await wait(440)
 assert.ok(await page.evaluate(()=>worldStats.up20>0&&Number.isFinite(worldStats.eye[1])))
}
await vertical(1);await vertical(-1)
await start(-25.52,4.36,0,'summer',0)
await hold('a',()=>worldStats.x< -32.65);await press('t');await until(()=>worldStats.diving>4.16)
await hold('d',()=>worldStats.x> -32.1)
await press('y');await until(()=>worldStats.pov&&!worldStats.body)
await page.mouse.move(428,321);await page.mouse.down();await page.mouse.move(428,158,{steps:8});await page.mouse.up()
await wait(850);await hide();await snap('shore');await show()
await vertical(1);await vertical(-1)
await press('y');await vertical(-1);await vertical(1)
assert.ok(await page.evaluate(()=>worldStats.reef?.visibleFish>=0&&worldStats.reef.scale<=1))
await snap('slope')
await press('t');await until(()=>!worldStats.diving)
console.log('FOV, pitch, sea and flight passed')
assert.deepEqual(errors,[])
}catch(e){await snap("err-vision20").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
