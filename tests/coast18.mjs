import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'18.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,rides,gear,lang="id"){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw:Math.PI,cameraYaw:0,gear,rides},options:{lang,quality:'low',season:'summer',timeOfDay:'evening',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(750);console.log('start',await stats())
}
try{
 await page.setViewportSize({width:780,height:480})
 await start(-24.25,3.96,{board:{x:-24.95,z:4.09,yaw:1.44}},{cat:{x:-23.72,z:4.4,yaw:.65}})
 await page.keyboard.press('b');await until(()=>worldStats.board)
 await page.keyboard.down('a')
 await until(()=>worldStats.x< -25.58)
 await wait(1200)
 const check=await page.evaluate(()=>new Promise(resolve=>{
 const samples=[]
 function frame(){
  const {x,z,shore,water,board}=worldStats
  samples.push({x,z,shore,water,board})
  if(samples.length===15)resolve(samples)
  else requestAnimationFrame(frame)
 }
 frame()
 }))
 await page.keyboard.up('a')
 // Distance to the curved shore is the collision normal. A change in X alone
 // can be a legal glide along a diagonal piece of coast.
 const gap=check.map(p=>p.shore)
 const travel=gap.slice(1).reduce((total,d,i)=>total+Math.abs(d-gap[i]),0)
 const jitter=travel-Math.abs(gap.at(-1)-gap[0])
 console.log('shore range',Math.min(...gap),Math.max(...gap),'oscillation',jitter)
 assert(check.every(s=>s.board&&!s.water&&s.shore>.085))
 assert(Math.max(...gap)-Math.min(...gap)<.11&&jitter<.035)
 await snap('board')
 await page.keyboard.press('b');await until(()=>!worldStats.board)
 console.log('dismounted',await stats())
 await start(-25.9,3.7)
 await page.keyboard.down('a');await until(()=>worldStats.water==='swim');await page.keyboard.up('a')
 assert.equal(await page.isVisible('.gestures'),false)
 await click('[data-action=map]');await click('[data-route=catur]');assert.equal(await page.locator('[data-route=catur]').first().innerText(),'Kembali ke darat dulu')
 await start(-23.7,4.3,undefined,{cat:{x:-25,z:4.6,yaw:1.57}})
 await page.keyboard.down('s');await until(()=>worldStats.tracks.paw>=2);await page.keyboard.up('s')
 const tracks=await page.evaluate(()=>worldStats.tracks);console.log('dry paws',tracks);assert.equal(tracks.catWater,0)
 await until(()=>worldStats.dolphins.air>0&&worldStats.dolphins.foam>0)
 console.log('pod',await page.evaluate(()=>worldStats.dolphins))
 assert.equal(await page.evaluate(()=>worldStats.dolphins.count),4)
assert.deepEqual(errors,[])
}catch(e){console.log(await stats().catch(()=>[]),errors);await snap('error'+process.argv[1].split(/[\\/]/).pop()).catch(()=>{});throw e}finally{await browser.close()}