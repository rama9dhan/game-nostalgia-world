import {createElement,Joystick,Eye,Map as MapIcon,Camera,Smartphone,Gamepad2,Pause,ArrowUp,ArrowDown,Wind,Zap,Hand,Flame,Heart,ChevronUp,Clock3,MousePointer2,X,RotateCcw,Check} from 'lucide'
const key='gnw:controls:27',orientation=()=>innerWidth>innerHeight?'wide':'tall'
const items=[
 ['stick','#stick',Joystick,'Analog','Stick',.17,.79],
 ['action','#action',Hand,'Aksi','Action',.88,.8],
 ['eye','#switchEye',Eye,'Kamera','View',.1,.32],
 ['phone','[data-action=phone]',Smartphone,'Hape','Phone',.39,.18],
 ['camera','[data-action=camera]',Camera,'Foto','Photo',.52,.18],
 ['map','[data-action=map]',MapIcon,'Peta','Map',.65,.18],
 ['quick','[data-action=quick]',Gamepad2,'Main','Games',.78,.18],
 ['pause','[data-action=pause]',Pause,'Jeda','Pause',.91,.18],
 ['place','#place',Clock3,'Lokasi','Place',.15,.18],
 ['switch','[data-height=switch]',Wind,'Terbang','Fly',.87,.52],
 ['up','[data-height=up]',ArrowUp,'Naik','Up',.60,.8],
 ['down','[data-height=down]',ArrowDown,'Turun','Down',.74,.8],
 ['boost','[data-height=boost]',Zap,'Melesat','Boost',.74,.63],
 ['power','#torch17',Flame,'Elemen','Power',.5,.35],
 ['moves','.gestures',ChevronUp,'Gerakan','Moves',.5,.49],
 ['pet','#loads',Heart,'Hewan','Pet',.33,.62],
 ['sea','#leap27',Wind,'Nyebur','Jump in',.74,.41],
 ['prompt','#prompt',MousePointer2,'Petunjuk','Prompt',.5,.62]]
function read(){try{const v=JSON.parse(localStorage.getItem(key));if(v&&typeof v==='object'&&!Array.isArray(v))return v}catch{}return {}}
const clip=(n,p,q)=>Math.max(p,Math.min(n,q))
function xy(v,w,h){
 const pad=8
 return [clip(v[0]*innerWidth,w/2+pad,innerWidth-w/2-pad),clip(v[1]*innerHeight,h/2+pad,innerHeight-h/2-pad)]
}
const valid=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)
export function bindControls(hud){
 let opts=read(),frame=0
 const cache=new Map()
 function apply(){
  frame=0
  const table=opts[orientation()]||{}
  for(const [id,selector] of items){
   const el=hud.querySelector(selector)
   if(!el)continue
   if(!valid(table[id])){if(cache.has(el)){el.style.translate='';cache.delete(el)}continue}
   const r=el.getBoundingClientRect()
   if(!r.width||!r.height)continue
   const [x,y]=xy(table[id],r.width,r.height),old=cache.get(el)||[0,0]
   const dx=old[0]+x-r.left-r.width/2,dy=old[1]+y-r.top-r.height/2
   el.style.translate=dx+'px '+dy+'px';cache.set(el,[dx,dy])
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(apply)}
 function reload(){opts=read();schedule()}
 const obs=new MutationObserver(()=>{if(opts[orientation()])schedule()})
 obs.observe(hud,{attributes:true,subtree:true,attributeFilter:['hidden','class','data-state']})
 addEventListener('resize',schedule);addEventListener('gnw-layout',reload)
 const sizes=new ResizeObserver(schedule);sizes.observe(hud)
 requestAnimationFrame(()=>{for(const [,s] of items){const o=hud.querySelector(s);if(o)sizes.observe(o)}schedule()})
 return ()=>{obs.disconnect();sizes.disconnect();cancelAnimationFrame(frame);removeEventListener('resize',schedule);removeEventListener('gnw-layout',reload)}
}
export function editControls(lang,opener){
 const en=lang==='en',data=read(),dialog=document.createElement('dialog')
 const text=(id,eng)=>en?eng:id
 const icon=k=>createElement(k).outerHTML
 dialog.className='layoutEditor';dialog.setAttribute('aria-label','Custom HUD')
 dialog.innerHTML='<section><header><strong>'+text('Atur kontrol','Custom HUD')+'</strong><button data-close aria-label="'+text('Tutup','Close')+'">'+icon(X)+'</button></header><output aria-live="polite"></output><footer><button data-reset>'+icon(RotateCcw)+text('Reset Default','Reset defaults')+'</button><button data-save>'+icon(Check)+text('Simpan','Save')+'</button></footer></section>'
 const area=dialog.firstElementChild,desc=area.querySelector('output'),hint=text('Geser ikon untuk memindahkan kontrol','Drag an icon to move a control')
 desc.textContent=hint
 document.body.append(dialog);dialog.showModal()
 function place(b,v){
   const [x,y]=xy(v,b.offsetWidth,b.offsetHeight)
   b.style.left=x+'px';b.style.top=y+'px'
   return [x/innerWidth,y/innerHeight]
 }
 function render(){
   const table=data[orientation()]||={}
   for(const [id,,, , ,x,y] of items){
     const b=area.querySelector('[data-handle="'+id+'"]')
     const w=innerWidth,h=innerHeight
     place(b,valid(table[id])?table[id]:[x,(Math.min(68,h*.17)+Math.max(0,h-Math.min(138,h*.35))*(y-.17)/.68)/h])
   }
 }
 for(const [id,,symbol,idName,enName] of items){
   const b=document.createElement('button'),label=text(idName,enName)
   b.dataset.handle=id;b.innerHTML=icon(symbol);b.setAttribute('aria-label',label);b.title=label
   area.append(b)
   let point=null
   b.onpointerdown=e=>{
     const r=b.getBoundingClientRect()
     point=[e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2]
     desc.textContent=label;b.setPointerCapture(e.pointerId)
   }
   b.onpointermove=e=>{
    if(!point||!b.hasPointerCapture(e.pointerId))return
    data[orientation()][id]=place(b,[(e.clientX-point[0])/innerWidth,(e.clientY-point[1])/innerHeight])
   }
   b.onlostpointercapture=()=>{point=null;desc.textContent=hint}
   b.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    const n=e.shiftKey?16:4
    const x=b.offsetLeft+n*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y=b.offsetTop+n*((e.key==='ArrowDown')-(e.key==='ArrowUp'))
    data[orientation()][id]=place(b,[x/innerWidth,y/innerHeight]);desc.textContent=label
   }
 }
 render();addEventListener('resize',render)
 dialog.onclose=()=>{removeEventListener('resize',render);dialog.remove();opener.focus()}
 area.querySelector('[data-close]').onclick=()=>dialog.close()
 area.querySelector('[data-reset]').onclick=()=>{data[orientation()]={};render();desc.textContent=text('Posisi awal dipilih. Tekan Simpan.','Defaults restored. Press Save.')}
 area.querySelector('[data-save]').onclick=()=>{
   try{localStorage.setItem(key,JSON.stringify(data))}catch{desc.textContent=text('Penyimpanan tidak tersedia','Storage unavailable');return}
   dispatchEvent(new Event('gnw-layout'));dialog.close()
 }
}
