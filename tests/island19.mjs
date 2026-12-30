import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'mid',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(850);console.log('start',await stats())
}

try{
 await page.setViewportSize({width:1080,height:652})
 const sites={
  school:[-13.13,15.48,3.14159,'fall',.18,'en'],
  warung:[14.3,3.45,Math.PI,'summer',-.17,'en'],
  trees:[-6.93,4.65,0,'fall',.08],
  spring:[-5.33,4.82,0,'spring',-.32],
  house:[.06,3.31,Math.PI,'spring',-.19],
  coast:[-24.35,3.51,0,'fall',-.28],
  toys:[14,14.12,0,'summer',.25,'en'],
  bay:[-25.9,17.78,0,'summer',1.55,'en'],
  face:[-24.96,3.8,0,'spring',.3],
  east:[33.92,2.78,0,'fall',.23]
 }
 for(const key of process.argv.length>2?process.argv.slice(2):Object.keys(sites)){
  const args=sites[key]
  await start(...args)
  const w=await page.evaluate(()=>{const {signs,season,gulls,draws,triangles}=worldStats;return {signs,season,gulls,draws,triangles}})
  console.log(key,w)
  assert.equal(w.signs.lang,args[5]||'id');assert.equal(w.season,args[3])
  if(key==='face'){
    await click('[data-action=phone]');await click('#phone [data-live]');await click('[data-view]')
    await until(()=>worldStats.selfie);await wait(1050)
  }
  await snap(key)
 }
 assert.deepEqual(errors,[])
} catch(e){console.log(errors);await snap('issue');throw e}finally{await browser.close()}
