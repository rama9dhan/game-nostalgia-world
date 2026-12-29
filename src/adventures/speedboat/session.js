import {jet} from './hull.js'
import {playerActor,preloadPlayer} from '../../player.js'
import {symbol} from '../../vectors.js'
import {touchDrive} from '../../touch-drive.js'
import * as T from 'three'
import {disposeScene,mesh,tex} from '../../village.js'
import {sea,swell} from './ocean.js'

const {sin,cos,PI,atan2,hypot}=Math
const clamp=T.MathUtils.clamp
const path=Array.from({length:18},(_,i)=>{
 const a=i*PI/9
 return [64*cos(a)+10*sin(2*a),48*sin(a)]
})
const angle=(a,b)=>atan2(b[0]-a[0],b[1]-a[1])
function ribbon(scene){
 const length=38,trail=[],points=new T.BufferAttribute(new Float32Array(length*9),3)
 const colors=new T.BufferAttribute(new Float32Array(length*12),4),idx=[]
 for(let i=0;i<length-1;i++)for(let j=0;j<2;j++){
  const a=i*3+j;idx.push(a,a+1,a+3,a+1,a+4,a+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',points);g.setAttribute('color',colors);g.setIndex(idx)
 const wake=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2}))
 wake.frustumCulled=false;scene.add(wake)
 return (o,t,k)=>{
  trail.unshift([o.x-sin(o.a)*1.6,o.z-cos(o.a)*1.6,o.a])
  if(trail.length>length)trail.pop()
  for(let i=0;i<trail.length;i++){
   const [x,z,a]=trail[i],u=i/length
   for(let j=-1;j<=1;j++){
    const offset=j*(.68+u*2.25+.11*sin(i*2+t*9)),px=x+cos(a)*offset,pz=z-sin(a)*offset
    points.setXYZ(i*3+j+1,px,swell(px,pz,t,k)+.095,pz)
    colors.setXYZW(i*3+j+1,.79,.97,1,(1-u)*Math.min(1,o.v/11)*(j===0?.19:.86))
   }
  }
  g.setDrawRange(0,Math.max(0,trail.length-1)*12)
  points.needsUpdate=colors.needsUpdate=true
 }
}
export function speedboat(opt,done){
 const el=document.createElement('section')
 el.id='regatta';document.body.append(el)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(61,1,.1,330)
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.toneMapping=T.ACESFilmicToneMapping
 el.append(renderer.domElement)
 const panel=document.createElement('div');panel.className='raceUI';el.append(panel)
 const sky=new T.HemisphereLight(0xfff4dd,0x608396,2.1),sun=new T.DirectionalLight(0xffecbd,2)
 sun.position.set(-30,22,-12);scene.add(sky,sun)
 const water=sea(scene),socket=new T.Group()
 socket.position.set(0,.72,-.32)
 const dome=new T.Mesh(new T.SphereGeometry(240,48,24),new T.ShaderMaterial({
  side:1,depthWrite:false,uniforms:{top:{value:new T.Color()},edge:{value:new T.Color()}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 top,edge;
  void main(){
   vec3 d=normalize(v);float h=max(0.,d.y);vec2 p=d.xz/(h+.07);
   float a=sin(p.x*4.+sin(p.y*6.))+sin(p.y*3.4+cos(p.x*2.3))+.44*cos(p.x*10.+sin(p.y*11.));
   vec3 c=mix(edge,top,smoothstep(0.,.69,h));
   c=mix(c,edge*1.33,smoothstep(.6,1.9,a)*.7*smoothstep(.01,.16,h));
   c+=vec3(1.,.87,.62)*pow(max(0.,dot(d,normalize(vec3(-.8,.31,-.25)))),520.);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(dome)
 let mode='menu',time=['evening','night'].includes(opt.timeOfDay)?opt.timeOfDay:'morning',k=.64,drops=true
 let t=0,last=performance.now(),clock=0,frame,closed=false,ready=false,won=false,zoom=0
 const keys=new Set(),fleet=[],buoys=[]
 const ink=['#ff7341','#39cce9','#ffdc48','#82efb8']
 const sprayGeo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(420*3),3)
 sprayGeo.setAttribute('position',xyz)
 const spray=new T.Points(sprayGeo,new T.PointsMaterial({color:0xe5fbff,transparent:true,opacity:.76,size:.12,depthWrite:false,map:tex((c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  g.addColorStop(0,'white');g.addColorStop(1,'#fff0')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },32,32)}))
 spray.frustumCulled=false;scene.add(spray)
 let rider
 const races=preloadPlayer()
 function lights(){
  const night=time==='night',gold=time==='evening'
  sky.intensity=night?.55:1.95;sun.intensity=night?.59:2.2
  sun.color.setHex(night?0xa0cfff:gold?0xff9853:0xffedbc)
  const u=dome.material.uniforms
  u.top.value.setHex(night?0x03132f:gold?0x73649d:0x3886cf)
  u.edge.value.setHex(night?0x324b72:gold?0xffbc78:0xe2f2fa)
  scene.fog=new T.FogExp2(u.edge.value,night?.009:.005)
 }
 function gate(i){
  const [x,z]=path[i],a=angle(path[(i+17)%18],path[(i+1)%18])
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;scene.add(g)
  for(const s of [-1,1]){
   mesh(g,new T.CylinderGeometry(.24,.68,1.8,12),0xed4d12,s*7,.75,0)
   mesh(g,new T.CylinderGeometry(.44,.51,.32,12),0xfff5c8,s*7,.79,0)
   mesh(g,new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:0xffea84}),s*7,1.75,0)
  }
  const pointer=new T.Group();g.add(pointer)
  for(const s of [-1,1])mesh(pointer,new T.BoxGeometry(1.9,.4,.4),new T.MeshBasicMaterial({color:0xffe575}),.66*s,0,0).rotation.z=s*.62
  buoys.push({g,pointer})
 }
 path.forEach((_,i)=>gate(i))
 function reset(){
  fleet.forEach((o,i)=>{
   Object.assign(o,{x:64+(i-1.5)*2.85,z:-6-i%2*3,v:0,a:0,count:0,roll:0,vy:0,y:0,air:0})
  })
  clock=-3;zoom=0;keys.clear();pad.reset()
 }
 const ctl=new AbortController(),listen=(event,fn)=>addEventListener(event,fn,{signal:ctl.signal})
 const pad=touchDrive(el,keys,()=>mode==='race'&&clock>=0,(o,k,fn)=>o.addEventListener(k,fn,{signal:ctl.signal}))
 function menu(){
  mode='menu';lights()
  const picks=(list,key,v)=>list.map(([id,l])=>'<button data-'+key+'="'+id+'" aria-pressed="'+(id===v)+'" >'+symbol(key==='sky'?id:'waves')+l+'</button>').join('')
  panel.innerHTML=`<article><small>DERMAGA PANTAI　 /　 02 LAP</small><h1>Teluk Melati</h1><p>Lewati gerbang pelampung jingga. Ikuti panah kuning untuk menang.</p>
  <nav>${picks([['morning','Pagi'],['evening','Sore'],['night','Malam']],'sky',time)}</nav>
  <nav>${picks([[.64,'Klasik'],[1.35,'Sedang'],[2.55,'Ombak besar']],'wave',k)}</nav>
  <button data-drops aria-pressed="${drops}">Tetes di lensa · ${drops?'Ya':'Tidak'}</button>
  <p>W / ↑ Gas　 A D / ← → Belok　 S / ↓ Rem · Shift Boost · HP gas otomatis, sentuh sisi layar untuk belok</p>
  <button data-go class="raceGo" ${ready?'':'disabled'}>${ready?'Mulai balapan':'Menyiapkan kapal…'}</button><button data-exit>Kembali</button></article>`
 }
 function race(){
  mode='race'
  panel.innerHTML=`<div class="splash"></div><div class="raceHead"><b></b><button data-pause aria-label="Jeda">${symbol('pause')}</button></div><strong class="turn"></strong><div class="mapboat"><canvas width="210" height="170"></canvas></div><div class="knots"></div>
  <div class="gas"><button data-key="KeyA" aria-label="Kiri">${symbol('left')}</button><button data-key="KeyD" aria-label="Kanan">${symbol('right')}</button><i></i><button data-key="KeyS">Rem</button><button data-key="KeyW">Gas</button><button data-key="ShiftLeft">Boost</button></div>`
  if(drops)for(let i=0;i<14;i++){
    const drop=document.createElement('i')
    drop.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*90+'%;animation-delay:-'+i*.3+'s;width:'+(6+Math.random()*17)+'px'
    panel.firstChild.append(drop)
  }
 }
 function pause(){
  if(mode!=='race')return
  keys.clear();mode='pause'
  panel.innerHTML='<article><h1>Jeda</h1><button data-resume>Lanjutkan</button><button data-return>Ulang</button><button data-exit>Ke dermaga</button></article>'
 }
 function end(rank){
  mode='end';won||=rank===1
  const key='gnw:speedboat:'+k
  let best=clock
  try{best=Math.min(clock,Number(localStorage.getItem(key))||Infinity);localStorage.setItem(key,best)}catch{}
  panel.innerHTML=`<article><small>GARIS FINIS</small><h1>Posisi ${rank} / 4</h1><p>${clock.toFixed(2)} detik　•　Terbaik ${best.toFixed(2)} detik</p><button data-return>Balap lagi</button><button data-exit>Ke dermaga</button></article>`
 }
 function step(o,i,dt){
  const [x,z]=path[o.count%18]
  const d=hypot(x-o.x,z-o.z)
  let diff=angle([o.x,o.z],[x,z])-o.a
  diff=atan2(sin(diff),cos(diff))
  const key=(a,b)=>+(keys.has(a)||keys.has(b))
  let steer=i?clamp(diff*1.9,-1,1):key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')
  // +Z forward means screen right is -X.
  if(!i)steer=-(pad.steer||steer)
  const target=i?Math.max(4,16.4+i*1.7-Math.abs(diff)*11): key('KeyS','ArrowDown')?-5:pad.boost?45:pad.auto||key('KeyW','ArrowUp')?32:0
  o.v=T.MathUtils.damp(o.v,target,target<o.v?1.3:.69,dt)
  o.a+=steer*dt*(.72+Math.min(1,Math.abs(o.v)/11)*.78)
  o.roll=T.MathUtils.damp(o.roll,-steer*.32,6,dt)
  o.x+=sin(o.a)*o.v*dt;o.z+=cos(o.a)*o.v*dt
  if(d<7.1&&o.count<36)o.count++
  if(hypot(o.x/14,o.z/12)<1||Math.abs(o.x)>87||Math.abs(o.z)>70){
   const last=path[(o.count+17)%18]
   o.x=last[0];o.z=last[1];o.a=angle(last,[x,z]);o.v=0
  }
 }
 function ui(o,rank){
  const [x,z]=path[o.count%18],diff=angle([o.x,o.z],[x,z])-o.a
  const c=panel.querySelector('canvas').getContext('2d')
  c.clearRect(0,0,210,170);c.save();c.translate(105,85);c.scale(-1.3,-1.3);c.beginPath()
  for(const [x,z] of path)c.lineTo(x,z)
  c.closePath();c.lineWidth=4;c.strokeStyle='#fff8';c.stroke()
  for(const [a,b,col,r] of [[x,z,'#fff',7],...fleet.map((f,i)=>[f.x,f.z,ink[i],i?3:5])]){
   c.beginPath();c.arc(a,b,r,0,PI*2);c.fillStyle=col;c.fill()
  }
  c.restore()
  panel.querySelector('.turn').innerHTML=clock<0?Math.ceil(-clock):'<span style="transform:rotate('+(-diff)+'rad)">'+symbol('up')+'</span> '+Math.round(hypot(o.x-x,o.z-z))+' m'
  panel.querySelector('b').textContent=rank+'/4　 •　Lap '+Math.min(2,1+Math.floor(o.count/18))+'/2　 •　'+Math.max(0,clock).toFixed(1)+' s'
  panel.querySelector('.knots').innerHTML=Math.round(Math.max(0,o.v)*3.6)+' <small>km/j</small>'
  panel.firstChild.style.opacity=drops?clamp((o.v-12)*.042+o.air,0,.82):0
 }
 function loop(now){
  if(closed)return
  const dt=Math.min(.08,(now-last)/1000);last=now
  if(mode!=='pause')t+=dt
  if(mode==='race')clock+=dt
  pad.tick(dt)
  const hero=fleet[0]
  water(t,time,k)
  for(const [i,o] of fleet.entries()){
   if(mode==='race'&&clock>=0&&o.count<36)step(o,i,dt)
   const h=swell(o.x,o.z,t,k),s=sin(o.a),c=cos(o.a)
   const slope=(swell(o.x+s,o.z+c,t,k)-swell(o.x-s,o.z-c,t,k))/2
   if(mode!=='pause'){
    o.vy-=dt*18;o.y+=o.vy*dt
    if(o.y<=h||k<1){o.y=h;o.vy=clamp(slope*o.v*.58,-4,5.4)}
   }
   o.air=Math.max(0,o.y-h)
   o.body.userData.bar.rotation.z=o.roll*.76
   o.body.position.set(o.x,o.y-.19,o.z)
   o.body.rotation.set(-Math.atan(slope)*.67-.035,o.a,o.roll+.035*sin(t*4+i),'YXZ')
   if(!i&&rider&&rider.root.parent){
     rider.root.rotation.set(.05,0,0)
     rider.animate(t,dt,0,0,{sit:true,handle:o.body.userData.bar,drive:{turn:-o.roll*2},night:time==='night'?1:0})

   }
   if(mode!=='pause')o.wake(o,t,k)
  }
  for(const [i,{g,pointer}] of buoys.entries()){
   g.position.y=swell(g.position.x,g.position.z,t,k)
   pointer.visible=i===hero.count%18;pointer.position.y=3+.29*sin(t*4)
  }
  spray.visible=hero.v>3
  for(let i=0;i<420;i++){
   const u=(t*1.8+i*.0777)%1,side=(i%2?1:-1)*(.57+u*(1.6+.45*sin(i))),z=-.7-u*hero.v*.45
   xyz.setXYZ(i,hero.x+cos(hero.a)*side+sin(hero.a)*z,hero.y+u*(1-u)*(3+2.7*cos(i)),hero.z+cos(hero.a)*z-sin(hero.a)*side)
  }
  xyz.needsUpdate=true
  const a=hero.a+(mode==='menu'?1.8+.34*sin(t*.4):0)
  zoom=T.MathUtils.damp(zoom,hero.v*.09,4,dt)
  cam.position.set(hero.x-sin(a)*(7+zoom),2.79+hero.y*.46+zoom*.24,hero.z-cos(a)*(7+zoom))
  cam.lookAt(hero.x+sin(a)*6,1.22+hero.y*.32,hero.z+cos(a)*6)
  dome.position.copy(cam.position)
  if(mode==='race'){
   const score=o=>{const [x,z]=path[o.count%18];return o.count*100-hypot(x-o.x,z-o.z)}
   const rank=1+fleet.slice(1).filter(o=>o.count>=36||score(o)>score(hero)).length
   ui(hero,rank)
   if(hero.count>=36)end(rank)
  }
  renderer.render(scene,cam)
  if(location.search.includes('stats'))window.boatStats={steer:pad.steer,boost:pad.boost,auto:pad.auto,mode,k,time,clock,boats:fleet.length,riders:socket.children.length,...Object.fromEntries(['x','z','a','count','v'].map(p=>[p,hero[p]])),gate:path[hero.count%18]}
  frame=requestAnimationFrame(loop)
 }
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.85));renderer.setSize(innerWidth,innerHeight)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 }

 listen('resize',resize);listen('blur',pause)
 listen('keydown',e=>{if(mode==='race')keys.add(e.code)})
 listen('keyup',e=>keys.delete(e.code))
 panel.onpointerdown=e=>{
  const b=e.target.closest('[data-key]')
  if(b){b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
 }
 panel.onlostpointercapture=panel.onpointerup=panel.onpointercancel=e=>keys.delete(e.target.dataset.key)
 panel.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(d.key)return
  if('exit'in d)return finish()
  if('pause'in d)return pause()
  if('go'in d){reset();return race()}
  if('resume'in d)return race()
  if('return'in d)reset()
  if(d.sky)time=d.sky
  if(d.wave)k=+d.wave
  if('drops'in d)drops=!drops
  menu()
 }
 function finish(){
  if(closed)return
  closed=true;cancelAnimationFrame(frame);ctl.abort();rider?.dispose();socket.clear();disposeScene(scene);renderer.dispose();el.remove();delete window.boatStats;done(won)
 }
 resize();menu()
 races.then(()=>{
  if(closed)return
  ink.forEach((color,i)=>{
   const body=new T.Group();scene.add(body)
   const hull=jet(body,ink[i])
   body.userData.bar=hull.userData.handle
   if(!i){
    body.add(socket)
    socket.position.set(0,.045,-.336)
    rider=playerActor(socket,opt.avatar)
    rider.contact.visible=false
    rider.root.scale.setScalar(1.19)
    rider.animate(0,.55,0,0,{sit:true,handle:hull.userData.handle,drive:{turn:0}})
   }
   fleet.push({body,wake:ribbon(scene)})
  })
  ready=true;reset();menu();frame=requestAnimationFrame(loop)
 }).catch(e=>{panel.innerHTML='<article>Gagal memuat perahu. <button data-exit>Kembali</button></article>';console.error(e)})
 return {finish,back(){mode==='race'?pause():mode==='pause'?race():finish()},
  mountPlayerRider(characterModel,seatOffset=[0,.72,-.32]){
   socket.clear();socket.position.fromArray(seatOffset)
   if(characterModel)socket.add(characterModel)
   return socket
  }}
}
