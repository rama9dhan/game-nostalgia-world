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
await size(755,448)
await start(0,4.68,Math.PI,'summer',0,'en')
await click('[data-action=map]');await page.locator('#jump').check();await click('[data-route=bajaj]')
await until(()=>worldStats.action==='bajaj'&&!worldStats.preview)
const pos=()=>page.evaluate(()=>[worldStats.x,worldStats.z,worldStats.yaw])
const before=await pos()
await press('e')
await page.waitForSelector('#pencil [data-do="play:campaign"]',{state:'attached'})
await snap('bajaj-menu')
if(!await page.locator('[data-do=exit]').count())await press('Escape')
await click('[data-do=exit]')
await until(()=>!worldStats.preview&&document.querySelector('#stick')?.getClientRects().length)
assert.deepEqual(await pos(),before)
console.log('Returned to',before)
await press('e');await page.waitForSelector('#pencil [data-do="play:campaign"]',{state:'attached'})
const lost=await page.evaluate(()=>{
 const canvas=document.querySelector('#game')
 window.ext=canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
 if(!ext)return false
 canvas.addEventListener('webglcontextrestored',()=>window.recovered=true,{once:true})
 ext.loseContext();return true
})
if(lost){
 await page.waitForSelector('#pencil [data-do="play:campaign"]',{state:'detached'})
 await wait(580);await page.evaluate(()=>ext.restoreContext())
 await until(()=>window.recovered)
 await wait(1300);assert.deepEqual(await pos(),before)
}
assert.deepEqual(errors,[])
}catch(e){await snap("err-nostalgia-bajaj").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
