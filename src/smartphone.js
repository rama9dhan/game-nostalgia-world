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
   const ids=store.getAllKeys()
   tx.oncomplete=()=>{all.result.forEach((f,i)=>keys.set(f,ids.result[i]));ok([...all.result,...memory].reverse());db.close()}
   tx.onabort=()=>{db.close();fail(tx.error)}
  })
 }catch{if(file)memory.push(file);return [...memory].reverse()}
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
 const files=await album()
 if(!container.isConnected)return
 const resources=new globalThis.Map()
 const clean=()=>{
  for(const [el,src] of resources)if(!el.isConnected||!container.contains(el)||container.closest('[hidden]')){
   URL.revokeObjectURL(src);resources.delete(el)
  }
  if(!resources.size)watch.disconnect()
 }
 const watch=new MutationObserver(clean)
 if(files.length)watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})
 container.textContent=files.length?'':'Album masih kosong. Coba ambil foto lewat Hape.'
 for(const file of files){
  const btn=document.createElement('button');btn.textContent='Unduh '+file.name;btn.onclick=()=>download(file)
  const media=document.createElement(file.type.startsWith('video')?'video':'img')
  media.controls=true;media.src=URL.createObjectURL(file);media.style.maxWidth='100%'
  resources.set(media,media.src)
  if(notice(file))btn.insertAdjacentHTML('afterbegin',notice(file))
  const remove=document.createElement('button')
  remove.textContent='Hapus';remove.dataset.erase=''
  remove.onclick=async()=>{
   if(!await confirmErase(container))return
   try{await erase(file)}catch{remove.textContent='Gagal menghapus';return}media.remove();btn.remove();remove.remove()
   if(!container.childElementCount)container.textContent='Album kosong.'
  }
  container.append(media,btn,remove)
 }
}
export function phone(canvas,exit,effect,lens,open){
 const el=document.createElement('section')
 el.id='phone';el.className='handset'
 el.innerHTML=`<div class="glass"><header><strong></strong><i></i><span>${glyph(Signal)} ${glyph(Wifi)} ${glyph(BatteryFull)}</span></header><main></main><button data-close aria-label="Tutup hape">${glyph(X)}</button><button data-home aria-label="Beranda">${glyph(House)}</button></div>`
 document.body.append(el)
 const area=el.querySelector('main'),q=s=>area.querySelector(s)
 const caption='Hari ini di Kampung Melati  #GameNostalgiaWorld'
 let video=false,raf,url,rec,stream,start,files=[],i=0,closed=false,front=false,drag=null,joy=null
 const tick=()=>el.querySelector('header strong').textContent=lens.clock.replace('.',':')
 const clock=setInterval(tick,500);tick()
 let retro='Normal',zoom=1,surface=null,copy=null
 const filters={'Normal':'none','Nostalgia 2000-an':'sepia(.38) contrast(1.09) saturate(.84) brightness(1.06)','Hangat Sunset':'sepia(.39) saturate(1.62) hue-rotate(-14deg)','B&W':'grayscale(1) contrast(1.18)','Malam Neon':'hue-rotate(38deg) saturate(1.88) contrast(1.25) brightness(.83)'}
 const tint=()=>filters[retro]
 
 function reset(){
  lens.drive(0,0);lens.capture=null;canvas.style.filter='';lens.zoom=1
  surface=null;copy=null
  cancelAnimationFrame(raf);if(url)URL.revokeObjectURL(url);url=null
  if(!closed)lens.open(front,false)
  drag=joy=null;area.replaceChildren()
 }
 function home(){
  reset();el.dataset.page='home'
  area.innerHTML=`<div class="sunset"><div><small>KEPULAUAN MELATI</small><h1>Kampung Melati</h1><p>${glyph(Sun)} Hari ini di kampung</p></div>
   <nav>${[['Kamera','live',Camera,'#455265'],['Video','video',Video,'#ed7052'],['Galeri','library',Images,'#ac62b3'],['Peta','map',Map,'#07857c'],['Pengaturan','settings',Settings,'#5476ab']].map(([name,key,g,color])=>`<button data-${key}><i style="background:${color}">${glyph(g)}</i>${name}</button>`).join('')}</nav></div>`
 }
 function live(){
  reset();el.dataset.page='live';lens.open(front,true)
  area.innerHTML=`<div class="optics"><select data-retro aria-label="Filter warna">${Object.keys(filters).map(s=>'<option>'+s+'</option>').join('')}</select><label><output>${zoom.toFixed(1)}×</output><input type="range" min="1" max="2.5" step="0.1" value="${zoom}" aria-label="Zoom"></label></div><span class="meter"></span><small class="recClock"></small>
  <div class="aimModes"><button data-mode class="${video?'':'active'}">Foto</button><button data-mode="video" class="${video?'active':''}">Video</button></div>
  <div data-pad><i></i></div><nav><button data-library aria-label="Galeri">${glyph(Images)}</button><button data-capture aria-label="${video?'Rekam video':'Ambil foto'}" class="${video?'video':''}"><i></i></button><button data-view aria-label="Balik kamera">${glyph(SwitchCamera)}</button></nav>`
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
 function show(){
  reset();el.dataset.page='gallery'
  const file=files[i]
  if(!file){area.innerHTML='<p>Belum ada foto atau video.</p><button data-live>Kamera</button>';return}
  url=URL.createObjectURL(file)
  area.innerHTML=(file.type.startsWith('video')?'<video autoplay muted controls playsinline preload="auto" src="'+url+'"></video>':'<img src="'+url+'">')+
   notice(file)+'<nav><button data-prev>‹</button><small>'+(i+1)+' / '+files.length+'</small><button data-next>›</button><button data-save>Unduh</button><button data-erase>Hapus</button><button data-live>Kamera</button></nav>'+
   '<h3>Bagikan ke Sosial Media</h3><div class="shareTo">'+Object.entries(platforms).map(([name,[,color]])=>'<button style="background:'+color+'" data-to="'+name+'">'+name+'</button>').join('')+'</div><p></p>'
 }
 async function add(blob){
  if(!blob||blob.size<256){
   if(!closed&&q('.recClock')){q('.recClock').textContent='Rekam lebih lama';q('[data-capture]').classList.remove('active')}
   return
  }
  const ext=blob.type.includes('webm')?'webm':blob.type.includes('mp4')?'mp4':'jpg'
  files=await album(new File([blob],'Melati-'+Date.now()+'.'+ext,{type:blob.type}))
  if(!closed){i=0;show()}
 }
 function record(){
  if(rec){if(rec.state!=='inactive')rec.stop();return}
  if(!canvas.captureStream||!window.MediaRecorder){q('small').textContent='Video tidak didukung';return}
  try{
   const type=['video/webm;codecs=vp8','video/webm','video/mp4','video/webm;codecs=vp9'].find(t=>MediaRecorder.isTypeSupported(t))
   stream=copy().captureStream(24)
   rec=new MediaRecorder(stream,type?{mimeType:type}:{})
   const chunks=[]
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onstop=()=>{
    const blob=new Blob(chunks,{type:rec.mimeType.split(';')[0]})
    stream.getTracks().forEach(t=>t.stop());rec=null
    add(blob)
   }
   start=performance.now();rec.start(700);stream.getVideoTracks()[0]?.requestFrame?.()
   q('[data-capture]').classList.add('active')
  }catch{stream?.getTracks().forEach(t=>t.stop());rec=null;q('small').textContent='Video tidak tersedia'}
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
   try{await erase(files[i])}catch{b.textContent='Gagal menghapus';return}files.splice(i,1);i=Math.max(0,Math.min(i,files.length-1));if(!closed)show();return
  }
  if('save'in d)return download(files[i])
  if('copy'in d){try{await navigator.clipboard.writeText(caption);b.textContent='Tersalin'}catch{q('p').textContent=caption}}
  if(d.to){
   const res=await publishMedia(d.to,files[i],caption)
   if(res){q('p').textContent=res;return}
   download(files[i])
   q('p').innerHTML='Berkas diunduh. Pilih berkas itu di <a href="'+platforms[d.to][0]+'" target="_blank" rel="noopener">'+d.to+'</a>. <button data-copy>Salin caption</button>'
  }
 }
 home()
 return {close(){clearInterval(clock);lens.open(false,false);closed=true;if(rec&&rec.state!=='inactive')rec.stop();reset();el.remove()}}
}
