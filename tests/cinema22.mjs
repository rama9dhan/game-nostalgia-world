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
const media=[]
page.on('request',r=>{if(/layar\.webp|rama9dhan\.vercel\.app\/$/.test(r.url()))media.push(r.url())})
await size(390,844)
await snap('menu')
assert.equal(await page.title(),'Game Nostalgia World')
await start(12,31.71,0,'summer',Math.PI)
await page.waitForSelector('#watch22',{timeout:5800})
await wait(1650);await snap('idle')
assert.deepEqual(media,[])
await page.locator('#watch22').click({timeout:5000})
await page.waitForSelector('#screen21',{timeout:18000})
await wait(1650);await snap('play')
assert.ok(media.some(s=>s.includes('rama9dhan')))
assert.ok(!media.some(s=>s.includes('layar.webp')))
await size(1050,570);await wait(660);await snap('wide')
await click('#film21 button:nth-child(2)');await wait(1270);await snap('preview')
 await page.keyboard.press('Escape');await wait(1100)
 assert.ok(await page.evaluate(()=>!document.querySelector('.pause')&&!document.getElementById('hud').hidden))
assert.equal(await page.locator('iframe#screen21').count(),0)
console.log('requests',media)
await size(390,844)
await pause();await click('[data-torch]');await click('[data-flame=ice]')
await wait(920);await log('hud',true)
assert.deepEqual(errors,[])
}catch(e){await snap("err-cinema22").catch(()=>{});console.log(errors.slice(0,3));throw e}finally{await browser.close()}
