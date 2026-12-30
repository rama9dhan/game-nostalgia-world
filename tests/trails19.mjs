import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,rides,gear,lang="id"){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw:Math.PI,cameraYaw:0,gear,rides},options:{lang,quality:'mid',season:'summer',timeOfDay:'morning',camera:'wide',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(750);console.log('start',await stats())
}
const report=async()=>page.evaluate(()=>{const {x,z,action,tracks,board,bike,parking,fire,water}=worldStats;return {x,z,action,tracks,board,bike:bike?.id,parking,torch:fire.torch,water}})
try{
 await page.setViewportSize({width:872,height:570})
 for(const [id,key] of Object.entries({board:'b',bike:'q',vespa:'v'})){
  const who={x:-22.9,z:4.28,yaw:Math.PI}
  await start(-22.16,4.28,{[id]:who})
  await snap('park-'+id)
  console.log(id,await report())
  assert.equal(await page.locator('[data-brake]').count(),0)
  await page.keyboard.press(key)
  await page.waitForFunction(k=>k==='board'?worldStats.board:worldStats.bike?.id===k,id,{timeout:26000})
  await page.keyboard.down('w')
  await until(()=>worldStats.tracks.tire>=12)
  await page.keyboard.up('w')
  await snap(id);console.log(id,await report())
  const {tracks}=await report()
  assert.equal(tracks.lanes,tracks.tire*(id==='board'?2:1))
 }
 await start(-22.7,4.28,undefined,{cat:{x:-22.95,z:4.46,yaw:Math.PI}})
 await page.keyboard.down('w');await until(()=>worldStats.tracks.sand>=6&&worldStats.tracks.paw>=2);await page.keyboard.up('w')
 await snap('prints');console.log('foot',await report())
 await start(-25.95,20.72)
 await page.keyboard.down('a');await until(()=>worldStats.x< -35.2);await page.keyboard.up('a')
 await page.keyboard.press('b')
 await page.keyboard.down('w');await until(()=>worldStats.z<15.42);await page.keyboard.up('w')
 await snap('swim');const w=await report();console.log('past pier',w);assert.ok(!w.board&&w.water==='swim')
 assert.deepEqual(errors,[])
}catch(e){console.log(await report(),errors);await snap('failed');throw e}finally{await browser.close()}
