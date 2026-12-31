// Local-only server for the bundled build. No external packages required.
import { createServer } from 'node:http'
import { createReadStream, statSync,readFileSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const dir = fileURLToPath(new URL('./dist/',import.meta.url))
const port = Number(process.env.PORT || 4173)
const types = {
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.json':'application/json',
  '.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg',
  '.glb':'model/gltf-binary','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav',
  '.ico':'image/x-icon','.wasm':'application/wasm','.webmanifest':'application/manifest+json',
}
const server=createServer((req,res)=>{
  try {
    if(!['HEAD','GET'].includes(req.method)) return res.writeHead(405).end()
    let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname)
    if(pathname.endsWith('/')) pathname+='index.html'
    if(/^\/audio\/(pletokan-bgm|kampung-[012])$/.test(pathname))pathname+='.mp3'
    const path=resolve(dir,'.'+pathname)
    if(!path.startsWith(resolve(dir)+sep)) return res.writeHead(403).end()
    if(pathname==='/index.html'){
      const text=readFileSync(path,'utf8').replace('<head>', '<head><meta name="nostalgia-local" content="1">')
      res.writeHead(200,{'Content-Type':types['.html'],'Cache-Control':'no-cache'})
      return res.end(req.method==='HEAD'?undefined:text)
    }
    const file=statSync(path)
    if(!file.isFile()) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[extname(path).toLowerCase()] || 'application/octet-stream',
      'Content-Length':file.size,'Cache-Control':'no-cache'})
    if(req.method==='HEAD') return res.end()
    createReadStream(path).on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(404).end()}
})
server.on('error',err=>{
  console.error(err.code==='EADDRINUSE' ? 'Port '+port+' sedang dipakai. Tutup server lama, lalu coba lagi.' : err.message)
  process.exitCode=1
})
server.listen(port,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+port+'/'
  console.log('Game Nostalgia World  |  '+url+'\nTekan Ctrl+C untuk mengakhiri sesi.')
  if(process.platform==='win32' && process.argv.includes('--open')){
    spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true}).on('error',()=>console.log('Buka '+url))
  }
})
