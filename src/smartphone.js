import {publishMedia,platforms,download} from './social-share.js'
const memory=[]
function database(){
 return new Promise((ok,fail)=>{
  const r=indexedDB.open('melati-foto',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('album',{autoIncrement:true})
  r.onerror=()=>fail(r.error);r.onsuccess=()=>ok(r.result)
 })
}
async function album(file){
 try{
  const db=await database()
  return await new Promise((ok,fail)=>{
   const tx=db.transaction('album','readwrite'),store=tx.objectStore('album')
   if(file)store.add(file)
   const all=store.getAll()
   tx.oncomplete=()=>{ok([...all.result,...memory].reverse());db.close()}
   tx.onabort=()=>fail(tx.error)
  })
 }catch{if(file)memory.push(file);return [...memory].reverse()}
}
export async function gallery(container){
 const files=await album()
 container.textContent=files.length?'':'Album masih kosong. Coba ambil foto lewat Hape.'
 for(const file of files){
  const btn=document.createElement('button');btn.textContent='Unduh '+file.name;btn.onclick=()=>download(file)
  const media=document.createElement(file.type.startsWith('video')?'video':'img')
  media.controls=true;media.src=URL.createObjectURL(file);media.style.maxWidth='100%'
  media.onload=media.onloadeddata=()=>URL.revokeObjectURL(media.src)
  container.append(media,btn)
 }
}
export function phone(canvas,exit,effect){
 const el=document.createElement('section')
 el.id='phone';el.innerHTML='<article><header><strong>Melati　•　Kamera</strong><button data-close>Tutup</button></header><section></section></article>'
 document.body.append(el)
 const area=el.querySelector('section'),q=s=>area.querySelector(s)
 const caption='Hari ini di Kampung Melati 🌴 #GameNostalgiaWorld'
 let video=false,raf,url,rec,stream,start,files=[],i=0,closed=false
 const reset=()=>{cancelAnimationFrame(raf);if(url)URL.revokeObjectURL(url);url=null}
 function live(){
  reset()
  area.innerHTML='<canvas></canvas><nav><button data-mode class="'+(!video?'active':'')+'">Foto</button><button data-capture aria-label="Ambil gambar">'+(video?'●':'◉')+'</button><button data-mode="video" class="'+(video?'active':'')+'">Video</button></nav><nav><button data-view>Balik kamera</button><small></small><button data-library>Galeri</button></nav>'
  const c=q('canvas'),ctx=c.getContext('2d')
  c.width=Math.min(canvas.width,1280)&~1;c.height=Math.round(c.width*canvas.height/canvas.width)&~1
  const draw=()=>{
   ctx.drawImage(canvas,0,0,c.width,c.height)
   if(rec)q('small').textContent=((performance.now()-start)/1000).toFixed(1)+' s'
   raf=requestAnimationFrame(draw)
  }
  draw()
 }
 function show(){
  reset()
  const file=files[i]
  if(!file){area.innerHTML='<p>Belum ada foto atau video.</p><button data-live>Kamera</button>';return}
  url=URL.createObjectURL(file)
  area.innerHTML=(file.type.startsWith('video')?'<video controls playsinline src="'+url+'"></video>':'<img src="'+url+'">')+
   '<nav><button data-prev>‹</button><small>'+(i+1)+' / '+files.length+'</small><button data-next>›</button><button data-save>Unduh</button><button data-live>Kamera</button></nav>'+
   '<h3>Bagikan ke Sosial Media</h3><div class="shareTo">'+Object.entries(platforms).map(([name,[,color]])=>'<button style="background:'+color+'" data-to="'+name+'">'+name+'</button>').join('')+'</div><p></p>'
 }
 async function add(blob){
  if(!blob||!blob.size)return
  const ext=blob.type.includes('webm')?'webm':blob.type.includes('mp4')?'mp4':'jpg'
  files=await album(new File([blob],'Melati-'+Date.now()+'.'+ext,{type:blob.type}))
  if(!closed){i=0;show()}
 }
 function record(){
  if(rec){if(rec.state!=='inactive')rec.stop();return}
  if(!canvas.captureStream||!window.MediaRecorder){q('small').textContent='Video tidak didukung';return}
  try{
   const type=['video/webm;codecs=vp8','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
   stream=q('canvas').captureStream(24)
   rec=new MediaRecorder(stream,type?{mimeType:type}:{})
   const chunks=[]
   rec.ondataavailable=e=>chunks.push(e.data)
   rec.onstop=()=>{
    const blob=new Blob(chunks,{type:rec.mimeType.split(';')[0]})
    stream.getTracks().forEach(t=>t.stop());rec=null
    add(blob)
   }
   start=performance.now();rec.start()
   q('[data-capture]').textContent='■'
  }catch{stream?.getTracks().forEach(t=>t.stop());rec=null;q('small').textContent='Video tidak tersedia'}
 }
 el.onclick=async e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if('close'in d)return exit()
  if('capture'in d){
   if(video)return record()
   effect?.('shutter');canvas.toBlob(add,'image/jpeg',.96)
   el.animate([{background:'white'},{background:'transparent'}],230)
   return
  }
  if(rec)return
  if('view'in d){window.dispatchEvent(new Event('melati-camera'));return}
  if('mode'in d)video=d.mode==='video'
  if('mode'in d||'live'in d)return live()
  if('library'in d){files=await album();i=0;return show()}
  if('next'in d||'prev'in d){i=(i+files.length+('next'in d?1:-1))%files.length;return show()}
  if('save'in d)return download(files[i])
  if('copy'in d){try{await navigator.clipboard.writeText(caption);b.textContent='Tersalin'}catch{q('p').textContent=caption}}
  if(d.to){
   const res=await publishMedia(d.to,files[i],caption)
   if(res){q('p').textContent=res;return}
   download(files[i])
   q('p').innerHTML='Berkas diunduh. Pilih berkas itu di <a href="'+platforms[d.to][0]+'" target="_blank" rel="noopener">'+d.to+'</a>. <button data-copy>Salin caption</button>'
  }
 }
 live()
 return {close(){closed=true;if(rec&&rec.state!=='inactive')rec.stop();reset();el.remove()}}
}
