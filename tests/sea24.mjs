import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:144000})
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


const peek=async tag=>{
 const w=await page.evaluate(()=>{const s=worldStats;return [s.x,s.z,s.height,s.clock,s.period,s.plankton,s.flight?.v,s.flight?.y]})
 console.log(tag,JSON.stringify(w));await snap(tag);return w
}
const change=async name=>{
 for(let i=0;i<5;i++){
   if(await page.evaluate(n=>worldStats.timeMode===n,name))break
   await click('#place');await click('#hint')
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(1)))))
 }
 await until(()=>worldStats.fire?.clock!=null)
 const t=await page.evaluate(()=>worldStats.fire.clock)
 await page.waitForFunction(([t,name])=>worldStats.period===name&&worldStats.fire.clock-t>1.42,[t,name],{timeout:96000})
}
try{
 await size(958,566)
 await start(2.61,1.925,-.17,'fall',1.32)
 await until(()=>worldStats.action==='sapu')
 await press('e');await until(()=>worldStats.flight?.y>4.16)
 await hold('Space',()=>worldStats.flight?.y>7.43);await wait(520)
 await click('[data-action=camera]');await wait(150)
 await click('[data-clean]');await peek('autumn')
 await click('#hud')
 await page.keyboard.down('r');await hold('w',()=>worldStats.x< -30)
 await page.keyboard.up('r');await wait(840)
 await hold('Shift',()=>worldStats.flight?.y<1.28)
 await until(()=>worldStats.flight?.y<.65)
 await change('morning');await click('[data-clean]')
 await peek('morning')
 await click('#hud')
 await page.keyboard.down('d');await until(()=>worldStats.flight?.v>5)
 await click('[data-clean]')
 await peek('skim');await page.keyboard.up('d')
 await click('#hud')
 for(const period of ['noon','evening','night']){
   await change(period);await click('[data-clean]');await peek(period);await click('#hud')
 }
 await press('t');await until(()=>!worldStats.flight)
 assert.ok(await page.evaluate(()=>worldStats.free24&&worldStats.shore>-.23))
 await start(-25.42,4.45,0,'summer',0)
 await hold('a',()=>worldStats.x< -31.66)
 const swim=await peek('swim')
 assert.ok(swim[5]>0)
 assert.deepEqual(errors,[])
}catch(e){await peek('err-sea').catch(()=>{});console.log(errors.slice(0,3));throw e}finally{await browser.close()}

