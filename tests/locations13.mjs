import {page,browser,errors,wait} from './browser.mjs'
import {games} from '../src/registry.js'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:93})}
try{
 await page.addInitScript(()=>window.top===window&&localStorage.setItem('gnw:world:1',JSON.stringify({version:1,position:{x:-7,z:5,yaw:0},options:{quality:'mid',master:.11}})))
 await page.reload();await click('[data-act=continue]');await page.waitForFunction(()=>window.worldStats)
 const all=[...new Set(['layangan','bajaj','mini4wd-shop','bebek','buaya','botol','metro','mini4wd','ketapel',...games.map(g=>g.id)])]
 for(const id of all){
  await click('[data-action=map]')
  await page.locator('#jump').evaluate(e=>e.checked=true)
  const sel=id==='ketapel'?'data-object':'data-route'
  await click('['+sel+'="'+id+'"]')
  await page.waitForFunction(id=>document.querySelector('#prompt').dataset.id===id,id.split('-')[0],{timeout:14000})
  console.log(id,await page.evaluate(()=>[worldStats.x,worldStats.z,worldStats.period,document.querySelector('#place span').innerText,document.querySelector('#prompt').innerText]))
  if(['layangan','bajaj','bebek','buaya','botol','metro','mini4wd','ketapel','karung','air','catur'].includes(id)){
   await wait(920);await snap(id)
  }
  if(id==='metro'||id==='ketapel'){
   await click('#prompt');await page.waitForFunction(id=>window.trailStats?.id===id,id)
   await click('[data-out]');await wait(490)
  }
 }
 await click('[data-action=map]');await page.locator('#jump').evaluate(e=>e.checked=true)
 await click('[data-object=lounge0]');await wait(1200);await click('#prompt')
 await page.waitForFunction(()=>worldStats.seated)
 await wait(880);const angle=await page.evaluate(()=>worldStats.eye)
 await page.mouse.move(530,333);await page.mouse.down();await page.mouse.move(219,398,{steps:6});await page.mouse.up()
 await wait(720);assert.notDeepEqual(await page.evaluate(()=>worldStats.eye),angle)
 await snap('beach');await page.keyboard.press('KeyF')
 console.log('locations verified',all.length,await page.evaluate(()=>soundStats))
 assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>[document.body.innerText.slice(-240),worldStats.x,worldStats.z]));await snap('error');throw e}finally{await browser.close()}

