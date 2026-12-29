import {page,browser,errors,wait} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const out=process.env.CAPTURES
async function shot(name){
 if(!out)return
 await mkdir(out,{recursive:true})
 for(const w of [0,400]){
  const frame=await page.evaluate(w=>{
   const view=document.querySelector('#game')
   if(!w)return view.toDataURL('image/jpeg',.96)
   const c=document.createElement('canvas')
   c.width=w;c.height=w*9/16
   c.getContext('2d').drawImage(view,0,0,c.width,c.height)
   return c.toDataURL('image/webp',.87)
  },w)
  await writeFile(out+'/'+name+(w?'.webp':'.jpg'),Buffer.from(frame.split(',')[1],'base64'))
 }
}
try{
 await page.setViewportSize({width:1360,height:765})
 await page.addInitScript(()=>window.top===window&&localStorage.setItem('gnw:world:1',JSON.stringify({version:1,position:{x:-8.88,z:4.75,yaw:-1.53,cameraYaw:1.61},options:{master:.08,quality:'high',season:'summer',camera:'third'}})))
 await page.reload();await click('[data-act=continue]');await page.waitForFunction(()=>window.worldStats)
 await wait(3300);await shot('melati')
 await click('[data-action=pause]');await click('[data-wet]');await click('[data-act=settings]')
 await page.waitForFunction(()=>worldStats.wet)
 await wait(700);await shot('wet')
 await page.selectOption('[data-opt=timeOfDay]','evening');await page.waitForFunction(()=>worldStats.period==='evening')
 await wait(1800);await shot('senja')
 await page.selectOption('[data-opt=timeOfDay]','night');await page.waitForFunction(()=>worldStats.period==='night')
 await wait(2200);await shot('malam')
 await page.selectOption('[data-opt=timeOfDay]','auto')
 await page.keyboard.press('Escape');await wait(370)
 await click('[data-season=winter]');await click('[data-act=continue]');await wait(2100);await shot('salju')
 await click('[data-action=pause]');await click('[data-season=summer]');await click('[data-weather=storm]');await click('[data-act=continue]')
 await page.waitForFunction(()=>soundStats.rain===1)
 await wait(1300);await shot('hujan')
 console.log('Render modes OK',await page.evaluate(()=>[worldStats.period,worldStats.insects,soundStats]))
 assert.deepEqual(errors,[])
}finally{await browser.close()}

