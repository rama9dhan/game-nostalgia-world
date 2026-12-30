import * as T from 'three'
import {seabed,rock} from './shoal.js'
import {beach} from './island.js'
import {tr} from './island-language.js'
import {symbol} from './vectors.js'
const {damp,clamp,smoothstep:ss}=T.MathUtils
const {hypot,atan2,sin,cos}=Math
export function heights(hud,free,floorY,solids,activate){
 const el=document.createElement('div')
 el.id='heights'
 const button=(key,face)=>'<button type="button" class="heightBtn" data-height="'+key+'">'+face+'</button>'
 const prop='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M16 14v9m-7 4c2-7 12-7 14 0ZM14 10C2 2-3 15 14 12m4 0c12 8 17-5 0-2"/><circle cx="16" cy="11" r="2"/></svg>'
 el.innerHTML=button('switch',prop+'<span></span>')+button('up',symbol('up'))+button('down',symbol('up'))+'<output></output>'
 hud.append(el)
 const [mode,up,down,meter]=el.children
 const keys=new Set()
 for(const b of [up,down]){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b)
 }
 mode.onclick=e=>{e.stopPropagation();activate()}
 const state={
   flight:null,dive:null,reset(){keys.clear();state.flight=state.dive=null},
   get busy(){return !!(state.flight||state.dive)},
   get wet(){return state.dive?.y>.159},
   get axis(){return Number(keys.has('Space')||keys.has(up))-Number(keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has(down))},
   clear:()=>keys.clear(),
   key(e){
    if(e.code==='KeyT'){if(!e.repeat)activate();return true}
    if(!state.busy)return false
    if(['Space','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();keys.add(e.code);return true}
    return false
   },
   display(water,hide){
    el.hidden=hide
    if(hide)return
    const f=state.flight,d=state.dive
    const label=f?tr('Mendarat','Land'):d?tr('Permukaan','Surface'):water?tr('Selam','Dive'):tr('Baling-Baling','Copter')
    const key=label+!!f+!!d
    if(el.dataset.state!==key){
     mode.innerHTML=(d?symbol("up"):water?symbol("waves"):prop)
     mode.title=(f||water?label:tr('Baling-Baling Bambu','Bamboo Copter'))+' (T)'
     mode.setAttribute('aria-label',mode.title)
     el.dataset.state=key
     el.classList.toggle('swimmer',!!water&&!d)
     up.title=up.ariaLabel=tr('Naik','Up');down.title=down.ariaLabel=tr('Turun','Down')
     up.hidden=down.hidden=meter.hidden=!state.busy
     el.classList.toggle('vertical',state.busy)
    }
    if(state.busy)meter.value=(d?-d.y:f.y).toFixed(1)+' m'
   },
   launch(x,z,yaw){
    keys.clear()
    const floor=floorY(x,z)
    state.flight={x,z,y:floor,yaw,safe:{x,z,yaw},base:floor,target:Math.max(6.85,floor+5.46),vx:0,vz:0,vy:0,lean:0,lag:0,weight:0,bank:0,bankV:0,rpm:0,spin:0,age:0,press:0}
   },
   land(){
    const f=state.flight
    if(!f||f.settle)return
    // Search for clear ground outside roofs, rails, parked vehicles and water.
    let goal
    search:for(let ring=0;ring<=32;ring++){
      for(let j=0;j<(ring?32:1);j++){
       const x=f.x+ring*.26*sin(j*Math.PI/16),z=f.z+ring*.26*cos(j*Math.PI/16)
       const water=beach(x,z)<-.22
       if(!water&&free(x,z)&&roof(x,z)<.3){goal={x,z};break search}
      }
    }
    f.goal=goal||{...f.safe}
   },
   fly(dx,dz,dt,t){
    const f=state.flight,goal=f.goal
    f.age+=dt
    if(f.settle){
      const k=clamp((f.settle+=dt)/.54,0,1)
      f.press=.83*Math.sin(Math.PI*Math.sqrt(k));f.y=f.base
      f.weight*=Math.exp(-14*dt)
      f.rpm=1-ss(k,0,1);f.spin+=56*f.rpm*dt
      if(k>=1)state.flight=null
      return f
    }
    const climb=state.axis
    if(climb&&!goal&&f.age>.39){
     if(climb<0&&f.target<1.48)state.land()
     f.target=clamp(f.target+climb*7.5*dt,1.25,40)
    }
    const ready=ss(f.age,.29,1.04)
    const press=1-ss(f.age,.21,.55)
    f.press=Math.sin(ss(f.age,0,.51)*Math.PI)
    f.rpm=ss(f.age,0,.48);f.spin+=dt*(55+8*f.lean)*f.rpm
    const distance=goal?hypot(goal.x-f.x,goal.z-f.z):0
    if(goal){
      const v=Math.min(4.8,2.8*distance)/(distance||1)
      dx=(goal.x-f.x)*v;dz=(goal.z-f.z)*v
    }else{
      const q=Math.min(9,hypot(dx,dz)*3.1)*ready/(hypot(dx,dz)||1)
      dx*=q;dz*=q
    }
    f.vx=damp(f.vx,dx,goal?8:4.1,dt);f.vz=damp(f.vz,dz,goal?8:4.1,dt)
    const run=hypot(f.vx,f.vz),turn=run>.12?atan2(f.vx,f.vz)-f.yaw:0
    const angle=atan2(sin(turn),cos(turn))
    f.yaw+=angle*(1-Math.exp(-6.4*dt))
    f.bankV+=dt*(72*(clamp(angle,-.6,.6)*ss(run,.1,4)-f.bank)-11*f.bankV)
    f.bank+=f.bankV*dt
    f.lean=damp(f.lean,run/9,5.4,dt);f.lag=damp(f.lag,f.lean,3.1,dt)
    const X=f.x+dt*f.vx,Z=f.z+dt*f.vz
    const near=roof(X,Z),ahead=roof(f.x+f.vx*.46,f.z+f.vz*.46)
    if(near<=f.y+.001||goal&&distance<.07){
     if(beach(X,f.z)>-19.84)f.x=X
     if(beach(f.x,Z)>-19.84)f.z=Z
    }
    if(near<.26&&beach(f.x,f.z)>-.22&&free(f.x,f.z)){f.safe.x=f.x;f.safe.z=f.z;f.safe.yaw=f.yaw}
    const ground=goal?floorY(goal.x,goal.z):0
    const low=goal&&distance<.093
    const target=low?ground-.043:Math.max(near,ahead,goal?6.8:f.target)+.098*sin(t*2.82)
    f.vy=damp(f.vy,clamp((target-f.y)*3.4,-8,8.6),6.9,dt)
    f.y=clamp(f.y+f.vy*dt*(1-press),-.18,40.27)
    if(f.age<.39)f.y=f.base
    const surface=floorY(f.x,f.z)
     f.y=Math.max(f.y,surface,(!low&&f.age>.46&&f.y>=roof(f.x,f.z)-.09)?roof(f.x,f.z):surface)
     if(low){f.x=goal.x;f.z=goal.z;f.vx=f.vz=0}
     f.weight=ss(f.y-f.base,.02,1.15)
    if(low&&f.y<=ground+.032){f.y=f.base=ground;f.settle=.001}
    return f
   },
   submerge(){keys.clear();state.dive={target:4.36,y:0,bank:0,pitch:0,vy:0}},
   diveStep(x,z,yaw,dt,swimming){
    const d=state.dive
    if(!d)return
    if(!swimming||beach(x,z)>-.19){state.dive=null;return}
    const dir=state.axis
    if(dir&&!d.exit){
      d.target=clamp(d.target-dir*3.15*dt,.12,6.47)
      if(d.target<.38&&dir>0)d.exit=true
    }
    // Reduce head depth on the way up the shallow shelf.
    // Both heels trail behind the hips during the flutter kick. Test the sand
    // beneath the rest of the body, including the rising side of the slope.
    let limit=Math.max(.04,-Math.max(seabed(x,z),seabed(x+.57,z),seabed(x-.57,z),seabed(x,z+.57),seabed(x,z-.57))-1.46)
    while(limit>.1&&rock(x,z,-limit-.86,.54))limit-=.12
    const target=d.exit?0:Math.min(d.target,limit)
    d.vy=damp(d.vy,clamp((target-d.y)*4.5,-3.79,3.79),8.3,dt)
    d.y=clamp(d.y+d.vy*dt,0,Math.min(limit,6.54))
    const delta=yaw-(d.prev??yaw);d.prev=yaw
    d.pitch=damp(d.pitch,clamp(d.vy*.153,-.69,.69),5.2,dt)
    d.bank=damp(d.bank,clamp(atan2(sin(delta),cos(delta))/dt*.18,-.5,.5),4.9,dt)
    if(d.exit&&d.y<.035)state.dive=null
   }
 }
 function roof(x,z){
  let h=0
  for(const b of solids)if(x>b.min.x-.16&&x<b.max.x+.16&&z>b.min.z-.16&&z<b.max.z+.16)h=Math.max(h,b.max.y+.34)
  for(const [px,pz,r] of solids.poles||[])if((px-x)**2+(pz-z)**2<(r+.17)**2)h=Math.max(h,6.5)
  return h
 }
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',state.clear)
 return state
}