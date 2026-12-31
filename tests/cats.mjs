import {page,browser,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click = id => page.locator(id).evaluate(el=>el.click())
const documentHasHeart=s=>/[\u2665\u2764]/u.test(s)
const state=()=>page.evaluate(()=>worldStats)
const wait=ms=>page.waitForTimeout(ms)
const snap=async key=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+key+'.jpg',quality:96})}
try{
 page.setDefaultTimeout(95000)
 await page.setViewportSize({width:1120,height:700})
 await page.addInitScript(()=>{if(window===top && sessionStorage.catTest)localStorage.setItem('gnw:world:1',sessionStorage.catTest)})
 for (const index of [0,5,1,2,3,4,6]){
   const id=index?'stray-'+(index-1):'cat'
   const [cx,cz]=[[.5,3.12],[-3.82,4.6],[13.7,4.68],[-13.64,4.63],[-12.45,17.51],[14.99,17.47],[-1.07,30.27]][index]
   const gear={cat:{x:cx+3.88,z:cz,yaw:0},[id]:{x:cx,z:cz,yaw:Math.PI,wp:1}}
   await page.evaluate(data=>sessionStorage.catTest=JSON.stringify(data),{version:1,options:{master:0,quality:index===5?'high':'low',timeOfDay:'morning',season:'winter'},position:{x:cx,z:cz-.53,yaw:0,cameraYaw:.05,gear}})
   await page.reload()
   await click('[data-act=continue]')
   await page.waitForFunction(k=>window.worldStats&&document.querySelector('#prompt')?.dataset.id===k,id)
   await click(index?'#prompt':'[data-cat-extra]')
   await wait(140)
   const catState=await state()
   assert(!documentHasHeart(await page.locator('#hud').innerText()))
   assert(Math.hypot(catState.x-catState.cats[index].x,catState.z-catState.cats[index].z)<=.83)
   await click(index?'[data-cat-extra]':'#prompt')
   await page.waitForFunction(i=>worldStats.cats[i].clip==='Carry',index)
   await wait(840)
   let s=await state()
   assert.equal(s.cats.filter(o=>o.held).length,1)
   if(index===5||index===0){
    await click('[data-action=camera]')
    for(let j=0;j<5;j++)await click('[data-cam=in]')
    await click('[data-cam=clean]');await wait(750)
    await snap('depan-'+id)
   }
   const start=s.cats[0]
   await page.keyboard.down('KeyS')
   await page.waitForFunction(()=>worldStats.gait==='Walking')
   await wait(230)
   if(index===5)await snap('jalan')
   await page.keyboard.down('Shift')
   await page.waitForFunction(()=>worldStats.gait==='Running')
   await wait(350)
   if(index===5)await snap('lari')
   s=await state()
   assert.equal(s.cats[index].clip,'Carry')
   assert.ok(s.support.every(v=>v<.215))
   if(index)assert.ok(Math.hypot(start.x-s.cats[0].x,start.z-s.cats[0].z)>.08,'orange follows')
   await page.keyboard.up('KeyS');await page.keyboard.up('Shift')
   if(index===5||index===0)await page.keyboard.press('Escape')
   await wait(290)
   if(index===5)await snap('gendong')
   if(index%2)await click('[data-drop=cat]')
   else await page.keyboard.press('KeyF')
   await wait(1050)
   assert(!(await state()).cats.some(o=>o.held))
   console.log(id,s.cats[index].coat,'pet, carry, walk, run, release OK',s.support.map(v=>v.toFixed(3)))
 }
 assert.deepEqual(errors,[])
} catch(e){
 console.log(await page.evaluate(()=>[document.body.innerText.slice(-270),window.worldStats?.support,window.worldStats?.cats?.filter(o=>o.held)]))
 await snap('problem')
 throw e
} finally{await browser.close()}
