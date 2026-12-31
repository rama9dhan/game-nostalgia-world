import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { activities } from '../src/registry.js'

// Installed app and pencil race share one cache. Keep cinema media opt-in.
// Legacy game frames keep their original request semantics.
export function pencilOffline() {
  return {
    name: 'pencil-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = [...new Set([
        '/', '/island.webmanifest', '/gnw-192.png', '/gnw-512.png',
        ...readdirSync('public')
          .filter((n) => n.endsWith('.webp') && n!=='layar.webp')
          .map((n) => '/' + n),
        ...readdirSync('public/sprites', { recursive: true })
          .filter((n) => n.endsWith('.webp'))
          .map((n) => '/sprites/' + n.replaceAll('\\', '/')),
        ...['models','models/cats','models/village','assets/racing'].flatMap(dir=>readdirSync('public/'+dir)
          .filter(n=>/\.(glb|webp|jpg)$/.test(n)).map(n=>'/'+dir+'/'+n)),
        '/pencil-kalam.woff',
        '/legacy/assets/fonts/zen-maru-gothic-900.woff2',
        ...activities.map((g) => g.img),
      ])]
      const hash = createHash('sha256')
      for (const f of files.slice(1)) hash.update(readFileSync('public' + f))
      for (const path of Object.keys(bundle).sort()) {
        if (path.startsWith("assets/")) files.push('/' + path)
      }
      hash.update(files.join('|'))
      this.emitFile({
        type: 'asset',
        fileName: 'pencil-worker.js',
        source: `
const cacheName='gnw-pencil-'+${JSON.stringify(hash.digest('hex').slice(0, 16))}
const urls=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(urls.map(path=>new Request(path,{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('gnw-pencil-')&&key!==cacheName)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET')return
 const key=url.pathname==='/index.html'?'/':url.pathname
 if(!urls.includes(key))return
 e.respondWith((async()=>{
   if(key==='/'){
     try{return await fetch(e.request)}catch{}
   }
   return await (await caches.open(cacheName)).match(key)||fetch(e.request)
 })())
})
`,
      })
    },
  }
}
