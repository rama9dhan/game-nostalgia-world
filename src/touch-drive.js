// One steering finger, with independent brake/drift/boost pointers.
export function touchDrive(host,keys,active,listen){
 let pointer=null,steer=0,cooldown=0,duration=0,auto=matchMedia('(pointer:coarse)').matches
 function aim(e){steer=e.clientX<innerWidth*.5?-1:1}
 function clear(){pointer=null;steer=0}
 listen(host,'pointerdown',e=>{
  if(!active()||e.target.closest('button,article')||pointer!==null)return
  pointer=e.pointerId
  if(e.pointerType==='touch')auto=true
  host.setPointerCapture(pointer);aim(e)
 })
 listen(host,'pointermove',e=>{if(e.pointerId===pointer)aim(e)})
 for(const k of ['lostpointercapture','pointerup','pointercancel'])
  listen(host,k,e=>{if(e.pointerId===pointer)clear()})
 listen(window,'blur',clear)
 return {
  get steer(){return steer},get auto(){return auto},get boost(){return duration},
  reset(){clear();cooldown=duration=0},
  tick(dt){
   if(!active()){clear();return}
   cooldown=Math.max(0,cooldown-dt);duration=Math.max(0,duration-dt)
   if(!cooldown&&keys.has('ShiftLeft')){cooldown=5.4;duration=1.45}
   const button=host.querySelector('[data-key="ShiftLeft"]')
   if(button){
    const s=duration?'Turbo!':cooldown?Math.ceil(cooldown)+' dtk':'Boost'
    if(button.textContent!==s)button.textContent=s
    button.setAttribute('aria-pressed',String(!!duration))
   }
  }
 }
}
