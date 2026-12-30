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
await size(1352,784)
const hide=async()=>{await click('[data-action=camera]');await click('[data-clean]');await wait(650)}
const show=async()=>{await page.mouse.click(350,268);await wait(440)}
await start(-25.42,4.45,0,'summer',0,'id',{quality:'low'})
await hold('a',()=>worldStats.x< -30.92)
await press('t');await until(()=>worldStats.diving>4.21)
await press('y');await until(()=>worldStats.pov&&!worldStats.body);await wait(960)
await hold('Shift',()=>worldStats.diving>5.98)
await page.mouse.move(462,451);await page.mouse.down();await page.mouse.move(462,430,{steps:3});await page.mouse.up()
await wait(500);await hide();await log('ocean',true)
await wait(1850);await snap('wide')
await show();await hold('a',()=>worldStats.z>7.44)
await hold('w',()=>worldStats.x< -32.65);await hide();await snap('fruit')
await show();await hold('d',()=>worldStats.z<4.78);await hide();await snap('face')
await show();await hold('d',()=>worldStats.z<1.26);await hide();await snap('boulder')
await show();await page.keyboard.down('w');await wait(3400);await page.keyboard.up('w')
console.log('verify wall',await stats())
assert.ok(await page.evaluate(()=>worldStats.x> -35.25&&worldStats.diving>5.82))
await snap('door')
assert.deepEqual(errors,[])
}catch(e){await snap("err-inlet20").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
