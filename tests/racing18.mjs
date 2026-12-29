import assert from 'node:assert/strict'
import {page,browser,wait,errors} from './browser.mjs'

const click=s=>page.locator(s).first().evaluate(el=>el.click())
const snap=async id=>{
 if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+id+'18.jpg',quality:93})
}
try {
 await page.setViewportSize({width:908,height:542})
 await click('[data-act=quick]')
 for(const id of ['mini4wd','bajaj']){
  await click('[data-game='+id+']')
  await page.waitForSelector('#pencil [data-do="play:campaign"]',{timeout:45000})
  await click('#pencil [data-do="play:campaign"]')
  await page.waitForFunction(()=>window.pencilStats?.().state==='running')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>pencilStats().cars[0].s>2,null,{timeout:90000})
  console.log(id,'started',await page.evaluate(()=>pencilStats().cars[0].s))
  await snap(id)
  await page.keyboard.up('w')
  await page.keyboard.press('Escape')
  await page.waitForSelector('[data-do=exit]')
  await click('[data-do=exit]')
  await page.waitForFunction(()=>!document.querySelector('#pencil')&&!window.pencilStats)
  await wait(240)
 }
 assert.deepEqual(errors,[])
} catch(e){
 console.log(await page.locator('body').innerText().then(s=>s.slice(-465)),errors);await snap('errrace');throw e
} finally{await browser.close()}
