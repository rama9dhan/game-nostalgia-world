import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'18.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:95000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,rides,gear,lang="id"){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw:Math.PI,cameraYaw:0,gear,rides},options:{lang,quality:'low',season:'summer',timeOfDay:'evening',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await until(()=>window.worldStats)
 await wait(750);console.log('start',await stats())
}
try{
 await page.waitForTimeout(950)
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(o=>o.name.endsWith('.glb')).length),0)
 for(const id of ['ketapel','metro']){
  await page.reload()
  await page.evaluate(()=>{
    for(const k of ['getItem','setItem']){
     const base=Storage.prototype[k]
     Storage.prototype[k]=function(key,...args){
      if(key.startsWith('gnw:best:'))throw new DOMException('Test denied','SecurityError')
      return base.call(this,key,...args)
     }
    }
  })
  await click('[data-act=quick]');await click('[data-side='+id+']')
  await until(()=>window.trailStats?.state==='intro')
  assert.match(await page.locator('#arc11 article').innerText(),/Rekor hanya/i)
  await click('#arc11 [data-out]');await until(()=>!document.querySelector('#arc11'))
  console.log('fallback OK',id)
 }
 await start(.11,-.54)
 await page.evaluate(()=>{const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n,...a){if(n==='melati-foto')throw new DOMException('Test denied','SecurityError');return open.call(this,n,...a)}})
 await click('[data-action=phone]');await click('#phone [data-live]')
 await until(()=>worldStats.lensLive);await wait(800);await click('#phone [data-capture]')
 await page.waitForSelector('#phone .tempMedia')
 assert.match(await page.locator('#phone .tempMedia').innerText(),/Foto sementara/)
 console.log('notice OK');await snap('temporary')
assert.deepEqual(errors,[])
}catch(e){console.log(await stats().catch(()=>[]),errors);await snap('error'+process.argv[1].split(/[\\/]/).pop()).catch(()=>{});throw e}finally{await browser.close()}