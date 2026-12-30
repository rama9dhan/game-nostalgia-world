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
await size(1164,648)
const hide=async()=>{await click('[data-action=camera]');await click('[data-clean]');await wait(550)}
const show=async()=>{await page.mouse.click(350,268);await wait(400)}
await start(0,4.62,Math.PI,'fall',.44,'id',{quality:'mid'})
await hide();await snap('maples');await show()
await press('b');await until(()=>worldStats.board);await wait(530)
await snap('board');await page.keyboard.down('s');await wait(1090);await snap('skate');await page.keyboard.up('s')
console.log('feet',await page.evaluate(()=>worldStats.skate))
await press('y');await until(()=>worldStats.pov&&!worldStats.body);await snap('board-eye');await press('y')
await press('b');await until(()=>!worldStats.board)
await click('[data-action=map]');await page.locator('#jump').check();await click('[data-route=metro]')
await until(()=>worldStats.action==='metro');await wait(1300);await snap('metro')
const metro=await page.evaluate(()=>[worldStats.x,worldStats.z])
assert.ok(metro[0]>20&&metro[1]>11);console.log('Metro',metro)
await press('e');await wait(2100);await snap('metro-menu');await press('Escape')
await start(-5.72,30.55,-1.52,'summer',1.84,'id',{quality:'mid'})
for(let i=0;i<3;i++)await click('#place')
await hide();await wait(3800);await snap('palms')
await show();await press('t');await until(()=>worldStats.flight?.y>6.6)
await hide();await snap('sunset')
await start(30.8,30.33,Math.PI,'summer',-.22,'id',{quality:'mid'})
await press('t');await until(()=>worldStats.flight?.y>6.53)
await hide();await wait(3000);await snap('carnival')
await show();await hold('Space',()=>worldStats.flight.y>10.56)
await page.mouse.move(680,240);await page.mouse.down();await page.mouse.move(680,620,{steps:4});await page.mouse.up()
await wait(780);await snap('lookdown')
assert.ok(await page.evaluate(()=>Math.abs(worldStats.tilt20)<1.56||worldStats.eye[1]>worldStats.ground+1.26))
await start(-25.64,4.35,0,'summer',0,'id',{quality:'mid'})
await hold('a',()=>worldStats.x< -30.56);await press('t');await until(()=>worldStats.diving>4.3)
await press('y');await hold('Shift',()=>worldStats.diving>5.62)
await hide();await snap('reef-village')
await show();await press('y')
await page.mouse.move(180,347);await page.mouse.down();await page.mouse.move(810,94,{steps:7});await page.mouse.up()
await wait(710);await hide();await snap('shorelight')
assert.deepEqual(errors,[])
}catch(e){await snap("err-landscape20").catch(()=>{});console.log(errors);throw e}finally{await browser.close()}
