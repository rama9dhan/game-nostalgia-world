import {createElement,Camera,Video,Images,Map,Settings,SwitchCamera,X,House,Signal,Wifi,BatteryFull,ArrowLeft,ArrowRight,Download,Sun,Check} from 'lucide'
import './handset.css'
const glyph=name=>createElement(name).outerHTML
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
 function reset(){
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
  area.innerHTML=`<canvas></canvas><span class="meter"></span><small class="recClock"></small>
  <div class="aimModes"><button data-mode class="${video?'':'active'}">Foto</button><button data-mode="video" class="${video?'active':''}">Video</button></div>
  <div data-pad><i></i></div><nav><button data-library aria-label="Galeri">${glyph(Images)}</button><button data-capture aria-label="${video?'Rekam video':'Ambil foto'}" class="${video?'video':''}"><i></i></button><button data-view aria-label="Balik kamera">${glyph(SwitchCamera)}</button></nav>`
  const c=q('canvas'),ctx=c.getContext('2d',{alpha:false,willReadFrequently:true})
  const fit=()=>{
   const k=Math.min(1,(video?960:1440)/Math.max(canvas.width,canvas.height))
   const w=Math.max(2,Math.round(canvas.width*k)&~1),h=Math.max(2,Math.round(canvas.height*k)&~1)
   if(!rec&&(w!==c.width||h!==c.height)){c.width=w;c.height=h}
   const s=Math.max(c.width/canvas.width,c.height/canvas.height)
   ctx.drawImage(canvas,(c.width-s*canvas.width)/2,(c.height-s*canvas.height)/2,s*canvas.width,s*canvas.height)
  }
  function draw(){
   fit()
   if(rec){
    stream?.getVideoTracks()[0]?.requestFrame?.()
    const seconds=Math.floor((performance.now()-start)/1000)
    q('small').textContent='REC  '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
   }
   raf=requestAnimationFrame(draw)
  }
  draw()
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
  if(!lens.live||e.target.closest('button'))return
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
   '<nav><button data-prev>‹</button><small>'+(i+1)+' / '+files.length+'</small><button data-next>›</button><button data-save>Unduh</button><button data-live>Kamera</button></nav>'+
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
   const type=['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
   stream=q('canvas').captureStream(24)
   rec=new MediaRecorder(stream,type?{mimeType:type}:{})
   const chunks=[]
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onstop=()=>{
    const blob=new Blob(chunks,{type:rec.mimeType.split(';')[0]})
    stream.getTracks().forEach(t=>t.stop());rec=null
    add(blob)
   }
   start=performance.now();rec.start();stream.getVideoTracks()[0]?.requestFrame?.()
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
   effect?.('shutter');q('canvas').toBlob(add,'image/jpeg',.96)
   el.animate([{background:'white'},{background:'transparent'}],230)
   return
  }
  if(rec)return
  if('home'in d)return home()
  if('settings'in d||'map'in d)return open('map'in d?'map':'settings')
  if('video'in d){video=true;return live()}
  if('view'in d){front=!front;lens.open(front,true);return}
  if('live'in d)video=false
  if('mode'in d)video=d.mode==='video'
  if('mode'in d||'live'in d)return live()
  if('library'in d){files=await album();if(!closed){i=0;return show()}return}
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
 home()
 return {close(){clearInterval(clock);lens.open(false,false);closed=true;if(rec&&rec.state!=='inactive')rec.stop();reset();el.remove()}}
}
