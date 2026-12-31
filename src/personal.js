import { posterDB } from "../save-compat.js"
import {tr} from './island-language.js'
import * as T from 'three'

function storage(){
 return new Promise((ok,fail)=>{
  const req=indexedDB.open(posterDB,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('prints')
  req.onerror=()=>fail(req.error)
  req.onsuccess=()=>ok(req.result)
 })
}
export function album(frames,canvas,cam,open){
 let closed=false,start
 const events=new AbortController(),opt={signal:events.signal}
 const original=frames.map(s=>s.material.map),db=storage().catch(()=>null)
 const current=frames.map(()=>0),cast=new T.Raycaster()
 canvas.addEventListener('pointerdown',e=>start=e,opt)
 canvas.addEventListener('pointerup',e=>{
  if(!start||Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>7)return
  const b=canvas.getBoundingClientRect()
  cast.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),cam)
  const hit=cast.intersectObjects(frames,false).find(h=>{for(let p=h.object;p;p=p.parent)if(!p.visible)return false;return true})
  if(hit)open(frames.indexOf(hit.object))
 },opt)
 async function access(key,value){
  const d=await db
   if(!d)throw Error(tr('Penyimpanan lokal tidak tersedia','Local storage unavailable'))
  return new Promise((ok,fail)=>{
   const tx=d.transaction('prints',value===undefined?'readonly':'readwrite'),store=tx.objectStore('prints')
   const req=value===undefined?store.get(key):value?store.put(value,key):store.delete(key)
   tx.oncomplete=()=>ok(req.result)
   tx.onabort=()=>fail(tx.error)
  })
 }
 async function apply(i,blob,persist=false){
if(closed||!frames[i])return
  const token=++current[i]
   let next=original[i],c
  if(blob){
     const source=await createImageBitmap(blob)
     if(closed||token!==current[i]){source.close();return}
     c=document.createElement('canvas')
   const {width,height}=frames[i].geometry.parameters
   c.height=1024;c.width=Math.round(c.height*width/height)
   const g=c.getContext('2d'),s=Math.max(c.width/source.width,c.height/source.height)
   const w=s*source.width,h=s*source.height
   g.fillStyle='#ffeacb';g.fillRect(0,0,c.width,c.height)
   g.drawImage(source,(c.width-w)/2,(c.height-h)/2,w,h);source.close()
     if(persist){blob=await new Promise(ok=>c.toBlob(ok,'image/webp',.9));if(!blob)throw Error('WebP')}
  }
  if(closed||token!==current[i])return
   if(persist)await access(i,blob)
   if(closed||token!==current[i])return
   if(c){next=new T.CanvasTexture(c);next.colorSpace=T.SRGBColorSpace;next.anisotropy=8}
  const m=frames[i].material
  if(m.map!==original[i])m.map?.dispose()
  m.map=next;m.needsUpdate=true
  frames[i].userData.custom=!!blob
 }
 frames.forEach((_,i)=>access(i).then(blob=>{if(blob&&!current[i])return apply(i,blob)}).catch(()=>{}))
 function edit(panel,index){
 if(closed||!frames[index])return
   panel.innerHTML=`<small>${tr('DINDING KAMAR','BEDROOM WALL')}</small><h2>${tr('Posterku','My posters')}</h2><nav></nav><p>${tr('Foto dipotong sesuai bingkai dan disimpan di perangkat ini.','Pictures are cropped to fit and saved on this device.')}</p><input type="file" accept="image/*" hidden><button data-pick>${tr('Pilih foto','Choose photo')}</button> <button data-restore>${tr('Foto awal','Restore original')}</button> <button data-dismiss>${tr('Selesai','Done')}</button><p role="status"></p>`
  const field=panel.querySelector('input'),message=panel.querySelector('[role=status]')
  panel.classList.add('printBook')
  function updateThumb(button,i){
     const art=frames[i].material.map?.image
     if(!art?.width||!art?.height)return
   const canvas=button.querySelector('canvas'),c=canvas.getContext('2d')
   canvas.width=108;canvas.height=112
   const r=Math.min(108/art.width,112/art.height)
   c.drawImage(art,(108-r*art.width)/2,0,r*art.width,r*art.height)
  }
  const tabs=frames.map((s,i)=>{
   const b=document.createElement('button')
   b.innerHTML='<canvas></canvas><span>'+(i+1)+'</span>'
   b.title=s.name;updateThumb(b,i);b.onclick=()=>select(i)
   panel.querySelector('nav').append(b)
   return b
  })
  function select(i){
   index=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   panel.querySelector('h2').textContent=tr('Poster ','Print ')+(i+1)+' · '+frames[i].name
   message.textContent=frames[i].userData.custom?tr('Foto pribadi','Personal photo'):''
  }
  async function replace(blob){
   const i=index
     try{await apply(i,blob,true);if(closed)return;updateThumb(tabs[i],i);message.textContent=tr('Poster '+(i+1)+' tersimpan.','Poster '+(i+1)+' saved.')}
   catch{message.textContent=tr('Gagal menyimpan. Coba foto lain atau periksa ruang penyimpanan.','Unable to save. Try another picture or check storage.')}
  }
  field.onchange=()=>{if(field.files[0])replace(field.files[0]);field.value=''}
  panel.querySelector('[data-pick]').onclick=()=>field.click()
  panel.querySelector('[data-restore]').onclick=()=>replace(null)
  select(index)
 }
 return {edit,close(){closed=true;events.abort();db.then(d=>d?.close());original.forEach((m,i)=>{if(m!==frames[i].material.map)m?.dispose()})}}
}

