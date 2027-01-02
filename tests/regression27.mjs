import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:70000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'low',season,lang,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false,...extra}})
 await page.reload();await page.evaluate(()=>sessionStorage.removeItem('qa16'));await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:140000});assert.ok(await page.evaluate(()=>!!window.worldStats))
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
 await size(834,512)
 await start(0,4.76,Math.PI/2,'spring',0)
 await hold('d',()=>worldStats.x>4.5)
 await wait(1050)
 const tracks=await page.evaluate(()=>worldStats.tracks)
 console.log('tracks',tracks.soil)
 assert.ok(tracks.soil>0)
 const before=await page.evaluate(()=>worldStats.zoom20)
 await page.mouse.move(390,310);await page.mouse.down();await page.mouse.move(670,310,{steps:10});await page.mouse.up();await wait(890)
 assert.ok(Math.abs(before-await page.evaluate(()=>worldStats.zoom20))<.04)
 await snap('soil')
 await click('[data-action=map]');await page.locator('#jump').check()
 await click('[data-route=kelereng]')
 await until(()=>worldStats.action==='kelereng'&&!worldStats.preview)
 await wait(760);await snap('field')
 await hold('d',()=>worldStats.x>.64)
 await wait(2400)
 const cats=await page.evaluate(()=>worldStats.cats.map(c=>[c.id,Math.hypot(c.x-worldStats.x,c.z-worldStats.z),c.free]))
 console.log('cats',cats)
 assert.equal(cats.length,7)
 assert.ok(cats.some(c=>c[0]==='cat'&&c[1]<2.4&&c[2]))
 await start(-24.36,4.34,-1.57,'summer',-.36)
 await until(()=>worldStats.action==='crab0');await press('e');await until(()=>worldStats.crabs[0][3])
 await wait(970);await snap('lift')
 await press('f');await until(()=>!worldStats.crabs[0][3]&&!worldStats.crabs[0][4])
 const at=await page.evaluate(()=>worldStats.crabs[0])
 await page.keyboard.down('s');await wait(540);await page.keyboard.up('s')
 await page.waitForFunction(a=>Math.hypot(worldStats.crabs[0][1]-a[1],worldStats.crabs[0][2]-a[2])>.035,at,{timeout:30000})
 await snap('release')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
