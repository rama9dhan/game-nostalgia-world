import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:43000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,season="spring",cameraYaw=0,lang="id",extra={}){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw},options:{quality:'low',season,lang,...extra,timeOfDay:'noon',camera:'close',master:0,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats||document.querySelector('[data-act=retry]'),null,{timeout:35000});assert.ok(await page.evaluate(()=>!!window.worldStats))
 await wait(850);console.log('start',await stats())
}

try{
 await start(-4,4.84,Math.PI/2,'fall')
 await until(()=>worldStats.cats.length===7)
 await page.keyboard.down('Shift');await page.keyboard.down('d')
 await until(()=>worldStats.cats[0].clip==='Running')
 await snap('run')
 await until(()=>worldStats.x>2)
 await page.keyboard.up('d');await page.keyboard.up('Shift')
 await until(()=>worldStats.cats[0].clip==='Idle')
 const {cats,x,z}=await page.evaluate(()=>{const {cats,x,z}=worldStats;return {cats,x,z}})
 assert.ok(cats.every(c=>Number.isFinite(c.x+c.z)))
 assert.ok(Math.hypot(cats[0].x-x,cats[0].z-z)<2.5)
 assert.ok(cats.some(c=>c.coat==='cat-silver'))
 console.log(cats)
 await snap('rest')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
