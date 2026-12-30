import { posterDB } from "../save-compat.js"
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
 const original=frames.map(s=>s.material.map),db=storage().catch(()=>null)
 const current=frames.map(()=>0),cast=new T.Raycaster()
 canvas.addEventListener('pointerdown',e=>start=e)
 canvas.addEventListener('pointerup',e=>{
  if(!start||Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>7)return
  const b=canvas.getBoundingClientRect()
  cast.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),cam)
  const hit=cast.intersectObjects(frames,false).find(h=>{for(let p=h.object;p;p=p.parent)if(!p.visible)return false;return true})
  if(hit)open(frames.indexOf(hit.object))
 })
 async function access(key,value){
  const d=await db
  if(!d)throw Error('Penyimpanan lokal tidak tersedia')
  return new Promise((ok,fail)=>{
   const tx=d.transaction('prints',value===undefined?'readonly':'readwrite'),store=tx.objectStore('prints')
   const req=value===undefined?store.get(key):value?store.put(value,key):store.delete(key)
   tx.oncomplete=()=>ok(req.result)
   tx.onabort=()=>fail(tx.error)
  })
 }
 async function apply(i,blob,persist=false){
  const token=++current[i]
  let next=original[i]
  if(blob){
   const source=await createImageBitmap(blob),c=document.createElement('canvas')
   const {width,height}=frames[i].geometry.parameters
   c.height=1024;c.width=Math.round(c.height*width/height)
   const g=c.getContext('2d'),s=Math.max(c.width/source.width,c.height/source.height)
   const w=s*source.width,h=s*source.height
   g.fillStyle='#ffeacb';g.fillRect(0,0,c.width,c.height)
   g.drawImage(source,(c.width-w)/2,(c.height-h)/2,w,h);source.close()
   if(persist)blob=await new Promise(ok=>c.toBlob(ok,'image/webp',.9))
   next=new T.CanvasTexture(c);next.colorSpace=T.SRGBColorSpace;next.anisotropy=8
  }
  if(closed||token!==current[i])return
  if(persist)await access(i,blob)
  const m=frames[i].material
  if(m.map!==original[i])m.map.dispose()
  m.map=next;m.needsUpdate=true
  frames[i].userData.custom=!!blob
 }
 frames.forEach((_,i)=>access(i).then(blob=>{if(blob&&!current[i])return apply(i,blob)}).catch(()=>{}))
 function edit(panel,index){
  panel.innerHTML='<small>DINDING KAMAR</small><h2>Posterku</h2><nav></nav><p>Foto dipotong sesuai bingkai dan disimpan di perangkat ini.</p><input type="file" accept="image/*" hidden><button data-pick>Pilih foto</button> <button data-restore>Foto awal</button> <button data-dismiss>Selesai</button><p role="status"></p>'
  const field=panel.querySelector('input'),message=panel.querySelector('[role=status]')
  panel.classList.add('printBook')
  function updateThumb(button,i){
   const art=frames[i].material.map.image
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
   panel.querySelector('h2').textContent='Poster '+(i+1)+' · '+frames[i].name
   message.textContent=frames[i].userData.custom?'Foto pribadi':''
  }
  async function replace(blob){
   const i=index
   try{await apply(i,blob,true);updateThumb(tabs[i],i);message.textContent='Poster '+(i+1)+' tersimpan.'}
   catch{message.textContent='Gagal menyimpan. Coba foto lain atau periksa ruang penyimpanan.'}
  }
  field.onchange=()=>{if(field.files[0])replace(field.files[0]);field.value=''}
  panel.querySelector('[data-pick]').onclick=()=>field.click()
  panel.querySelector('[data-restore]').onclick=()=>replace(null)
  select(index)
 }
 return {edit,close(){closed=true;db.then(d=>d?.close());original.forEach((m,i)=>{if(m!==frames[i].material.map)m.dispose()})}}
}

export function links(body){
 body.innerHTML='<form id="webAddress"><input type="text" inputmode="url" aria-label="Alamat situs" placeholder="https://…" required><button type="submit">Buka</button></form><p role="status">Masukkan alamat situs web.</p><a hidden target="_blank" rel="noopener noreferrer">Buka di tab baru ↗</a>'
 const form=body.querySelector('form'),note=body.querySelector('p'),a=body.querySelector('a')
 form.onsubmit=e=>{
  e.preventDefault()
  const raw=form.elements[0].value.trim()
  let url
  try{
   url=new URL(/^[a-z][\w+.-]*:\/\//i.test(raw)?raw:'https://'+raw)
   if(!/^https?:$/.test(url.protocol)||url.username||url.password)throw Error()
  }catch{note.textContent='Masukkan alamat HTTP atau HTTPS yang valid.';return}
  body.querySelector('iframe')?.remove()
  const frame=document.createElement('iframe')
  frame.title=url.hostname;frame.referrerPolicy='no-referrer'
  frame.setAttribute('sandbox','allow-forms allow-scripts')
  frame.src=a.href=url.href;a.hidden=false
  form.elements[0].value=url.href
  note.textContent='Memuat '+url.hostname+'…'
  a.className='openWeb';a.textContent='Buka '+url.hostname+' di tab baru ↗'
  const fallback=()=>{if(frame.isConnected)note.textContent='Pratinjau belum tersedia. Gunakan Buka di tab baru jika situs membatasi tampilan di NostalgiaNet.'}
  const timer=setTimeout(fallback,5200)
  frame.onerror=fallback
  frame.onload=()=>{clearTimeout(timer);note.textContent='Jika layar kosong atau situs menolak pratinjau, gunakan tombol tab baru.'}
  body.append(frame)
 }
}

