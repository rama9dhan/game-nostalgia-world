import {page,browser,errors,wait} from './browser.mjs'
import assert from 'node:assert/strict'
const click=sel=>page.locator(sel).first().evaluate(el=>el.click())
const snap=async name=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+name+'.jpg',quality:95,timeout:60000})}
const until=fn=>page.waitForFunction(fn,null,{timeout:34000})
async function run(name,x,z,yaw,key,finish,at){
 await page.evaluate(p=>sessionStorage.setItem('loc',JSON.stringify(p)),{x,z,yaw,cameraYaw:0})
 await page.addInitScript(()=>{localStorage.setItem('gnw:world:1',JSON.stringify({version:1,options:{quality:'mid',camera:'close',master:0},position:JSON.parse(sessionStorage.getItem('loc'))}))})
 await page.reload()
 await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(1850)
 await click('[data-emote=bike]')
 await until(()=>worldStats.bike)
 await click('[data-emote=cycleBell]')
 await until(()=>worldStats.bike.bells===1)
 await page.evaluate(()=>{
  window.framesTest=[]
  function tick(){
   const {x,z,bike,ground,period}=worldStats
   framesTest.push({x,z,ground,period,...bike})
   requestAnimationFrame(tick)
  }
  tick()
 })
 await page.keyboard.down(key)
 await until(at);await snap(name)
 await until(finish)
 await page.keyboard.up(key)
 const brake=page.locator('[data-emote=brake]')
 const pos=await brake.boundingBox()
 await page.mouse.move(pos.x+10,pos.y+10)
 await page.mouse.down()
 await until(()=>worldStats.bike.brake&&worldStats.bike.speed===0)
 await page.mouse.up()
 await until(()=>!worldStats.bike.brake)
 const a=await page.evaluate(()=>framesTest)
 const peak=Math.max(...a.map(f=>f.ground)),gap=Math.min(...a.flatMap(f=>f.wheels)),err=Math.max(...a.flatMap(f=>f.error))
 console.log(name,'peak',peak,'tyre clearance',gap,'IK',err,'frames',a.length,'last',a.at(-1).x,a.at(-1).z)
 assert(peak>(name==='jembatan'?.53:.15))
 assert(err<.001&&gap>=0)
 assert(a.some(f=>Math.abs(f.pitch)>.05))
 await page.keyboard.press('KeyQ')
 await until(()=>!worldStats.bike)
}
try{
 await run('jembatan',35,4.1,0,'KeyS',()=>worldStats.z>9.5,()=>worldStats.z>6.55)
 await run('dermaga',-20.7,17.75,-Math.PI/2,'KeyA',()=>worldStats.x< -29.4,()=>worldStats.x< -26.8)
 assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>[worldStats.x,worldStats.z,worldStats.bike]));await snap('stuck');throw e}finally{await browser.close()}
