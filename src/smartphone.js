import {tr} from './island-language.js'
import { albumDB } from "../save-compat.js"
function confirmErase(parent){
 return new Promise(resolve=>{
  const wrap=document.createElement('div')
  wrap.className='confirm17';wrap.setAttribute('role','alertdialog')
  wrap.innerHTML=document.documentElement.lang==='en'?'Delete this item? <button data-yes>Delete</button><button data-no>Cancel</button>':'Yakin hapus? <button data-yes>Ya</button><button data-no>Batal</button>'
  wrap.onclick=e=>{e.stopPropagation();if(e.target.tagName==='BUTTON'){wrap.remove();resolve(e.target.hasAttribute('data-yes'))}}
  parent.append(wrap);wrap.lastChild.focus()
 })
}
import {createElement,Camera,Video,Images,Map,Settings,SwitchCamera,X,House,Signal,Wifi,BatteryFull,ArrowLeft,ArrowRight,Download,Sun,Check} from 'lucide'
import './handset.css'
const glyph=name=>createElement(name).outerHTML
import {publishMedia,platforms,download} from './social-share.js'
const memory=[], keys=new WeakMap()
function database(){
 return new Promise((ok,fail)=>{
  const r=indexedDB.open(albumDB,1)
  r.onupgradeneeded=()=>r.result.createObjectStore('album',{autoIncrement:true})
  r.onerror=()=>fail(r.error);r.onsuccess=()=>ok(r.result)
 })
}
async function album(file){
 try{
  const db=await database()
  return await new Promise((ok,fail)=>{
   const tx=db.transaction('album',file?'readwrite':'readonly'),store=tx.objectStore('album')
   if(file)store.add(file)
   const ids=store.getAllKeys()
   tx.oncomplete=()=>{ok([...memory].reverse().concat(ids.result.reverse().map(id=>({id}))));db.close()}
   tx.onabort=()=>{db.close();fail(tx.error)}
  })
 }catch{if(file)memory.push(file);return [...memory].reverse()}
}
async function loadFile(entry){
 if(!entry||entry instanceof Blob)return entry
 const db=await database()
 try{
  return await new Promise((resolve,reject)=>{
   const r=db.transaction('album').objectStore('album').get(entry.id)
   r.onsuccess=()=>{if(r.result)keys.set(r.result,entry.id);resolve(r.result)}
   r.onerror=()=>reject(r.error)
  })
 }finally{db.close()}
}
async function erase(file){
 if(!file)return
 const key=keys.get(file)
 if(key===undefined){const i=memory.indexOf(file);if(i>=0)memory.splice(i,1);return}
 const db=await database()
 try{
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('album','readwrite')
   tx.objectStore('album').delete(key)
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
function notice(file){
 if(!memory.includes(file))return ''
 const en=document.documentElement.lang==='en',movie=file.type.startsWith('video')
 return '<strong role="status" class="tempMedia">'+(en?'Temporary '+(movie?'video':'photo')+' — download before leaving':(movie?'Video':'Foto')+' sementara — unduh sebelum keluar')+'</strong>'
}
export async function gallery(container){
 const session=container.albumSession=Symbol()
 const files=await album()
 const stale=()=>!container.isConnected||container.albumSession!==session
 if(stale())return
 const resources=new globalThis.Map()
 const clean=()=>{
  for(const [el,src] of resources)if(!el.isConnected||!container.contains(el)||container.closest('[hidden]')){
   URL.revokeObjectURL(src);resources.delete(el)
  }
  if(!resources.size)watch.disconnect()
 }
 const watch=new MutationObserver(clean)
 const observe=()=>watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})
 container.textContent=files.length?'':tr('Album masih kosong. Coba ambil foto lewat Hape.','Your album is empty. Take a photo on your phone.')
 let offset=0
 async function more(){
 for(const entry of files.slice(offset,offset+8)){
  const file=await loadFile(entry).catch(()=>null)
  if(stale())return
  if(!file)continue
  observe()
  const btn=document.createElement('button');btn.textContent=tr('Unduh ','Download ')+file.name;btn.onclick=()=>download(file)
  const media=document.createElement(file.type.startsWith('video')?'video':'img')
  media.controls=true;media.src=URL.createObjectURL(file);media.style.maxWidth='100%'
  resources.set(media,media.src)
  if(notice(file))btn.insertAdjacentHTML('afterbegin',notice(file))
  const remove=document.createElement('button')
  remove.textContent=tr('Hapus','Delete');remove.dataset.erase=''
  remove.onclick=async()=>{
   if(!await confirmErase(container))return
   try{await erase(file)}catch{remove.textContent=tr('Gagal menghapus','Could not delete');return}media.remove();btn.remove();remove.remove()
   if(!container.childElementCount)container.textContent=tr('Album kosong.','Empty album.')
  }
  container.append(media,btn,remove)
 }
 offset+=8
 if(offset<files.length){
  const next=document.createElement('button');next.textContent=tr('Lihat lainnya','Show more')
  next.onclick=()=>{next.remove();more()};container.append(next)
 }
 }
 await more()
}
export function phone(canvas,exit,effect,lens,open){
 const el=document.createElement('section')
 el.id='phone';el.className='handset'
 el.innerHTML=`<div class="glass"><header><strong></strong><i></i><span>${glyph(Signal)} ${glyph(Wifi)} ${glyph(BatteryFull)}</span></header><main></main><button data-close aria-label="${tr('Tutup hape','Close phone')}">${glyph(X)}</button><button data-home aria-label="Beranda">${glyph(House)}</button></div>`
 document.body.append(el)
 const area=el.querySelector('main'),q=s=>area.querySelector(s)
 const caption=tr('Hari ini di Kampung Melati','Today in Melati Village')+'  #GameNostalgiaWorld'
 let video=false,raf,url,rec,stream,start,files=[],i=0,closed=false,front=false,drag=null,joy=null
 const tick=()=>el.querySelector('header strong').textContent=lens.clock.replace('.',':')
 const clock=setInterval(tick,500);tick()
 let retro='Normal',zoom=1,surface=null,copy=null
 const filters={'Normal':'none','Nostalgia 2000-an':'sepia(.38) contrast(1.09) saturate(.84) brightness(1.06)','Hangat Sunset':'sepia(.39) saturate(1.62) hue-rotate(-14deg)','B&W':'grayscale(1) contrast(1.18)','Malam Neon':'hue-rotate(38deg) saturate(1.88) contrast(1.25) brightness(.83)'}
 const tint=()=>filters[retro]
 
 let generation=0,selected,recordFrames=0,stopAfterFrame=false
 function reset(){
  ++generation;selected=null
  lens.drive(0,0);lens.capture=null;canvas.style.filter='';lens.zoom=1
  surface=null;copy=null
  cancelAnimationFrame(raf);if(url)URL.revokeObjectURL(url);url=null
  if(!closed)lens.open(front,false)
  drag=joy=null;area.replaceChildren()
 }
 function home(){
  reset();el.dataset.page='home'
  area.innerHTML=`<div class="sunset"><div><small>${'GAME NOSTALGIA WORLD'}</small><h1>${tr('Kampung Melati','Melati Village')}</h1><p>${glyph(Sun)} ${tr('Hari ini di kampung','Today in the village')}</p></div>
   <nav>${[[tr('Kamera','Camera'),'live',Camera,'#455265'],['Video','video',Video,'#ed7052'],[tr('Galeri','Gallery'),'library',Images,'#ac62b3'],[tr('Peta','Map'),'map',Map,'#07857c'],[tr('Pengaturan','Settings'),'settings',Settings,'#5476ab']].map(([name,key,g,color])=>`<button data-${key}><i style="background:${color}">${glyph(g)}</i>${name}</button>`).join('')}</nav></div>`
 }
 function live(){
  reset();el.dataset.page='live';lens.open(front,true)
  area.innerHTML=`<div class="optics"><select data-retro aria-label="${tr('Filter warna','Color filter')}">${Object.keys(filters).map(s=>'<option>'+s+'</option>').join('')}</select><label><output>${zoom.toFixed(1)}×</output><input type="range" min="1" max="2.5" step="0.1" value="${zoom}" aria-label="Zoom"></label></div><span class="meter"></span><small class="recClock"></small>
  <div class="aimModes"><button data-mode class="${video?'':'active'}"${tr('>Foto<','>Photo<')}/button><button data-mode="video" class="${video?'active':''}">Video</button></div>
  <div data-pad><i></i></div><nav><button data-library ${tr('aria-label="Galeri"','aria-label="Gallery"')}>${glyph(Images)}</button><button data-capture aria-label="${video?tr('Rekam video','Record video'):tr('Ambil foto','Take photo')}" class="${video?'video':''}"><i></i></button><button data-view aria-label="${tr('Balik kamera','Switch camera')}">${glyph(SwitchCamera)}</button></nav>`
  const select=area.querySelector('[data-retro]');select.value=retro
  select.onchange=()=>{retro=select.value;canvas.style.filter=tint()}
  canvas.style.filter=tint();lens.zoom=zoom
  q('.optics input').oninput=e=>{
   zoom=lens.zoom=+e.target.value;q('output').textContent=zoom.toFixed(1)+'×'
  }
  // The live lens sees the native WebGL surface. Only encode requested frames.
  let last=-Infinity
  copy=()=>{
   if(!surface){
    surface=document.createElement('canvas')
    const k=Math.min(1,(video?960:1800)/Math.max(canvas.width,canvas.height))
    surface.width=Math.max(2,Math.round(canvas.width*k)&~1)
    surface.height=Math.max(2,Math.round(canvas.height*k)&~1)
   }
   const ctx=surface.getContext('2d',{alpha:false})
   const s=Math.max(surface.width/canvas.width,surface.height/canvas.height)
   ctx.filter=tint()
   ctx.drawImage(canvas,(surface.width-s*canvas.width)/2,(surface.height-s*canvas.height)/2,s*canvas.width,s*canvas.height)
   return surface
  }
  lens.capture=()=>{
   const now=performance.now()
   if(!rec||now-last<1000/25)return
   last=now;copy();stream.getVideoTracks()[0]?.requestFrame?.()
   recordFrames++
   if(stopAfterFrame&&recordFrames>=3&&rec.state==='recording'){
     stopAfterFrame=false
     const current=rec
     requestAnimationFrame(()=>{if(current.state==='recording')current.stop()})
   }
   const sec=Math.floor((now-start)/1000)
   q('small').textContent='REC  '+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
  }
 }
 function move(e){
  if(joy===e.pointerId){
   const b=q('[data-pad]').getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2
   const s=Math.max(b.width*.34,Math.hypot(dx,dy))
   lens.drive(dx/s,dy/s)
   q('[data-pad] i').style.transform='translate('+dx/s*70+'%,'+dy/s*70+'%)'
  }else if(drag?.id===e.pointerId){
   lens.drag(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY
  }
 }
 el.onpointerdown=e=>{
  if(!lens.live||e.target.closest('button,.optics'))return
  if(e.target.closest('[data-pad]'))joy=e.pointerId
  else drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  el.setPointerCapture(e.pointerId);move(e)
 }
 el.onpointermove=move
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  if(joy===e.pointerId){joy=null;lens.drive(0,0);if(q('[data-pad] i'))q('[data-pad] i').style.transform=''}
  if(drag?.id===e.pointerId)drag=null
 }
 async function show(){
  reset();el.dataset.page='gallery'
  const version=generation
  const file=await loadFile(files[i]).catch(()=>null)
  if(closed||version!==generation)return
  selected=file
  if(!file){area.innerHTML='<p>'+tr('Belum ada foto atau video.','No photos or videos yet.')+'</p><button data-live'+tr('>Kamera<','>Camera<')+'/button>';return}
  url=URL.createObjectURL(file)
  area.innerHTML=(file.type.startsWith('video')?'<video autoplay muted controls playsinline preload="auto" src="'+url+'"></video>':'<img src="'+url+'">')+
   notice(file)+'<nav><button data-prev>‹</button><small>'+(i+1)+' / '+files.length+'</small><button data-next>›</button><button data-save'+tr('>Unduh<','>Download<')+'/button><button data-erase'+tr('>Hapus<','>Delete<')+'/button><button data-live'+tr('>Kamera<','>Camera<')+'/button></nav>'+
   '<h3>'+tr('Bagikan ke Sosial Media','Share on social media')+'</h3><div class="shareTo">'+Object.entries(platforms).map(([name,[,color]])=>'<button style="background:'+color+'" data-to="'+name+'">'+name+'</button>').join('')+'</div><p></p>'
 }
 async function add(blob){
  if(!blob||blob.size<256){
   if(!closed&&q('.recClock')){q('.recClock').textContent=tr('Rekam lebih lama','Record a longer clip');q('[data-capture]').classList.remove('active')}
   return
  }
  const ext=blob.type.includes('webm')?'webm':blob.type.includes('mp4')?'mp4':'jpg'
  files=await album(new File([blob],'Nostalgia-'+Date.now()+'.'+ext,{type:blob.type}))
  if(!closed){i=0;show()}
 }
 function record(){
  if(rec){
    if(rec.state==='recording'){
      if(recordFrames<3)stopAfterFrame=true
      else rec.stop()
    }
    return
  }
  if(!canvas.captureStream||!window.MediaRecorder){q('small').textContent=tr('Video tidak didukung','Video unsupported');return}
  try{
   const type=['video/webm;codecs=vp8','video/webm','video/mp4','video/webm;codecs=vp9'].find(t=>MediaRecorder.isTypeSupported(t))
   stream=copy().captureStream(24)
   rec=new MediaRecorder(stream,type?{mimeType:type}:{})
   const chunks=[]
   recordFrames=0;stopAfterFrame=false
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onstop=()=>{
  const mime=(rec.mimeType||type||'video/webm').split(';')[0]
  const blob=new Blob(chunks,{type:mime})
    stopAfterFrame=false
    stream.getTracks().forEach(t=>t.stop());rec=null
    add(blob)
   }
   start=performance.now();rec.start(700);stream.getVideoTracks()[0]?.requestFrame?.()
   q('[data-capture]').classList.add('active')
  }catch{stream?.getTracks().forEach(t=>t.stop());rec=null;q('small').textContent=tr('Video tidak tersedia','Video unavailable')}
 }
 el.onclick=async e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if('close'in d)return exit()
  if('capture'in d){
   if(video)return record()
   effect?.('shutter')
   const original=lens.capture
   lens.capture=()=>{lens.capture=original;copy().toBlob(add,'image/jpeg',.96)}
   el.animate([{background:'white'},{background:'transparent'}],230)
   return
  }
  if('view'in d){front=!front;lens.open(front,true);return}
  if(rec)return
  if('home'in d)return home()
  if('settings'in d||'map'in d)return open('map'in d?'map':'settings')
  if('video'in d){video=true;return live()}
  if('live'in d)video=false
  if('mode'in d)video=d.mode==='video'
  if('mode'in d||'live'in d)return live()
  if('library'in d){files=await album();if(!closed){i=0;return show()}return}
  if('next'in d||'prev'in d){i=(i+files.length+('next'in d?1:-1))%files.length;return show()}
  if('erase'in d){
   if(!await confirmErase(el))return
   try{await erase(selected)}catch{b.textContent=tr('Gagal menghapus','Could not delete');return}files.splice(i,1);i=Math.max(0,Math.min(i,files.length-1));if(!closed)show();return
  }
  if('save'in d)return download(selected)
  if('copy'in d){try{await navigator.clipboard.writeText(caption);b.textContent=tr('Tersalin','Copied')}catch{q('p').textContent=caption}}
  if(d.to){
   const res=await publishMedia(d.to,selected,caption)
   if(res){q('p').textContent=res;return}
   download(selected)
   q('p').innerHTML=''+tr('Berkas diunduh. Pilih berkas itu di ','File downloaded. Choose the file on ')+'<a href="'+platforms[d.to][0]+'" target="_blank" rel="noopener">'+d.to+'</a>. <button data-copy>'+tr('Salin caption','Copy caption')+'</button>'
  }
 }
 home()
 return {close(){clearInterval(clock);lens.open(false,false);closed=true;if(rec&&rec.state!=='inactive')rec.stop();reset();el.remove()}}
}
