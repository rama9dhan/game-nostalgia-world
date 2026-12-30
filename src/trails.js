import {records} from './storage.js'
import {touchDrive} from './touch-drive.js'
import {traffic} from './traffic.js'
import * as T from 'three'
import {minibus} from './rides.js'
import {circuit} from './circuit.js'
import {cabinet} from './arcade-shell.js'
import {sling} from './sling.js'
import {disposeScene} from './village.js'
const {clamp,damp}=T.MathUtils
export function trail(id,opt,done){
 if(id==='ketapel')return sling(opt,done)
 const rules='Turunan Senen ke Blok M. Gas dengan W, arahkan dengan A dan D. Tahan Spasi saat belok untuk drift, lepas saat meter terisi untuk melesat. S mengerem. Di HP, gas otomatis. Sentuh sisi kiri atau kanan untuk belok. Boost dengan Shift.'
 const ui=cabinet(id,done,rules,[['KeyA','@left'],['KeyD','@right'],['KeyS','Rem'],['Space','Drift'],['KeyW','Gas'],['ShiftLeft','Boost']])
 ui.volume=opt.master
 const gl=new T.WebGLRenderer({canvas:ui.view,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.09,370)
 scene.background=new T.Color(0x292048)
 scene.fog=new T.Fog(scene.background,26,164)
 const sky=new T.Mesh(new T.SphereGeometry(267,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;void main(){float h=smoothstep(-.06,.48,normalize(v).y);gl_FragColor=vec4(mix('+('vec3(.27,.15,.37),vec3(.025,.027,.127)')+',h),1.);}' }))
 scene.add(sky)
 const sun=new T.DirectionalLight(0x9abeea,1.13)
 sun.position.set(-10,23,-8)
 scene.add(sun,new T.HemisphereLight(0xbbcaff,0xac629c,1.53))
 const track=circuit(scene),{point,place,L,side}=track
 const racers=Array.from({length:4},(_,i)=>minibus(scene,i))
 const me=racers[0],solve=traffic(racers,side),length=L*(1),timeKey='gnw:time:'+id+':1'
 const map=document.createElement('canvas')
 map.className='track11';map.width=304;map.height=230;ui.view.parentElement.appendChild(map)
 const a=map.getContext('2d')
 const bar=document.createElement('div');bar.className='charge11';bar.innerHTML='<i></i>';ui.view.after(bar)
 const rain=new T.BufferGeometry(),drops=new Float32Array(540*6)
 let spray=[]
 {
  for(let i=0;i<drops.length;i+=6){
   const x=36*Math.random()-18,y=18*Math.random(),z=45*Math.random()-22
   drops.set([x,y,z,x+.075,y-.58,z-.13],i)
  }
  rain.setAttribute('position',new T.BufferAttribute(drops,3))
  const shower=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xcdfaff,transparent:true,opacity:.23}))
  scene.add(shower)
  ui.shower=shower
  const fog=new T.SphereGeometry(1,6,4)
  for(let i=0;i<42;i++){
   const p=new T.Mesh(fog,new T.MeshBasicMaterial({color:0xb3cde5,transparent:true,depthWrite:false}))
   p.visible=false;scene.add(p);spray.push(p)
  }
 }
 const small=(s,d)=>{const p=point(s,d)
  return [152+p.x*2.36,197-164*s/L]}
 function minimap(){
  a.clearRect(0,0,304,230);a.beginPath()
  for(let j=0;j<=140;j++)a.lineTo(...small(j/140*L,0))
  a.strokeStyle='#ffffff79';a.lineWidth=10;a.stroke()
  for(let i=3;i>=0;i--){const r=racers[i];a.beginPath();a.arc(...small(Math.min(r.s,length),r.d),i?8:12,0,6.29);a.fillStyle=i?'#fd7c60':'#ffe05d';a.fill();a.strokeStyle='#fff';a.lineWidth=3;a.stroke()}
 }
 const pad=touchDrive(ui.view.parentElement,ui.keys,()=>ui.active,ui.listen)
 let time,sideV,turn,drift,boost,points,cd,trail
 ui.reset=()=>{
  pad.reset()
  time=sideV=turn=drift=boost=points=cd=trail=0
  racers.forEach((r,i)=>Object.assign(r,{d:(i-1.5)*(3.32),s:i*(2.7),v:0,y:0}))
 }
 ui.reset()
 const key=(a,b)=>ui.keys.has(a)||ui.keys.has(b)
 ui.render=(dt,t)=>{
  const width=innerWidth,height=innerHeight
  if(gl.domElement.clientWidth&&cam.aspect!==width/height||!gl.domElement.dataset.ready){
   gl.domElement.dataset.ready='1';gl.setPixelRatio(Math.min(devicePixelRatio,opt.quality==='low'?1:1.52))
   gl.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix()
  }
  pad.tick(dt)
  const go=pad.auto||key('KeyW','ArrowUp'),brake=key('KeyS','ArrowDown'),tap=key('Space')
  const steer=pad.steer||Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))
  time+=dt;boost=Math.max(pad.boost,boost-dt);cd=Math.max(0,cd-dt)
  const slide=tap&&me.v>9
  turn=damp(turn,steer,6,dt)
  if(slide&&steer)drift=Math.min(1,drift+dt*.68)
  if(!tap&&drift>.15){boost=drift*2.68;points+=Math.floor(drift*380);drift=0;ui.message('Drift berhasil!');ui.beep(620)}
  me.v=clamp(me.v+dt*(brake?-32:go?12:-3),0,33)
  const speedBonus=boost>0&&!brake?(13):0
  me.v+=speedBonus
  sideV=damp(sideV,turn*Math.min(me.v,9),slide?2.33:8,dt)
  // Curvature pushes the bus toward the outside guardrail. Countersteer
  // and release a charged drift on corner exit.
  const a1=point(me.s+1).yaw-point(me.s).yaw
  const curve=Math.atan2(Math.sin(a1),Math.cos(a1))
  const prev=me.s
  const count=Math.max(1,Math.ceil(dt*100))
  for(let j=0;j<count;j++){
   racers.forEach((r,i)=>{
    r.lean=i?Math.cos(time*.94+i)*.22:turn
    r.angle=-r.lean*(slide&&!i?.52:.105)
    if(i){
     r.v=Math.min(time*10,28.2+1.28*Math.sin(time*.92+i)+i*.55)
     r.dx=((i-2)*4.6+Math.sin(time*.94+i)*1.42-r.d)*2.36
    }else r.dx=sideV+curve*me.v*me.v*(slide?.079:.044)
   })
   const impact=solve(dt/count)
   if(impact&&!cd&&me.v>2){sideV*=-.37;me.v*=.79;cd=.41;ui.beep(impact===1?92:125)}
  }
  track.update(me.s,time,dt)
  racers.forEach((r,i)=>{
   const lean=r.lean
   place(r.root,r.s,r.d,r.y+.032)
   const slope=point(r.s+1).y-point(r.s).y
   r.root.rotateX(-Math.atan(slope))
   r.root.rotateY(-lean*(slide&&!i?.52:.105))
   r.root.rotateZ(lean*(.039))
   r.update(t,dt,r.v,-lean,r.y)
   if(!i)r.v=Math.max(0,r.v-speedBonus)
  })
  const dist=(11.42)*(cam.aspect<1?1.33:1),focus=point(me.s,me.d)
  const eye=point(me.s-dist,me.d*.85,(5.12)+me.y*.58)
  cam.position.copy(eye)
  cam.position.y+=cd*.135*Math.sin(131*t)
  cam.lookAt(point(me.s+(11),me.d*.78,(1.56)+me.y*.37))
  cam.rotateZ(-turn*(slide?.079:.029))
  sky.position.copy(cam.position)
  const fov=damp(cam.fov,boost?68:55,7,dt);cam.fov=fov;cam.updateProjectionMatrix()
  {
   ui.shower.position.copy(focus)
   for(let i=1;i<drops.length;i+=6){drops[i]=(drops[i]+18-dt*15)%18;drops[i+3]=drops[i]-.58}
   rain.attributes.position.needsUpdate=true
   if(me.v>5&&dt)for(const side of [-1,1]){
    const p=spray[trail++%spray.length];p.visible=true;p.position.copy(point(me.s-2.48,me.d+side,.35));p.userData.age=0;p.userData.size=slide?.81:.36
   }
   for(const p of spray)if(p.visible){
    const u=p.userData.age+=dt*2.93;p.position.y+=dt*.96
    p.scale.setScalar((.48+u)*p.userData.size);p.material.opacity=.24*(1-u);p.visible=u<1
   }
  }
  const rank=1+racers.slice(1).filter(r=>r.s>me.s).length
  const km=Math.round((me.s-prev)/Math.max(.0001,dt)*3.6)
  const progress=Math.min(100,Math.floor(100*me.s/L))+'%'
  ui.stats(rank+'/4   ·   '+progress+'   ·   '+km+' km/j   ·   '+time.toFixed(1)+' dtk',{s:me.s,y:me.y,rank,drift,boost,points,time,steer,auto:pad.auto,racers:racers.map(({s,d,width,length,limit})=>({s,d,width,length,limit}))})
  bar.firstChild.style.width=100*Math.min(1,Math.max(drift,boost/2.2))+'%'
  minimap()
  if(me.s>=length&&ui.active){
   const record=Math.min(time,Number(records.getItem(timeKey))||Infinity)
   records.setItem(timeKey,String(record))
   ui.end(true,'Posisi '+rank+' dari 4 &nbsp; / &nbsp; '+time.toFixed(2)+' dtk<br>Tercepat '+record.toFixed(2)+' dtk',Math.max(0,Math.floor(5500-time*60))+points+500*(4-rank))
  }
  gl.render(scene,cam)
 }
 ui.release=()=>{disposeScene(scene);gl.dispose();gl.forceContextLoss()}
 ui.run()
 return ui
}
