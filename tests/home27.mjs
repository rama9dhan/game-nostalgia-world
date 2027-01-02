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
 await size(992,690);await start(0,-.75,Math.PI,'spring',-.15,'id',{timeOfDay:'evening'})
 await snap('door');await click('#prompt');await until(()=>window.roomStats?.z<.9);await wait(780);await snap('room')
 await page.mouse.move(700,320);await page.mouse.down();await page.mouse.move(387,320,{steps:12});await page.mouse.up();await wait(760);await snap('rotate')
 await press('Escape');await until(()=>!window.roomStats);await until(()=>!worldStats.door)
 await size(390,844);await click('[data-action=pause]');await click('[data-act=settings]');await snap('settings')
 await click('[data-layout]');await snap('edit')
 const drag=async (id,x,y)=>{
  const b=await page.locator('[data-handle='+id+']').boundingBox()
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down()
  await page.mouse.move(x,y,{steps:7});await page.mouse.up()
 }
 await drag('stick',125,625);await click('[data-save]');await wait(320)
 await click('article.settings [data-act=close]');await click('.pause [data-act=continue]');await wait(750);await snap('move')
 console.log('stick',await page.evaluate(()=>document.querySelector('#stick').getBoundingClientRect().toJSON()))
 const bounds=await page.locator('#stick').boundingBox()
 assert.ok(Math.abs(bounds.x+bounds.width*.5-125)<2&&Math.abs(bounds.y+bounds.height*.5-625)<2)
 await size(844,390);await size(390,844)
 assert.ok(Math.abs((await page.locator('#stick').boundingBox()).x-bounds.x)<2)
 await click('[data-action=pause]');await click('[data-act=settings]');await click('[data-layout]')
 await click('[data-reset]');await click('[data-save]')
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('gnw:controls:27')).tall),{})
 assert.deepEqual(errors,[])
}catch(e){console.log(await stats(),errors.slice(0,2));await snap('error');throw e}finally{await browser.close()}