export function links(body){
 body.innerHTML=`<form id="webAddress"><input type="text" inputmode="url" aria-label="${tr('Alamat situs','Website address')}" placeholder="https://…" required><button type="submit">${tr('Buka','Open')}</button></form><p role="status">${tr('Masukkan alamat situs web.','Enter a website address.')}</p><a hidden target="_blank" rel="noopener noreferrer">${tr('Buka di tab baru','Open in a new tab')}</a>`
 const form=body.querySelector('form'),note=body.querySelector('p'),a=body.querySelector('a')
 form.onsubmit=e=>{
  e.preventDefault()
  const raw=form.elements[0].value.trim()
  let url
  try{
   url=new URL(/^[a-z][\w+.-]*:\/\//i.test(raw)?raw:'https://'+raw)
   if(!/^https?:$/.test(url.protocol)||url.username||url.password)throw Error()
  }catch{note.textContent=tr('Masukkan alamat HTTP atau HTTPS yang valid.','Enter a valid HTTP or HTTPS address.');return}
  body.querySelector('iframe')?.remove()
  const frame=document.createElement('iframe')
  frame.title=url.hostname;frame.referrerPolicy='no-referrer'
  frame.setAttribute('sandbox','allow-forms allow-scripts')
  frame.src=a.href=url.href;a.hidden=false
  form.elements[0].value=url.href
  note.textContent=tr('Memuat ','Loading ')+url.hostname+'…'
   a.className='openWeb';a.textContent=tr('Buka '+url.hostname+' di tab baru','Open '+url.hostname+' in a new tab')
  const fallback=()=>{if(frame.isConnected)note.textContent=tr('Pratinjau belum tersedia. Gunakan Buka di tab baru jika situs membatasi tampilan di NostalgiaNet.','Preview unavailable. Try opening this site in a new tab.')}
  const timer=setTimeout(fallback,5200)
  frame.onerror=fallback
  frame.onload=()=>{clearTimeout(timer);note.textContent=tr('Jika layar kosong atau situs menolak pratinjau, gunakan tombol tab baru.','If the preview is blank, open this site in a new tab.')}
  body.append(frame)
 }
}

