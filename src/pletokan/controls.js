import {MathUtils as M} from 'three'

export function controls(root,canvas,on,playing,command,touch,prefs){
 const c={yaw:0,pitch:0,auto:touch&&prefs.auto,skills:[],fire:false,lock:false}
 const held=new Set(),pointers=new Map(),stick=root.querySelector('.pc-stick i')
 let x=0,z=0,click=false,locked=false
 const enableTouch=()=>{c.auto=prefs.auto;root.classList.add('mobile')}
 const steer=(dx,dy,touch)=>{
  const k=prefs.aim*(touch?3.4/Math.max(480,root.clientWidth):.0028)
  c.yaw+=dx*k
  c.pitch=M.clamp(c.pitch-dy*k,-1.35,1.35)
 }
 const release=()=>{
  pointers.clear();held.clear();x=z=0;click=false
  stick.style.transform='';c.skills.length=0;c.reload=c.fire=false
  if(document.pointerLockElement===canvas){locked=false;document.exitPointerLock()}
 }
 const keys=['KeyW','KeyS','KeyA','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyR','KeyQ','KeyE','KeyF','KeyP','ArrowRight','ArrowLeft','ArrowUp','ArrowDown']
 on(window,'keydown',e=>{
  if(!playing()||!keys.includes(e.code))return
  if(c.auto&&e.code.startsWith('Key')){c.auto=false;root.classList.remove('mobile')}
  e.preventDefault();e.stopImmediatePropagation()
  held.add(e.code)
  if(e.repeat)return
  const s=['KeyQ','KeyE','KeyF'].indexOf(e.code)
  if(s>=0)c.skills.push(s)
  if(e.code==='KeyR')c.reload=true
  if(e.code==='KeyP')command('pause')
 },true)
 on(window,'keyup',e=>held.delete(e.code),true)
 on(root,'click',e=>{
  const el=e.target.closest('[data-go]')
  if(el)command(el.dataset.go)
 })
 on(root,'contextmenu',e=>e.preventDefault())
 const drag=(p,e)=>{
  if(p.type==='stick'){
   const dx=e.clientX-p.x,dy=e.clientY-p.y,mag=Math.max(p.radius,Math.hypot(dx,dy))
   x=dx/mag;z=-dy/mag
   stick.style.transform='translate('+x*p.radius+'px,'+(-z*p.radius)+'px)'
  }
  if(p.type==='aim'){
   steer(e.clientX-p.x,e.clientY-p.y,true)
   p.x=e.clientX;p.y=e.clientY
  }
 }
 on(root,'pointerdown',e=>{
  if(!playing()||e.button!==0||e.target.closest('[data-go]'))return
  const finger=e.pointerType!=='mouse'
  if(finger)enableTouch()
  const el=e.target.closest('[data-hold],[data-skill]')
  if(el?.hasAttribute('data-skill')){c.skills.push(+el.dataset.skill);return}
  const type=el?.dataset.hold||(finger?'aim':'fire')
  if(type==='reload'){c.reload=true;return}
  if(type==='fire'){
   click=true
   if(!finger&&e.target===canvas&&!locked&&canvas.requestPointerLock){
    try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
   }
  }
  const p={type,x:e.clientX,y:e.clientY}
  if(type==='stick'){
   const r=el.getBoundingClientRect()
   p.x=r.x+r.width/2;p.y=r.y+r.height/2;p.radius=r.width*.3
  }
  pointers.set(e.pointerId,p)
  if(finger)e.target.setPointerCapture?.(e.pointerId)
  drag(p,e)
 })
 on(document,'pointerlockchange',()=>{
  const prev=locked
  locked=document.pointerLockElement===canvas
  if(prev&&!locked&&playing())command('pause')
 })
 on(document,'mousemove',e=>{
  if(playing()&&(locked||e.target===canvas)&&!e.sourceCapabilities?.firesTouchEvents&&Math.abs(e.movementX)+Math.abs(e.movementY)<innerWidth*.55)
   steer(e.movementX,e.movementY,false)
 })
 on(root,'pointermove',e=>{
  const p=pointers.get(e.pointerId)
  if(p)drag(p,e)
 })
 function up(e){
  if(pointers.get(e.pointerId)?.type==='stick'){x=z=0;stick.style.transform=''}
  pointers.delete(e.pointerId)
 }
 for(const type of ['pointerup','pointercancel'])on(window,type,up,true)
 on(window,'blur',()=>{if(playing())command('pause')})
 on(document,'visibilitychange',()=>{if(document.hidden&&playing())command('pause')})
 const key=k=>Number(held.has(k))
 const has=name=>Array.from(pointers.values()).some(p=>p.type===name)
 function read(dt){
  c.side=key('KeyD')-key('KeyA')+x
  c.forward=key('KeyW')-key('KeyS')+z
  c.lift=Number(held.has('Space')||has('up'))-Number(held.has('ShiftLeft')||held.has('ShiftRight')||held.has('ControlLeft')||held.has('ControlRight')||has('down'))
  steer((key('ArrowRight')-key('ArrowLeft'))*dt*796,(key('ArrowDown')-key('ArrowUp'))*dt*706,false)
  c.fire=click||has('fire')
 }
 return {c,release,read,fired(){click=false}}
}
