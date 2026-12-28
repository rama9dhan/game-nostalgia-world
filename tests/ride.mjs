import {page,browser,errors,wait} from './browser.mjs'
import assert from 'node:assert/strict'
const click=sel=>page.locator(sel).first().evaluate(el=>el.click())
const snap=async name=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+name+'.jpg',quality:95,timeout:90000})}
const stat=()=>page.evaluate(()=>worldStats)
const press=k=>page.keyboard.press('Key'+k)
const waitFor=fn=>page.waitForFunction(fn,null,{timeout:52000})
try{
 page.setDefaultTimeout(64000)
 await page.addInitScript(()=>{localStorage.setItem('gnw:world:1',JSON.stringify({version:1,options:{quality:'mid',master:.12,season:'summer',timeOfDay:'night',camera:'close'},position:{x:0,z:2.28,yaw:1.57,cameraYaw:0}}))})
 await page.reload()
 await click('[data-act=continue]')
 await waitFor(()=>window.worldStats?.fauna.length===6)
 await wait(1200)
 await press('Q');await waitFor(()=>worldStats.bike)
 await wait(2100)
 await page.mouse.move(345,275);await page.mouse.wheel(0,-302);await page.mouse.wheel(0,-302)
 await wait(990)
 let w=await stat()
 console.log('mounted',w.x,w.z,w.az,w.clock,w.bike)
 await snap('sepeda')
 await click('#place');await click('#place');await click('#place');await click('#place')
 await waitFor(()=>worldStats.clock==='19.30'&&worldStats.bike.lamp)
 await snap('lampu')
 await click('#place')
 await waitFor(()=>worldStats.clock==='08.00'&&!worldStats.bike.lamp)
 await page.evaluate(()=>{
  window.samples=[]
  function sample(){
   const {x,z,bike}=worldStats
   if(bike)window.samples.push({x,z,...bike})
   requestAnimationFrame(sample)
  }
  sample()
 })
 await press('K');await page.keyboard.down('KeyS');await waitFor(()=>worldStats.z>4);await page.keyboard.up('KeyS');await page.keyboard.down('KeyD')
 await waitFor(()=>worldStats.bike.speed>2.5);await snap('kayuh')
 await page.keyboard.up('KeyD')
 await waitFor(()=>worldStats.bike&&!worldStats.bike.power)
 const coast=(await stat()).bike
 await wait(400)
 await page.keyboard.down('KeyX')
 await waitFor(()=>worldStats.bike.speed===0)
 await page.keyboard.up('KeyX')
 let stopped=(await stat()).bike
 console.log('coast',coast.speed,coast.crank,'stop',stopped.crank)
 assert.equal(stopped.crank,coast.crank)
 assert.equal(stopped.bells,1)
 await page.keyboard.down('KeyA'); await waitFor(()=>Math.abs(worldStats.bike.steer)>.2)
 await snap('belok')
 await waitFor(()=>worldStats.bike.speed>1.7)
 await page.keyboard.up('KeyA');await page.keyboard.down('KeyS')
 await waitFor(()=>Math.abs(worldStats.bike.bank)>.055)
 await page.keyboard.up('KeyS')
 const frames=await page.evaluate(()=>window.samples)
 const err=Math.max(...frames.flatMap(f=>f.error))
 console.log('total',frames.length,'max IK error',err, 'max bank',Math.max(...frames.map(f=>Math.abs(f.bank))))
 console.log('worst',frames.find(f=>f.error.includes(err)))
 for(const f of frames){
  assert(Math.abs(f.driven/f.radius-f.crank)<1e-6)
  assert(Math.abs(f.travel/f.radius-f.roll)<1e-6)
  assert(f.seat<.001&&Math.min(...f.wheels)>=-.0001)
 }
 assert(err<.001)
 await click('#action[data-ride=Turun]');await waitFor(()=>!worldStats.bike)
 await press('B');await waitFor(()=>worldStats.board)
 await press('J');await waitFor(()=>worldStats.jump);await snap('skate')
 await waitFor(()=>!worldStats.jump);await press('B')
 assert(!errors.length)
 console.log('Ride OK')
}finally{await browser.close()}
