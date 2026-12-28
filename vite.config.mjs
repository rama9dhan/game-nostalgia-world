import { pencilOffline } from './tools/pencil-sw.mjs'
import { defineConfig } from 'vite'


export default defineConfig({
 plugins:[pencilOffline(),{
  name:'local-arena-audio',
  configureServer:binaryAudio,
  configurePreviewServer:binaryAudio
 }],
 build:{rollupOptions:{output:{
   onlyExplicitManualChunks:true,
   manualChunks(id){
    const p=id.replaceAll('\\','/')
    if(p.includes('/src/pletokan/'))return 'pletokan'
    if(p.endsWith('/three/build/three.core.js'))return 'three-core'
    if(p.endsWith('/three/build/three.module.js'))return 'three-webgl'
    if(p.includes('/node_modules/three/examples/'))return 'three-extras'
    if(p.endsWith('/adventures/speedboat/session.js'))return 'speedboat'
    if(p.endsWith('/adventures/bajaj/session.js'))return 'bajaj'
    if(p.endsWith('/src/pencil/session.js'))return 'mini4wd'
    if(/\/(bedroom|decor)\.js$/.test(p))return 'bedroom'
    if(/\/(trails|circuit)\.js$/.test(p))return 'arcade'
   },
 }}}})

function binaryAudio(server){
 for(const song of ['pletokan-bgm','kampung-0','kampung-1','kampung-2'])server.middlewares.use('/audio/'+song,async (req,res)=>{
  const fs=await import('node:fs')
  res.setHeader('Content-Type','audio/mpeg')
  fs.createReadStream(new URL('./public/audio/'+song+'.mp3',import.meta.url)).pipe(res)
 })
}
