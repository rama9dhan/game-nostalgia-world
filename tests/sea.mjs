import {page,browser,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const snap=async k=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+k+'.jpg',quality:92})}
try{
 await page.addInitScript(()=>localStorage.setItem('gnw:world:1',JSON.stringify({version:1,position:{x:-32,z:17.74,yaw:-1.57},options:{quality:'low'}})))
 await page.reload()
 await page.click('[data-act=continue]')
 await page.waitForFunction(id=>window.worldStats?.action===id&&!worldStats.preview,'speedboat',{timeout:80000})
  await page.waitForSelector('#action:not([hidden])')
 await page.keyboard.press('KeyE')
 await page.waitForFunction(()=>window.boatStats?.boats===4)
 await page.waitForTimeout(1250)
 for(const [key,wave] of [['evening','1.35'],['night','2.55'],['morning','0.64']]){
  await page.click('[data-sky="'+key+'"]')
  await page.click('[data-wave="'+wave+'"]')
  await page.waitForFunction(([time,k])=>boatStats.time===time&&boatStats.k===+k,[key,wave])
  await snap(key)
 }
 await snap('menu')
 await page.click('[data-go]')
 await page.evaluate(()=>{
  const keys=new Set()
  function hold(k,pressed){
   if(keys.has(k)===pressed)return
   if(pressed)keys.add(k)
   else keys.delete(k)
   window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code:k}))
  }
  function steer(){
   const o=window.boatStats
   if(!o||o.mode!=='race')return
   let d=Math.atan2(o.gate[0]-o.x,o.gate[1]-o.z)-o.a
   d=Math.atan2(Math.sin(d),Math.cos(d))
   hold('KeyW',Math.abs(d)<.46||o.v<11)
   hold('KeyS',Math.abs(d)>.89&&o.v>12)
   hold('KeyA',d>.06);hold('KeyD',d<-.06)
   requestAnimationFrame(steer)
  }
  requestAnimationFrame(steer)
 })
 await page.waitForFunction(()=>boatStats.v>18)
 await snap('full')
 await page.waitForFunction(()=>boatStats.count>18,null,{timeout:125000})
 console.log('Lap 1 OK',await page.evaluate(()=>boatStats))
 await snap('lap2')
 await page.waitForFunction(()=>boatStats.mode==='end',null,{timeout:125000})
 console.log('Lap 2 OK',await page.evaluate(()=>boatStats))
 await snap('finish')
 await page.click('[data-exit]')
 await page.waitForSelector('#hud:not([hidden])')
 assert.deepEqual(errors,[])
 }catch(e){console.log(await page.evaluate(()=>window.boatStats));await snap('error');throw e}finally{await browser.close()}
