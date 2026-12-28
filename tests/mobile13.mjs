import {page,browser,errors,wait} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:93})}
const until=f=>page.waitForFunction(f)
try{
 const c=await page.context().newCDPSession(page)
 await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3})
 const fingers=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 await page.setViewportSize({width:844,height:390})
 for(const id of ['metro','speedboat']){
  const boat=id==='speedboat'
  await click('[data-act=quick]');await click('[data-side='+id+']')
  if(boat){
   await page.waitForSelector('[data-go]:enabled')
   await click('[data-go]');await until(()=>boatStats.clock>.1)
  }else{
   await until(()=>window.trailStats?.id==='metro')
   await click('[data-start]')
  }
  const stats=()=>page.evaluate(()=>window.trailStats||window.boatStats)
  await fingers('Start',{x:140,y:170,id:1})
  await until(()=>(window.trailStats||boatStats).steer===-1)
  await fingers('Move',{x:611,y:154,id:1})
  await until(()=>(window.trailStats||boatStats).steer===1)
  await fingers('End')
  const b=await page.locator('[data-key=ShiftLeft]').boundingBox()
  await fingers('Start',{x:b.x+b.width/2,y:b.y+b.height/2,id:1})
  await until(()=>(window.trailStats||boatStats).boost>0)
  await fingers('End')
  await until(()=>(window.trailStats||boatStats).boost>0)
  await wait(450);const v=await stats()
  if(boat)assert.equal(v.mode,'race')
  assert(v.auto&&(v.v||v.s)>0)
  console.log(id,v.boost,v.auto,v.v||v.s)
  await snap(id)
  await click(boat?'[data-pause]':'[data-hold]')
  await click(boat?'#regatta [data-exit]':'[data-out]')
 }
 await page.setViewportSize({width:390,height:844})
 await click('[data-act=quick]');await click('[data-side=ketapel]')
 await until(()=>window.trailStats?.id==='ketapel')
 await click('[data-start]');await wait(500)
 for(let i=0;i<8;i++){
  const {x,y}=await page.evaluate(()=>trailStats.fruit)
  const q=page.viewportSize(),portrait=q.width<q.height
  const [w,h,a,b]=portrait?[q.height,q.width,y,q.width-x]:[q.width,q.height,x,y]
  const touch=(u,v)=>portrait?{x:h-v,y:u,id:1}:{x:u,y:v,id:1}
  await fingers('Start',touch(w*.5,h*.56))
  await fingers('Move',touch(w*.5+(w*.5-a)/2.8,h*.56+(h*.59-b)/1.9))
  await fingers('End')
  await page.waitForFunction(n=>trailStats.hits>n,i,{timeout:12000})
  if(!i){await snap('portrait');await page.setViewportSize({width:960,height:540});await wait(630);await snap('ketapel')}
 }
 await until(()=>trailStats.state==='over')
 await snap('panen');console.log('panen',await page.evaluate(()=>trailStats.hits))
 assert.deepEqual(errors,[])
} catch(e){console.log(await page.evaluate(()=>[document.body.innerText.slice(-220),window.boatStats,window.trailStats]));await snap('error');throw e}finally{await browser.close()}
