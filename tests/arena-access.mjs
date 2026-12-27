import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:85000})
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const go=act=>click('#clash [data-go='+act+']')
const location=()=>page.evaluate(()=>[worldStats.x,worldStats.z])
try{
 await click('[data-act=explore]')
 await until(()=>window.worldStats)
 for(const id of ['portal','pletokan']){
  await click('[data-action=map]')
  await page.locator('#jump').evaluate(e=>e.checked=true)
  await click(id==='portal'?'[data-object=portal]':'[data-route=pletokan]')
  await page.waitForFunction(id=>document.querySelector('#prompt').dataset.id===id,id,{timeout:20000})
  await wait(800);await snap('near'+id)
  const orig=await location()
  await click('#prompt')
  if(id==='portal'){await snap('portal14');await click('[data-portal=pletokan]')}
  await until(()=>window.clashStats?.mode==='choose')
  await go('gun1');await go('start');await until(()=>window.clashStats?.time>.15)
  await page.keyboard.press('Escape');await until(()=>clashStats.mode==='pause')
  await go('exit')
  await until(()=>!window.clashStats&&!document.querySelector('#clash'))
  await wait(850);const after=await location()
  console.log(id,orig,after);assert.deepEqual(orig,after)
 }
 assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>document.body.innerText.slice(-330)));await snap('errAccess14');throw e}finally{await browser.close()}
