import {page,browser,errors,wait} from './browser.mjs'
import assert from 'node:assert/strict'
const click=sel=>page.locator(sel).first().evaluate(el=>el.click())
const snap=async name=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+name+'.jpg',quality:93,timeout:90000})}
page.setDefaultTimeout(69000)
const stat=()=>page.evaluate(()=>window.trailStats)
try{
 for(const id of (process.env.MODES||'bmx metro ketapel').split(' ')){
  await click('[data-act=quick]');await click('[data-side="'+id+'"]')
  await page.waitForFunction(id=>window.trailStats?.id===id,id)
  await click('#arc11 [data-start]')
  if(id==='ketapel'){
   const {fruit}=await stat()
   await page.mouse.click(fruit.x,fruit.y)
   await page.waitForFunction(()=>trailStats.score>0)
   await snap(id)
  }else{
   await page.keyboard.down('KeyW')
   await page.waitForFunction(()=>trailStats.s>3)
   await snap(id)
   await page.keyboard.down('KeyD');await page.keyboard.down('Space')
   if(id==='metro')await page.waitForFunction(()=>trailStats.drift>.27)
   else await page.waitForFunction(()=>trailStats.y>.15)
   await snap(id+'action')
   await page.keyboard.up('KeyD');await page.keyboard.up('Space')
   await page.waitForFunction(()=>trailStats.s>26)
   if(process.env.FINISH){
    await page.waitForFunction(()=>trailStats.state==='over',null,{timeout:610000})
    assert(await page.evaluate(id=>Number(localStorage['gnw:time:'+id+':1'])>0,id))
    await snap(id+'end')
   }
   await page.keyboard.up('KeyW')
  }
  console.log(id,await stat())
  if((await stat()).state==='play')await click('#arc11 [data-hold]')
  await click('#arc11 [data-out]')
 }
 assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>[document.body.innerText.slice(-450),window.trailStats]));await snap('failure');throw e}finally{await browser.close()}
