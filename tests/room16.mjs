import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const click=s=>page.locator(s).first().evaluate(e=>e.click())
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'16.jpg',quality:94})}
const until=f=>page.waitForFunction(f,null,{timeout:39000})
const stats=()=>page.evaluate(()=>{let w=window.worldStats||{};return [w.x,w.z,w.water,w.vault,w.action,w.az,w.height,w.support,document.querySelector('#action')?.ariaLabel]})
await page.addInitScript(()=>{if(window===top&&sessionStorage.qa16)localStorage.setItem('gnw:world:1',sessionStorage.qa16)})
async function start(x,z,yaw=0,gear,cameraYaw=0){
 await page.evaluate(data=>sessionStorage.qa16=JSON.stringify(data),{version:1,position:{x,z,yaw,cameraYaw,gear},options:{quality:'mid',season:'summer',timeOfDay:'evening',camera:'close',master:.27,weather:'clear',wet:false}})
 await page.reload();await click('[data-act=continue]')
 await page.waitForFunction(()=>window.worldStats,null,{timeout:120000})
 await wait(850);console.log('start',await stats())
}
try{

await start(0,-.75,Math.PI)
await click('#prompt');await until(()=>worldStats.door>.61);await snap('hinge')
await until(()=>window.roomStats?.z<.87);await wait(800);await snap('room')
 // Align the room to its axes for the WASD traversal below.
 await page.mouse.move(360,224);await page.mouse.down();await page.mouse.move(300,224);await page.mouse.up()
async function walk(keys,to){
 for(const k of keys)await page.keyboard.down(k)
 await page.waitForFunction(name=>roomStats.near===name,to,{timeout:13000})
 for(const k of keys)await page.keyboard.up(k)
 await wait(110);console.log(await page.evaluate(()=>roomStats))
}
await walk('as','closet')
await click('[data-use]');await page.waitForSelector('[data-look]');await snap('wardrobe')
await click('[data-look="1"]');await until(()=>roomStats.suit===1);await click('[data-hair="2"]');await click('[data-skin="1"]');await until(()=>roomStats.skin===1&&roomStats.hair===2&&roomStats.posters===5);await click('[data-dismiss]')
await walk('w','sleep')
await click('[data-use]');await until(()=>roomStats.phase==='sleep');await until(()=>roomStats.phase==='walk')
await walk('wd','pc');await click('[data-use]');await page.waitForSelector('[data-app]')
await click('[data-app="Buka Tautan"]');await snap('web')
await click('[data-app="Galeri"]');await snap('pc')
await click('[data-return]');await page.keyboard.down('s');await until(()=>roomStats.z>1.29);await page.keyboard.up('s');await walk('d','exit')
await click('[data-use]');await until(()=>roomStats.phase==='exit');await wait(420);await snap('exit')
await until(()=>!window.roomStats);await until(()=>!worldStats.door);console.log('returned',await stats())
assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>window.roomStats),await stats(),errors);await snap('err'+process.argv[1].split(/[\\/]/).pop());throw e}finally{await browser.close()}
