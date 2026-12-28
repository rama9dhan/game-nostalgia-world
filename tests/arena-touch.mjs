import {page,browser,wait,errors} from './browser.mjs'
import assert from 'node:assert/strict'
const snap=async n=>{if(process.env.CAPTURES)await page.screenshot({path:process.env.CAPTURES+'/'+n+'.jpg',quality:92})}
const until=f=>page.waitForFunction(f,null,{timeout:30000})
const click=s=>page.locator(s).first().evaluate(e=>e.click())

try{
 const c=await page.context().newCDPSession(page)
 await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:4})
 const fingers=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 const at=async(s,id=1)=>{
  const b=await page.locator('#clash '+s).boundingBox()
  return {x:b.x+b.width/2,y:b.y+b.height/2,id}
 }
 const tap=async s=>{await fingers('Start',await at(s));await fingers('End')}
 const go=act=>tap('[data-go='+act+']')
 await page.setViewportSize({width:844,height:390})
 await click('[data-act=quick]');await click('[data-side=pletokan]')
 await until(()=>window.clashStats?.mode==='choose')
 await go('gun1');await snap('pickTouch')
 await page.setViewportSize({width:390,height:844});await wait(330);await snap('pickTall')
 await go('start');await until(()=>clashStats.time>.5)
 await snap('touchTall')
 await page.setViewportSize({width:844,height:390});await wait(430)
 await snap('touchWide')
 const stick=await at('.pc-stick'),aim={x:620,y:178,id:2},rise=await at('[data-hold=up]',3)
 await page.evaluate(()=>{window.peak=0;requestAnimationFrame(function jump(){if(!window.clashStats)return;peak=Math.max(peak,clashStats.p[1]);requestAnimationFrame(jump)})})
 await fingers('Start',stick,aim,rise)
 await fingers('Move',{...stick,y:stick.y-36},{...aim,x:aim.x+80,y:aim.y+12},rise)
 await until(()=>clashStats.speed>1&&clashStats.angle[0]>.1)
 await fingers('End')
 await tap('[data-hold=fire]');await until(()=>clashStats.ammo<18)
 for(let i=0;i<3;i++)await tap('[data-skill="'+i+'"]')
 await until(()=>clashStats.cd.every(v=>v>0))
 await snap('touchSkills')
 const s=await page.evaluate(()=>clashStats)
 console.log(s.p,s.cd,s.angle,s.ammo);assert(await page.evaluate(()=>peak>1.65&&peak<4.1));assert(s.p[2]<13)
 await tap('[data-hold=down]');await tap('[data-hold=reload]')
 await go('pause');await go('exit');await until(()=>!window.clashStats)
 assert.deepEqual(errors,[])
}catch(e){console.log(await page.evaluate(()=>window.clashStats));await snap('errTouch14');throw e}finally{await browser.close()}
