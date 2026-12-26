import {page,browser,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click = id=>page.locator(id).evaluate(el=>el.click())
const stat=()=>page.evaluate(()=>worldStats)
const wait=ms=>page.waitForTimeout(ms)
const snap=async key=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+key+'.jpg',quality:95})}
async function measure(place){
  await wait(1850)
  const fps=await page.evaluate(async()=>{
    const begin=await new Promise(requestAnimationFrame)
    let end=begin,n=0
    while(end-begin<3000){end=await new Promise(requestAnimationFrame);n++}
    return 1000*n/(end-begin)
  })
  const {quality,draws,scale,triangles}=await stat()
  console.log(place,{quality,draws,scale,triangles,fps:fps.toFixed(1)})
}
async function change(season,timeOfDay,quality){
  await click('[data-action=pause]');await click('[data-season="'+season+'"]')
  await click('[data-act=settings]')
  for(const [k,v] of Object.entries({timeOfDay,quality}))await page.selectOption('[data-opt='+k+']',v)
  await click('[data-act=close]');await click('[data-act=continue]')
  await page.waitForFunction(s=>worldStats.season===s,season)
}
async function jump(id){
 await click('[data-action=map]')
 await page.locator('#jump').evaluate(e=>e.checked=true)
 await click('[data-route="'+id+'"]')
 await page.waitForFunction(k=>document.querySelector('#prompt').dataset.id===k,id)
 await wait(650)
}
try{
 page.setDefaultTimeout(45000)
 await page.setViewportSize({width:1280,height:720})
 await page.addInitScript(()=>{if(window===top && !sessionStorage.ice){
  localStorage.setItem('gnw:world:1',JSON.stringify({version:1,options:{master:0,quality:'mid',season:'winter',timeOfDay:'morning'},position:{x:.52,z:2.25,yaw:.1,cameraYaw:.28,gear:{cat:{x:1.32,z:2.45,yaw:.3}}}}))
  sessionStorage.ice='1'
 }})
 await page.reload();await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats)
 await wait(900)
 const w=await stat()
 console.log({count:w.companions,snow:w.flakes,season:w.season,markers:w.markers,people:w.residents})
 assert.deepEqual([w.companions,w.season,w.markers,w.residents],[7,'winter',28,0])
 assert.equal(w.cats.filter(c=>c.coat==='cat-silver').length,1)
 assert(w.flakes.length===2 && w.flakes.every(v=>v>0))
 await snap('rumah')
 await measure('Rumahku')
 await click('[data-cat-extra]')
 await wait(230)
 assert((await stat()).cats[0].heart)
 await snap('pet')
 await page.keyboard.press('KeyE')
 await page.waitForFunction(()=>worldStats.cats[0].clip==='Carry')
 await click('[data-action=camera]')
 for(let j=0;j<5;j++)await click('[data-cam=in]')
 await click('[data-cam=clean]');await wait(1080)
 await snap('carry')
 await page.keyboard.press('Escape')
 await page.keyboard.press('KeyF')
 await wait(1080)
 assert(!(await stat()).cats[0].held)
 await snap('drop')
 await page.keyboard.down('KeyD')
 await page.waitForFunction(()=>worldStats.cats[0].clip==='Walking')
 await page.keyboard.up('KeyD')
 console.log('Pet / carry / drop / walk OK')
 await jump('layangan');await snap('sawah')
 await change('summer','evening','low')
 assert.deepEqual((await stat()).flakes,[0,0])
 await change('winter','night','low')
 await jump('kaleng')
 await page.waitForFunction(()=>worldStats.night>.95)
 await measure('Pasar Malam')
 await snap('pasar')
 await page.setViewportSize({width:390,height:844})
 await wait(500);await snap('ponsel')
 await page.reload();await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats?.season==='winter')
 assert.equal((await stat()).markers,28)
 console.log('Seasons and reload OK')
 assert.deepEqual(errors,[])
} catch(e){
 console.log(await page.evaluate(()=>[document.body.innerText.slice(-320),window.worldStats?.cats?.slice(0,2)]))
 await snap('error')
 throw e
}finally{await browser.close()}
