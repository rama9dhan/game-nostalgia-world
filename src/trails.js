import * as T from 'three'
import {minibus,cycle} from './rides.js'
import {circuit} from './circuit.js'
import {cabinet} from './arcade-shell.js'
import {sling} from './sling.js'
import {disposeScene} from './village.js'
const {clamp,damp}=T.MathUtils
export function trail(id,opt,done){
 if(id==='ketapel')return sling(opt,done)
 const city=id==='metro'
 const rules=city?'Turunan Senen ke Blok M. Gas dengan W, arahkan dengan A dan D. Tahan Spasi saat belok untuk drift, lepas saat meter terisi untuk melesat. S mengerem.':'Dua putaran. W untuk kayuh, A dan D pindah jalur, S mengerem. Ambil Es Mambo dan tekan Spasi untuk melompati polisi tidur dan ayam.'
 const ui=cabinet(id,done,rules,[['KeyA','@left'],['KeyD','@right'],['KeyS','Rem'],['Space',city?'Drift':'@jump'],['KeyW',city?'Gas':'Kayuh']])
 ui.volume=opt.master
 const gl=new T.WebGLRenderer({canvas:ui.view,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.09,370)
 scene.background=new T.Color(city?0x292048:0xffebc8)
 scene.fog=new T.Fog(scene.background,city?26:38,city?164:102)
 const sky=new T.Mesh(new T.SphereGeometry(267,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;void main(){float h=smoothstep(-.06,.48,normalize(v).y);gl_FragColor=vec4(mix('+(city?'vec3(.27,.15,.37),vec3(.025,.027,.127)':'vec3(1.,.931,.786),vec3(.32,.76,.97)')+',h),1.);}' }))
 scene.add(sky)
 const sun=new T.DirectionalLight(city?0x9abeea:0xffdda9,city?1.13:2.13)
 sun.position.set(-10,23,-8)
 scene.add(sun,new T.HemisphereLight(city?0xbbcaff:0xfff8ee,city?0xac629c:0xe7c59d,city?1.53:1.92))
 const track=circuit(scene,city),{point,place,L,side,hazards}=track
 const racers=Array.from({length:4},(_,i)=>city?minibus(scene,i):cycle(scene,i,opt))
 const me=racers[0],limit=side-(city?1.32:.47),length=L*(city?1:2),timeKey='gnw:time:'+id+':1'
 const map=document.createElement('canvas')
 map.className='track11';map.width=304;map.height=230;ui.view.parentElement.appendChild(map)
 const a=map.getContext('2d')
 const bar=document.createElement('div');bar.className='charge11';bar.innerHTML='<i></i>';ui.view.after(bar)
 const rain=new T.BufferGeometry(),drops=new Float32Array(540*6)
 const burst=[]
 if(!city){
  const chip=new T.OctahedronGeometry(.082)
  for(let i=0;i<33;i++){
   const p=new T.Mesh(chip,new T.MeshBasicMaterial({color:[0xf1c439,0x35eecc,0xff4b66][i%3]}))
   p.visible=false;scene.add(p);burst.push(p)
  }
 }
 let spray=[]
 if(city){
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
  return city?[152+p.x*2.36,197-164*s/L]:[152+p.x*2.04,116+p.z*1.93]}
 function minimap(){
  a.clearRect(0,0,304,230);a.beginPath()
  for(let j=0;j<=140;j++)a.lineTo(...small(j/140*L,0))
  a.strokeStyle='#ffffff79';a.lineWidth=10;a.stroke()
  for(let i=3;i>=0;i--){const r=racers[i];a.beginPath();a.arc(...small(Math.min(r.s,length),r.d),i?8:12,0,6.29);a.fillStyle=i?'#fd7c60':'#ffe05d';a.fill();a.strokeStyle='#fff';a.lineWidth=3;a.stroke()}
 }
 let time,sideV,turn,drift,boost,jumpV,points,cd,lock,land,trail
 ui.reset=()=>{
  time=sideV=turn=drift=boost=jumpV=points=cd=land=trail=0;lock=false
  racers.forEach((r,i)=>Object.assign(r,{d:(i-1.5)*(city?3.32:1.69),s:i*(city?2.7:.95),v:0,y:0}))
  hazards.forEach(o=>delete o.used)
 }
 ui.reset()
 const key=(a,b)=>ui.keys.has(a)||ui.keys.has(b)
 ui.render=(dt,t)=>{
  const width=innerWidth,height=innerHeight
  if(gl.domElement.clientWidth&&cam.aspect!==width/height||!gl.domElement.dataset.ready){
   gl.domElement.dataset.ready='1';gl.setPixelRatio(Math.min(devicePixelRatio,opt.quality==='low'?1:1.52))
   gl.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix()
  }
  const go=key('KeyW','ArrowUp'),brake=key('KeyS','ArrowDown'),tap=key('Space')
  const steer=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))
  const prev=me.s
  time+=dt;boost=Math.max(0,boost-dt);cd=Math.max(0,cd-dt);land=Math.max(0,land-dt)
  const slide=city&&tap&&me.v>9
  turn=damp(turn,steer,6,dt)
  if(slide&&steer)drift=Math.min(1,drift+dt*.68)
  if(city&&!tap&&drift>.15){boost=drift*2.68;points+=Math.floor(drift*380);drift=0;ui.message('Drift berhasil!');ui.beep(620)}
  if(!city&&tap&&!lock&&me.y===0&&land<=0){jumpV=5.22;ui.beep(330)}
  lock=tap
  me.v=clamp(me.v+dt*(brake?city?-32:-17:go?city?12:6.5:city?-3:-3.7),0,city?33:12.75)
  const speedBonus=boost>0&&!brake?(city?13:6.4):0
  me.v+=speedBonus
  sideV=damp(sideV,turn*Math.min(me.v,city?9:5.78),slide?2.33:8,dt)
  // Curvature pushes the bus toward the outside guardrail. Countersteer
  // and release a charged drift on corner exit.
  const a1=point(me.s+1).yaw-point(me.s).yaw
  const curve=Math.atan2(Math.sin(a1),Math.cos(a1))
  me.d+=dt*(sideV+(city?curve*me.v*me.v*(slide?.079:.044):0))
  if(Math.abs(me.d)>limit){me.d=clamp(me.d,-limit,limit);sideV*=-.37;if(cd===0&&me.v>2){me.v*=.72;cd=.41;ui.beep(92)}}
  me.s+=me.v*dt
  if(!city){
   jumpV-=dt*12;me.y+=jumpV*dt
   if(me.y<0){if(jumpV<-3)land=.21;me.y=jumpV=0}
  }
  track.update(me.s,time,dt)
  for(const o of hazards){
   const lap=Math.floor(prev/L),s=o.s+L*lap
   if(prev>=s||me.s<s||o.used===lap)continue
   o.used=lap
   const near=Math.abs(me.d-o.d)
   if(o.type==='ice'&&near<1.04){burst.forEach(p=>{p.position.copy(o.root.position);p.visible=true});boost=2.13;points+=170;ui.message('Es Mambo   +170');ui.beep(880)}
   if(o.type==='bump'){
    if(me.y>.21){points+=240;ui.message('Lompatan bersih   +240');ui.beep(710)}
    else{jumpV=3.72;me.v*=.83;ui.message('Spasi sebelum garis kuning');ui.beep(166)}
   }
   if(o.type==='bird'&&(near>=.93||me.y>=.49)){points+=90;ui.message('Lolos dari ayam   +90');ui.beep(740)}
   if(o.type==='bird'&&near<.93&&me.y<.49){me.v*=.39;cd=.55;ui.message('Awas ayam!');ui.beep(245,.22);ui.beep(670,.08);ui.beep(430,.16)}
  }
  racers.forEach((r,i)=>{
   if(i){
    r.v=Math.min(time*(city?10:5.15),(city?28.2:10.94)+(city?1.28:.57)*Math.sin(time*.92+i)+i*(city?.55:.28))
    r.s+=dt*r.v
    r.d=damp(r.d,(i-2)*(city?4.6:2.34)+Math.sin(time*.94+i)*(city?1.42:1.13),2.36,dt)
    if(!city)r.y=Math.max(0,1-((r.s%L-33.4)%50)**2/12)
    if(!cd&&Math.abs(r.s-me.s)<(city?5.3:1.08)&&Math.abs(r.d-me.d)<(city?2.42:.72)){
     sideV=(me.d>r.d?1:-1)*(city?8:4);me.v*=.79;r.s+=city?1.66:.53;cd=.56;ui.beep(125)
    }
   }
   const lean=i?Math.cos(time*.94+i)*.22:turn
   place(r.root,r.s,r.d,r.y+.032)
   const slope=point(r.s+1).y-point(r.s).y
   r.root.rotateX(-Math.atan(slope)-(i||city?0:jumpV*.041))
   r.root.rotateY(-lean*(city&&slide&&!i?.52:.105))
   r.root.rotateZ(lean*(city?.039:.23))
   if(!city&&!i)r.root.scale.y=1-.09*Math.sin(land/.21*Math.PI)
   r.update(t,dt,r.v,-lean,r.y)
   if(!i)r.v=Math.max(0,r.v-speedBonus)
  })
  const dist=(city?11.42:4.31)*(cam.aspect<1?1.33:1),focus=point(me.s,me.d)
  const eye=point(me.s-dist,me.d*.85,(city?5.12:2.39)+me.y*.58)
  cam.position.copy(eye)
  cam.position.y+=cd*.135*Math.sin(131*t)
  cam.lookAt(point(me.s+(city?11:4.5),me.d*.78,(city?1.56:1.08)+me.y*.37))
  cam.rotateZ(-turn*(slide?.079:.029))
  sky.position.copy(cam.position)
  const fov=damp(cam.fov,boost?68:55,7,dt);cam.fov=fov;cam.updateProjectionMatrix()
  if(city){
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
  const progress=city?Math.min(100,Math.floor(100*me.s/L))+'%':'Lap '+Math.min(2,1+Math.floor(me.s/L))+'/2'
  ui.stats(rank+'/4   ·   '+progress+'   ·   '+km+' km/j   ·   '+time.toFixed(1)+' dtk',{s:me.s,y:me.y,rank,drift,boost,points,time})
  bar.firstChild.style.width=100*Math.min(1,Math.max(drift,boost/2.2))+'%'
  burst.forEach((p,i)=>{if(p.visible){p.position.x+=dt*Math.sin(i)*3;p.position.z+=dt*(14+Math.cos(i)*3);p.position.y+=dt*(i%7-2);p.visible=boost>1.63}})
  minimap()
  if(me.s>=length&&ui.active){
   const record=Math.min(time,Number(localStorage.getItem(timeKey))||Infinity)
   localStorage.setItem(timeKey,String(record))
   ui.end(true,'Posisi '+rank+' dari 4 &nbsp; / &nbsp; '+time.toFixed(2)+' dtk<br>Tercepat '+record.toFixed(2)+' dtk',Math.max(0,Math.floor(5500-time*60))+points+500*(4-rank))
  }
  gl.render(scene,cam)
 }
 ui.release=()=>{disposeScene(scene);gl.dispose();gl.forceContextLoss()}
 ui.run()
 return ui
}
