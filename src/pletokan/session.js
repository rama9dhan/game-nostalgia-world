import {records} from '../storage.js'
import { arenaControls } from "../../save-compat.js"
import * as T from 'three'
import {Duel,arsenal,forward,right,skills} from './duel.js'
import {cast,clear} from './floorplan.js'
import {buildHall} from './aula.js'
import {loadWeapons,flyer,glowMap} from './weapons.js'
import {effects} from './effects.js'
import {controls} from './controls.js'
import {hud} from './hud.js'
import {sound} from './sound.js'

function releaseGraph(scene){
 const freed=new Set()
 function once(r){
  if(!r||freed.has(r))return
  freed.add(r);r.dispose?.()
 }
 function texture(v){
  if(!v?.isTexture||freed.has(v))return
  v.image?.close?.()
  once(v)
 }
 scene.traverse(o=>{
  if(o.isInstancedMesh)once(o)
  once(o.shadow);once(o.geometry)
  for(const m of [o.material].flat()){
   if(!m||freed.has(m))continue
   Object.values(m).forEach(texture)
   for(const u of Object.values(m.uniforms||{}))texture(u.value)
   once(m)
  }
 })
 scene.clear()
}

export async function start(id,opt,done){
 const root=document.createElement('div')
 root.id='clash'
 const prefs={aim:1,auto:true}
 const key=arenaControls
 try{
  const p=JSON.parse(records.getItem(key))
  if(p&&p.aim>=.35&&p.aim<=2.5){prefs.aim=+p.aim;prefs.auto=p.auto!==false}
 }catch{}
 const touch=matchMedia('(pointer:coarse)').matches
 const renderer=new T.WebGLRenderer({antialias:opt.quality!=='low',powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.03
 const canvas=renderer.domElement
 root.append(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.055,95)
 const audio=sound(opt),controller=new AbortController()
 const on=(obj,ev,fn,capture=false)=>obj.addEventListener(ev,fn,{signal:controller.signal,capture})
 let frame,sim,ctrl,closed=false,won=false,mode='choose',kind=0,elapsed=0,acc=0,last=0
 const stats=new URLSearchParams(location.search).has('stats')?{}:null
 const finish=()=>{if(!closed){dispose();done(won)}}
 function dispose(){
  if(closed)return
  closed=true;cancelAnimationFrame(frame);controller.abort();ctrl?.release()
  audio.dispose();releaseGraph(scene)
  renderer.dispose();renderer.forceContextLoss();root.remove()
  if(stats)delete window.clashStats
 }
 const resize=()=>{
  const vv=window.visualViewport
  const w=Math.round(vv?.width||innerWidth),h=Math.round(vv?.height||innerHeight)
  if(!w||!h||closed||document.hidden)return
  root.style.width=w+'px';root.style.height=h+'px'
  root.style.left=(vv?.offsetLeft||0)+'px';root.style.top=(vv?.offsetTop||0)+'px'
  camera.aspect=w/h;camera.updateProjectionMatrix()
  const cap=opt.quality==='low'?.92:opt.quality==='high'?1.85:1.38
  renderer.setPixelRatio(Math.min(devicePixelRatio,cap,Math.sqrt((touch?1520000:2950000)/w/h)))
  renderer.setSize(w,h,false)
 }
 try{
  const templates=await loadWeapons(renderer)
  const tickHall=buildHall(scene,renderer,opt)
  const glow=glowMap(),fx=effects(scene,glow)
  const fighters=Array.from({length:9},(_,i)=>{
   const gun=flyer(templates[i===8?1:i%2],i===8?1:i%2,i>=4&&i<8?1:0,glow)
   scene.add(gun.root);gun.root.visible=false
   return gun
  })
  // 0..7 are units. Number 8 is the second selectable player body.
  const player=()=>fighters[kind?8:0]
  const ui=hud(root,touch,prefs)
  document.body.append(root)
  resize()
  for(const event of ['resize','orientationchange','pageshow','nostalgia-layout'])on(window,event,resize)
  if(window.visualViewport)on(visualViewport,'resize',resize)
  on(document,'visibilitychange',resize)
  on(root,'input',e=>{
   const el=e.target
   if(el.matches('[data-aim]')){
    prefs.aim=el.valueAsNumber;root.querySelector('output').textContent=Math.round(prefs.aim*100)+'%'
   }else if(el.matches('[data-auto]'))prefs.auto=c.auto=el.checked
   else return
   try{records.setItem(key,JSON.stringify(prefs))}catch{}
  })
  ctrl=controls(root,canvas,on,()=>mode==='play',command,touch,prefs)
  const {c}=ctrl
  const counters={}
  let lastHurt=-1,lastHit=-1
  function emit(type,a,b,n,how){
   if(stats)counters[type]=(counters[type]||0)+1
   const t=sim.time,me=sim.me
   if(type==='heal'){
    fx.burst(a.p,0)
    if(!a.i){ui.note('+'+Math.round(b)+' HP',t);audio.cue('pickup',me,me)}
    return
   }
   if(type==='impact'){fx.burst(a,b?0:n==='karet_gun'?1:4);return}
   if(type==='block'){
    fx.burst(a,1);audio.cue('block',b,me)
    if(!b.i)ui.note('DIPANTULKAN  ·  '+b.blocks,t)
    return
   }
   if(type==='hit'){
    if(!b.i){ui.hit(a,n,t);if(t-lastHit>.075){audio.cue('hit',me,me);lastHit=t}}
    if(!a.i)ui.attack(b.p,a.p,c.yaw,t)
    if(!a.i&&t-lastHurt>.12){audio.cue('hurt',me,me);lastHurt=t}
    return
   }
   if(type==='out'){fx.burst(a.p,2);ui.out(a,b,n,t)}
   if(type==='dash'||type==='spawn')fx.burst(a.p,3)
   if(!a.i){
    if(type==='spawn'){ui.note((kind!==a.kind?'Senjata baru · ':'Kembali · ')+arsenal[a.kind].short,t);kind=a.kind;c.yaw=a.yaw;c.pitch=a.pitch}
    if(type==='fire')ctrl.fired()
    const skill=['dash','shield','vortex'].indexOf(type)
    if(skill>=0)ui.note(skills[skill],t)
   }
   audio.cue(type,a,me)
  }
  const setMode=m=>{
   mode=m;last=performance.now();ctrl.release();document.activeElement?.blur()
   ui.show(m,m==='pause'?sim.nextKind??kind:kind,sim)
   if(m==='play')audio.play()
   else audio.pause()
  }
  function command(k){
   if(closed)return
   if(k==='exit')return finish()
   if(k==='choose'||k==='pause')return setMode(k)
   if(k==='gun0'||k==='gun1'){kind=Number(k.at(-1));ui.pick(kind);return}
   if(k==='switch'){
    sim.nextKind=1-(sim.nextKind??kind)
    ui.queued(sim.nextKind,kind)
    return
   }
   if(k==='start'){
    if(mode==='pause')kind=sim.nextKind??kind
    sim=new Duel(kind,emit);lastHit=lastHurt=-1
    c.yaw=0;c.pitch=0;acc=0
    fx.reset();ui.reset();fx.step(sim,0)
    setMode('play')
   }
   if(k==='resume')setMode('play')
  }
  const back=()=>mode==='play'?command('pause'):mode==='pause'?command('resume'):finish()
  const menu={i:0,p:new T.Vector3(),v:new T.Vector3(),reload:0,recoil:0,inv:0,roll:0,pitch:.17}
  const pos=new T.Vector3(),vec=new T.Vector3()
  const noFx={shots:[],walls:[],storms:[]}
  function preview(){
   fx.step(noFx,.1)
   fighters.forEach(g=>g.root.visible=false)
   const portrait=camera.aspect<=1
   camera.position.set(.35,5.8,12)
   camera.rotation.set(-.078,.03*Math.sin(elapsed*.26),0,'YXZ')
   camera.fov=54;camera.updateProjectionMatrix()
   const d=1.25/(Math.tan(camera.fov*Math.PI/360)*2*Math.min(portrait?.77*camera.aspect:.36*camera.aspect,.95))
   menu.p.set(0,portrait?.148*d:.02,-d)
   menu.p.x=portrait?0:.215*d*camera.aspect
   menu.p.applyQuaternion(camera.quaternion).add(camera.position)
   menu.yaw=-1.51+.31*Math.sin(elapsed*.78)
   menu.roll=.115*Math.sin(elapsed*1.09);menu.pitch=.16+.071*Math.cos(elapsed*.85)
   player().update(menu,elapsed)
  }
  let boom=3.55
  function chase(dt){
   const a=sim.me,n=forward(c.yaw,c.pitch),r=right(c.yaw),up=r.clone().cross(n)
   const offset=n.clone().multiplyScalar(-3.18).addScaledVector(r,camera.aspect<1?.34:.965).addScaledVector(up,.75)
   const len=offset.length()
   offset.normalize()
   const allowed=cast(a.p,offset,len,.19)
   boom=Math.min(allowed,T.MathUtils.damp(boom,allowed,10,dt))
   camera.position.copy(a.p).addScaledVector(offset,boom)
   camera.rotation.set(c.pitch+a.recoil*.006,-c.yaw,a.roll*.078,'YXZ')
   camera.fov=T.MathUtils.damp(camera.fov,(camera.aspect<1?74:58)+(a.dash?13:0)+a.recoil,13,dt)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   player().root.visible=!a.dead&&boom>1.55
   player().root.rotation.set(c.pitch+.085,-c.yaw-(camera.aspect<1?.07:.162),a.roll,'YXZ')
   // Centre-line ray converges to the muzzle ray. Small cone assists moving
   // targets only when both camera and gun have a clear line of sight.
   const origin=camera.position
   let nearest=cast(origin,n,70,.02),mag=c.auto?.116:.07,lock=null
   for(const b of sim.units){
    if(!b.team||b.dead||b.inv>.05)continue
    const d=vec.subVectors(b.p,origin).dot(n)
    if(d<.05||d>nearest+.3)continue
    const error=Math.max(0,vec.addScaledVector(n,-d).length()-.56)/d
    if(error>mag||!clear(a.p,b.p)||!clear(origin,b.p))continue
    mag=error;lock=b
   }
   c.lock=!!lock
   pos.copy(origin).addScaledVector(n,nearest)
   if(lock)pos.copy(lock.p).addScaledVector(lock.v,Math.min(.4,a.p.distanceTo(lock.p)/arsenal[kind].speed)*.76)
   c.aim=pos.clone().sub(a.p).normalize()
   if(c.aim.dot(n)<.26)c.aim=n
  }
  function loop(now){
   if(closed)return
   const dt=Math.max(0,Math.min(.116,(now-last)/1000));last=now
   if(mode==='play'||mode==='choose'){
    elapsed+=dt;tickHall(elapsed)
    if(mode==='choose')preview()
    else{
     ctrl.read(dt);chase(dt)
     acc+=dt
     while(acc>=1/90&&!sim.end){sim.step(1/90,c);acc-=1/90}
     fighters[kind?0:8].root.visible=false
     sim.units.forEach(a=>(a.i?fighters[a.i]:player()).update(a,sim.time))
     chase(0);fx.step(sim,dt)
     ui.tick(sim,camera,c.lock)
     if(sim.end){won||=sim.score[0]>sim.score[1];setMode('result')}
    }
    renderer.render(scene,camera)
   }
   if(stats){
    const a=sim?.me
    window.clashStats=Object.assign(stats,{mode,kind,auto:c.auto,aim:prefs.aim,aspect:camera.aspect,next:sim?.nextKind,meds:sim?.pickups.map(p=>p.wait),counters,audio:audio.status(),time:sim?.time,score:sim?.score,grounded:a?.grounded,hp:a?.hp,ammo:a?.ammo,kills:a?.kills,damage:a?.damage,cd:a?.cd,shots:sim?.shots.length,units:sim?.units.length,angle:[c.yaw,c.pitch],p:a?.p.toArray(),speed:a?.v.length(),lock:c.lock,storms:sim?.storms.length,shields:sim?.walls.length,calls:renderer.info.render.calls,tri:renderer.info.render.triangles})
   }
   frame=requestAnimationFrame(loop)
  }
  setMode('choose');loop(performance.now())
  return {back,finish,dispose}
 }catch(e){dispose();throw e}
}
