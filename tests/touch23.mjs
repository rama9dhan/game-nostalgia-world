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
await start(2.3,11.91,0,'spring',.81)
const pose=()=>page.evaluate(()=>[worldStats.x,worldStats.z,worldStats.az,worldStats.heading,worldStats.fov])
let a=await pose()
const box=await page.locator('#stick').boundingBox()
const x=box.x+box.width/2,y=box.y+box.height/2
await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,box.y+2)
await page.waitForFunction(([x,z])=>Math.hypot(worldStats.x-x,worldStats.z-z)>.28,[a[0],a[1]],{timeout:9500})
const b=await pose();await page.mouse.up()
const da=Math.atan2(b[0]-a[0],b[1]-a[1])-a[3]
console.log('joystick',a,b,Math.cos(da));assert.ok(Math.cos(da)>.999)
await start(12,31.71,0,'summer',Math.PI)
await wait(1200);const wide=await pose()
await page.mouse.move(319,350);await page.mouse.down();await page.mouse.move(139,345,{steps:6});await page.mouse.up()
await wait(980);const low=await pose()
console.log('fov',wide,low);assert.ok(Math.abs(wide[4]-low[4])<.25)
await pause();await click('[data-torch]');await click('[data-flame=ice]')
await until(()=>worldStats.fire.on)
await click('#watch22')
await until(()=>worldStats.cinema&&!worldStats.fire.on)
await wait(1100);await snap('on')
await click('#film21 button');await until(()=>!worldStats.cinema)
await wait(780);assert.equal(await page.locator('#screen21').count(),0)
assert.deepEqual(errors,[])
}catch(e){await snap("err-touch23").catch(()=>{});console.log(errors.slice(0,3));throw e}finally{await browser.close()}
