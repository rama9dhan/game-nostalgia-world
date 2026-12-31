import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',headless:true})
try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 let media=[]
 b.contexts()[0].on('request',r=>{if(r.url().includes('layar.webp')||r.url().includes('rama9dhan.'))media.push(r.url())})
 await p.goto(process.env.URL||'http://127.0.0.1:4173/')
 await p.waitForSelector('[data-act]')
 const result=await p.evaluate(async()=>{
   const m=await (await fetch(document.querySelector('link[rel="manifest"]').href)).json()
   const icons=await Promise.all(m.icons.map(async i=>{const a=new Image();a.src=i.src;await a.decode();return a.naturalWidth}))
   window.dispatchEvent(new Event('appinstalled'))
   await Promise.race([navigator.serviceWorker.ready,new Promise((_,fail)=>setTimeout(()=>fail(Error('Cache installation timeout')),18000))])
   const keys=await caches.keys()
   const urls=await (await caches.open(keys.find(k=>k.startsWith('gnw-pencil')))).keys()
   return {name:m.name,short:m.short_name,icons,assets:urls.length,poster:urls.some(r=>r.url.includes('layar.webp'))}
 })
 assert.equal(result.name,'Game Nostalgia World')
 assert.equal(result.name,result.short)
 assert.deepEqual(result.icons,[192,512])
 assert.deepEqual(media,[])
 assert.ok(result.assets>70&&!result.poster)
 console.log(result)
 await p.context().setOffline(true)
 await p.reload()
 await p.waitForSelector('[data-act]',{timeout:8000})
 assert.equal(await p.title(),'Game Nostalgia World')
 assert.deepEqual(media,[])
 console.log('PWA reload offline and cinema idle OK')
}finally{await b.close()}
