import {page,browser,errors,wait} from './browser.mjs'
import assert from 'node:assert/strict'
const click=sel=>page.locator(sel).first().evaluate(el=>el.click())
const snap=async name=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+name+'.jpg',quality:94,timeout:90000})}
async function jump(id){
 await click('[data-action=map]');await page.locator('#jump').evaluate(e=>e.checked=true)
 await click('[data-object="'+id+'"]')
 await page.waitForFunction(id=>worldStats&&document.querySelector('#prompt').dataset.id===id,id)
 await wait(820)
}
const stat=()=>page.evaluate(()=>worldStats)
const key=k=>page.keyboard.press('Key'+k)
const until=f=>page.waitForFunction(f,null,{timeout:48000})
const loaded=[]
page.on('request',r=>{if(r.url().endsWith('.glb'))loaded.push(r.url().split('/').pop())})
async function start(x,z,yaw=0,cameraYaw=0,camera='close'){
 await page.evaluate(p=>sessionStorage.setItem('pose',JSON.stringify(p)),{x,z,yaw,cameraYaw,camera})
 await page.addInitScript(()=>{
   const position=JSON.parse(sessionStorage.getItem('pose'))
   const {camera,...pose}=position
   localStorage.setItem('gnw:world:1',JSON.stringify({version:1,options:{quality:'mid',master:0,season:'summer',timeOfDay:'night',camera},position:pose}))
 })
 await page.reload()
 await click('[data-act=continue]')
 await until(()=>window.worldStats?.fauna.length===6)
 await wait(2100)
}
async function zoom(){
 await page.mouse.move(322,262)
 for(let j=0;j<3;j++)await page.mouse.wheel(0,-300)
 await wait(820)
}
async function go(id,when,clock){
 await click('[data-action=map]')
 await page.locator('#jump').evaluate(e=>e.checked=true)
 await click('[data-route="'+id+'"]')
 await page.waitForFunction(([id,when,clock])=>worldStats.period===when&&worldStats.clock===clock&&document.querySelector('#prompt').dataset.id===id,[id,when,clock],{timeout:32000})
 const w=await stat()
 console.log(id,w.period,w.clock,w.night,w.pointLights)
 assert.equal(w.timeMode,'auto')
 if(when==='night')assert(w.pointLights>0&&w.night>.96)
 await snap(id)
}
try{
 page.setDefaultTimeout(59000)
 if(!process.env.PART||process.env.PART==='hen'){
  await start(10.1,1.38,0,0)
  await zoom()
  const w=await stat()
  console.log('home',w.x,w.z,w.timeMode,w.clock,w.fauna,w.clips)
  assert.deepEqual([w.residents,w.companions,w.insects,w.markers,w.timeMode,w.clock],[0,7,28,30,'auto','08.00'])
  assert.deepEqual(w.fauna.map(f=>f[0]),['hen0','hen1','hen2','bird3','bird4','bird5'])
  await snap('ayam')
  console.log(await page.locator('#prompt').textContent())
  await until(()=>document.querySelector('#prompt').textContent.includes('Gendong ayam'))
  await key('E')
  await until(()=>worldStats.held==='hen0'&&worldStats.clips[0]==='Carry')
  await wait(1320)
  await snap('gendong')
  await page.keyboard.down('KeyA')
  await until(()=>worldStats.gait==='Walking'||worldStats.gait==='Running')
  await wait(320);await snap('gendong-jalan')
  await page.keyboard.up('KeyA')
  await key('F')
  await until(()=>!worldStats.held)
  await snap('lepas')
 }
 if(!process.env.PART||process.env.PART==='time'){
  await start(-7,2,0,0,'third')
  const w=await stat()
  assert.equal(w.clock,'08.00')
  await page.evaluate(()=>{
   window.clockLog=[]
   function watch(){const {clock,night,z,period,clips}=worldStats
    window.clockLog.push([clock,night,z,period,clips[0]])
    requestAnimationFrame(watch)}
   watch()
  })
  await page.keyboard.down('KeyS')
  await until(()=>worldStats.z>=11)
  await page.keyboard.up('KeyS')
  await until(()=>worldStats.clock==='16.45')
  await page.keyboard.down('KeyS')
  await until(()=>worldStats.z>=24.3)
  await page.keyboard.up('KeyS')
  await until(()=>worldStats.clock==='19.30')
  const log=await page.evaluate(()=>window.clockLog)
  const periods=[...new Set(log.map(a=>a[3]))]
  const steps=new Set(log.map(a=>a[0])).size
  console.log('walking',periods,steps,[...new Set(log.map(a=>a[4]))])
  assert.deepEqual(periods,['morning','noon','evening','night'])
  assert(steps>20)
  for(let j=1;j<log.length;j++)assert(log[j][1]>=log[j-1][1]-.00001)
  for(const mode of ['morning','noon','evening','night','auto']){
   await click('#place')
   await page.waitForFunction(v=>worldStats.timeMode===v,mode)
   if(mode==='morning')await until(()=>worldStats.clock==='08.00')
   if(mode==='noon')await until(()=>worldStats.clock==='12.30')
  }
  for(const id of ['gimbot','congklak','catur'])await go(id,'morning','08.00')
  for(const id of ['kelereng','sos','beyblade','layangan'])await go(id,'evening','16.45')
  for(const id of ['kaleng','hockey'])await go(id,'night','19.30')
  await jump('portal')
  await key('E')
  await page.waitForSelector('[data-portal=drift]')
  assert.equal(await page.locator('[data-portal=bike]').count(),0)
  assert.equal(await page.locator('[data-portal]').count(),6)
  await snap('pintu')
 }
 assert(!loaded.some(n=>/^(Beach|Casual2?|Farmer|Formal|Worker)\.glb$/i.test(n)))
 assert(!errors.length)
 console.log('OK',loaded.length,'GLB requests, no errors')
}catch(e){console.log(await stat().then(w=>[w.x,w.z,w.clock,w.period,w.held,w.gait]).catch(()=>null));await snap('issue');throw e}finally{await browser.close()}
