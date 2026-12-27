import {page,browser,errors,wait} from './browser.mjs'
import assert from 'node:assert/strict'
const click=selector=>page.locator(selector).first().evaluate(el=>el.click())
const photo=async name=>page.screenshot({path:process.env.CAPTURES+'/'+name+'.jpg',quality:96,timeout:60000})
page.setDefaultTimeout(90000)
await page.setViewportSize({width:1440,height:920})
await page.addInitScript(()=>{
 const p=JSON.parse(sessionStorage.getItem('start'))
 if(p)localStorage.setItem('gnw:world:1',JSON.stringify({version:1,options:{quality:'high',master:0,season:'summer',camera:'close'},position:p}))
})
async function start(x,z,yaw,cameraYaw){
 await page.evaluate(p=>sessionStorage.setItem('start',JSON.stringify(p)),{x,z,yaw,cameraYaw})
 await page.reload()
 await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats?.fauna.length===6)
 await wait(600)
 console.log('start',await page.evaluate(()=>[worldStats.x,worldStats.z,worldStats.clock]))
}
async function lens(delta){
 await page.mouse.move(390,230);await page.mouse.wheel(0,-300)
 if(delta)await page.mouse.wheel(0,-delta)
 await page.keyboard.press('KeyC');await click('[data-cam=clean]')
 await page.waitForFunction(()=>worldStats.eye[1]<2.15)
 await wait(1700)
}
try{
 if(!process.env.ONLY||process.env.ONLY==='ride'){
  await start(0,2.12,1.28,-.045)
  await page.keyboard.press('KeyQ')
  await lens(80)
  await photo('pagi')
  for(let i=0;i<3;i++)await click('#place')
  await page.waitForFunction(()=>worldStats.clock==='16.45')
  await photo('senja')
  await click('#place')
  await page.waitForFunction(()=>worldStats.clock==='19.30')
  await photo('malam')
 }
 if(!process.env.ONLY||process.env.ONLY==='hen'){
  await start(10.1,1.38,0,.34)
  await page.waitForFunction(()=>document.querySelector('#prompt')?.textContent.includes('Gendong ayam'))
  await page.keyboard.press('KeyE')
  await page.waitForFunction(()=>worldStats.held==='hen0')
  await lens(300)
  await photo('ayam')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
