import * as T from 'three'
import {cabinet} from './arcade-shell.js'
import {streetModel} from './diorama.js'
import {mesh,slab,disposeScene} from './village.js'
import {bake,group,ball,pole,box} from './art.js'

export function sling(opt,done){
 const ui=cabinet('ketapel',done,'Petik 8 buah dalam 60 detik. Ketuk sasaran atau tarik kantong ketapel ke belakang lalu lepas. Hindari kaca dan sarang tawon. Setiap tembakan tepat menambah kombo.',[])
 ui.volume=opt.master*opt.effects
 const gl=new T.WebGLRenderer({canvas:ui.view,antialias:true})
 gl.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.04,90)
 const V=T.Vector3,clamp=T.MathUtils.clamp
 cam.position.set(0,3.1,10)
 const winter=opt.season==='winter',fall=opt.season==='fall'
 const rain=['rain','storm'].includes(opt.weather),cloudy=rain||opt.weather==='cloud'
 const dark=opt.timeOfDay==='night',dusk=opt.timeOfDay==='evening'
 const sky=dark?0x425481:cloudy?0xa5c4ca:dusk?0xffc690:0x87d8f9
 scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,11,36)
 const sun=new T.DirectionalLight(dusk||dark?0xffad69:0xffedc6,cloudy?1.25:2.65)
 sun.position.set(-7,8,4)
 const fill=new T.HemisphereLight(dark?0x9cbeff:0xe4f8ff,0xe3c38a,dark?1.18:1.81)
 scene.add(sun,fill)
 const house=streetModel(1)
 if(house){
  const bb=new T.Box3().setFromObject(house)
  const k=7.2/bb.getSize(new V()).x
  house.scale.multiplyScalar(k)
  house.position.set(4.65,-bb.min.y*k,-6-bb.max.z*k)
  scene.add(house)
 }
 if(!cloudy&&!dark&&opt.quality!=='low'){
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:29})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.017
 }
 const grove=group(scene),bark=0x784024
 const palette=winter?[0xd8edf1,0x91beba,0x5c927b,0xf7fbff]:fall?[0xa44c27,0xe3a030,0xb77029,0xf0ca52]:[0x205638,0x4a872c,0x35713d,0x8fba34]
 const wood=(a,b,r)=>pole(grove,bark,a,b,r,1,11)
 let seed=9
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 box(grove,winter?0xe8f3f7:0x8bae52,0,-.15,0,56,.3,55)
 for(let j=0;j<32;j++){
  const x=rand()*40-20,y=1+rand()*3,z=-13-rand()*12
  wood([x,0,z],[x,y,z],.32)
  ball(grove,palette[j%4],x,y,z,5,5,5,8)
 }
 for(let i=-12;i<=12;i++){
  const x=i*.41
  box(grove,0xac6c37,x,.48,-2.28,.32,1.01+.08*rand(),.091)
  for(let j=0;j<3;j++)ball(grove,palette[(i+16+j)%4],x,.24,-1.8+rand(),.51,.78,.61,6)
 }
 for(const y of [.23,.82])box(grove,bark,0,y,-2.17,11,.12,.08)
 wood([-.53,-.3,-1],[-.26,2.22,-1.22],.94)
 wood([-.26,2.22,-1.22],[.34,5.88,-1.53],.64)
 for(const s of [-1,1]){
  wood([-.26,1.76,-1.2],[s*1.96,3.36,-1.03],.53)
  wood([s*1.96,3.36,-1.03],[s*4.59,4.35,-.57],.28)
  wood([.06,3.5,-1.2],[s*2.72,5.56,-1.09],.34)
 }
 for(let j=0;j<90;j++){
  const x=rand()*11-5.5,y=4.59+rand()*2.04-.043*x*x
  const z=-1.47-rand()*2.25
  ball(grove,palette[j%4],x,y,z,1.66+rand(),1.4+rand(),2,9)
 }
 const leaf=(parent,x,y,z,angle,color)=>{ball(parent,color,x,y,z,.39,.138,.12,8).rotation.z=angle}
 const layout=[[-3.45,4.18],[-2.31,4.89],[-1.19,4.08],[-.19,4.87],[.95,4.29],[2.18,4.9],[3.43,4.12],[-2.12,3.32],[-.57,2.94],[1.56,3.24],[-3.32,2.67,'nest'],[2.68,3.63,'nest'],[3.29,2.03,'glass'],[-1.98,1.77,'glass']]
 const targets=layout.map(([x,y,type],i)=>{
  const z=type==='glass'?-.69:.21+rand()*.2,g=group(scene,x,y,z)
  if(type==='glass'){
   const glass=new T.MeshPhysicalMaterial({color:dark?0xffb859:0x76c8e9,roughness:.1,clearcoat:1,emissive:dark?0x884208:0x0c3848})
   slab(g,0x884828,0,0,-.066,1.32,1.29,.12)
   slab(g,glass,0,0,0,1.14,1.14,.07)
   for(const s of [-1,1]){
    slab(g,0xffdd9c,.62*s,0,.07,.083,1.36,.107)
    slab(g,0xffdd9c,0,.62*s,.07,1.32,.09,.11)
   }
   slab(g,bark,0,0,.05,.06,1.22,.09);slab(g,bark,0,0,.05,1.22,.057,.09)
   box(grove,0xcc8654,x,1.41,z-.21,2.14,2.82,.22)
   for(let j=-7;j<=7;j++){
    const tile=j%2?0xa44225:0xc6572c
    pole(grove,tile,[x+j*.16,y+.77,z+.36],[x+j*.16,y+1.07,z-.46],.184,1,9)
   }
   for(let j=-4;j<5;j++){
    leaf(grove,x+.218*j,.56+rand()*.24,z+.23,rand()*2.4,palette[(j+4)%4])
   }
   for(const s of [-1,1])box(grove,0x99532d,x+s*1.01,y-.63,z-.046,.083,2.66,.16)
  }else{
   const a=[x*.71,y+.93,-1.23],b=[x,y+.6,z]
   wood(a,b,.105);wood(b,[x,y+.15,z],.04)
   for(let k=0;k<12;k++)leaf(grove,x+(rand()-.5)*.92,y+.51+rand()*.48,z-rand()*.38,(rand()-.5)*2,palette[k%4])
   if(type==='nest'){
    for(let j=0;j<6;j++){
     const r=.64*Math.sqrt(1-((j-2.8)/3.5)**2)
     ball(g,j%2?0xb46428:0xdc933f,0,.26-j*.105,0,r,.22,r,14)
    }
    ball(g,0x321a11,0,0,.304,.16,.15,.08,10)
   }else{
    const mango=i%2===0
    const fruit=ball(g,mango?0xffac19:0xff5153,0,0,0,mango?.461:.544,mango?.67:.517,.5,20)
    fruit.rotation.z=mango?.4:-.06
    leaf(g,.146,.29,0,.3,0x75be33);leaf(g,-.088,.29,.017,-.55,0x2e782d)
    ball(g,0xffefbb,-.099,.098,.221,.075,.114,.047,10)
   }
  }
  if(type!=='glass'){
   const m=bake(g,false)
   m.material=m.material.clone()
   m.material.roughness=.47;m.castShadow=true
  }
  return {g,x,y,z,i,type,r:type==='glass'?.64:.404}
 })
 bake(grove)
 const fork=group(scene),pins=[]
 pole(fork,0x89431c,[0,1.2,6],[0,2.04,6],.136,1,18)
 for(const s of [-1,1]){
  const pin=new V(s*.297,2.41,6)
  pins.push(pin)
  pole(fork,0xba6627,[0,1.98,6],pin.toArray(),.112,1,16)
  ball(fork,0xe5943c,pin.x,pin.y,6,.119,.13,.12,14)
  pole(fork,0x662720,[pin.x*.91,2.354,6],pin.toArray(),.131,1,12)
 }
 for(let i=0;i<6;i++)pole(fork,i%2?0x28746f:0x3c9083,[0,1.77+i*.041,6],[0,1.81+i*.041,6],.144,1,14)
 bake(fork,false).castShadow=true
 const bands=pins.map(()=>mesh(scene,new T.CylinderGeometry(.017,.017,1,9),0x54221b,0,0,0))
 const up=new V(0,1,0),dir=new V(),start=new V(0,2.4,6.15),goal=new V(),pocket=new V()
 const stone=mesh(scene,new T.IcosahedronGeometry(.076,1),0x584336,0,0,0)
 const dots=Array.from({length:12},()=>mesh(scene,new T.SphereGeometry(.026,8,6),new T.MeshBasicMaterial({color:0xfff2c7}),0,0,0))
 const particles=Array.from({length:32},()=>({g:mesh(scene,new T.IcosahedronGeometry(.065),0xffd861,0,0,0),v:new V()}))
 const bees=Array.from({length:9},()=>{
  const g=group(scene)
  ball(g,0xffb409,0,0,0,.17,.099,.084,9)
  ball(g,0x2f1912,.015,0,0,.052,.117,.096,8)
  ball(g,0xf8ffff,0,.076,0,.048,.077,.15,9)
  bake(g,false);return g
 })
 const drops=new Float32Array(720*3),geometry=new T.BufferGeometry()
 for(let i=0;i<drops.length;i+=3)drops.set([rand()*18-9,rand()*10,rand()*12-6],i)
 geometry.setAttribute('position',new T.BufferAttribute(drops,3))
 const veil=new T.Points(geometry,new T.PointsMaterial({size:rain?.034:.06,opacity:.76,transparent:true,depthWrite:false}))
 veil.visible=rain||winter;scene.add(veil)
 let time,score,hits,combo,shot,drag,swarm=0,age=0,width,height,portrait
 ui.reset=()=>{
  time=60;score=hits=combo=swarm=0;shot=drag=null
  for(const o of targets){o.dead=false;o.v=0;o.g.position.set(o.x,o.y,o.z);o.g.visible=true;o.g.rotation.set(0,0,0)}
  for(const p of particles)p.g.visible=false
 }
 ui.reset()
 function coords(e){return portrait?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]}
 function aim(e){
  const [x,y]=coords(e),dx=x-drag.x,dy=y-drag.y
  drag.pull=Math.min(1,Math.hypot(dx,dy)/(height*.21))
  const pull=drag.pull>.1
  const a=pull?width*.5-dx*2.8:x,b=pull?height*.59-dy*1.9:y
  dir.set(2*a/width-1,1-2*b/height,.2).unproject(cam).sub(cam.position).normalize()
  goal.copy(cam.position).addScaledVector(dir,-cam.position.z/dir.z)
  let best=.54
  for(const o of targets){
   if(o.dead)continue
   const d=dir.clone().cross(o.g.position.clone().sub(cam.position)).length()
   if(d<best){best=d;goal.copy(o.g.position)}
  }
  pocket.copy(start);pocket.z+=.72*drag.pull;pocket.x+=clamp(dx/height,-.31,.31);pocket.y+=clamp(-dy/height,-.34,.34)
 }
 ui.listen(ui.view,'pointerdown',e=>{
  if(!ui.active||shot||drag)return
  const [x,y]=coords(e);drag={x,y,id:e.pointerId}
  ui.view.setPointerCapture(e.pointerId);aim(e)
 })
 ui.listen(ui.view,'pointermove',e=>{if(drag?.id===e.pointerId)aim(e)})
 ui.listen(ui.view,'pointercancel',()=>drag=null)
 ui.listen(ui.view,'pointerup',e=>{
  if(!ui.active||drag?.id!==e.pointerId)return
  aim(e);drag=null;shot={p:pocket.clone(),t:0};ui.beep(204,.095)
 })
 function arc(out,from,u){
  out.lerpVectors(from,goal,u)
  out.y+=.5*9.81*.54*.54*u*(1-u)
 }
 function hit(o){
  if(!o){combo=0;return}
  if(o.type==='nest'){
   swarm=2.5;time=Math.max(0,time-4);score=Math.max(0,score-200);combo=0
   ui.message('Disengat tawon!   −4 dtk');ui.beep(96,.82);return
  }
  o.dead=true
  if(o.type==='glass'){
   score=Math.max(0,score-220);combo=0;ui.message('Kaca pecah   −220');o.g.visible=false;ui.beep(147)
  }else{
   combo=Math.min(combo+1,5);score+=100*combo;hits++;o.v=1.45
   ui.message('+'+100*combo+'   ·   '+(o.i%2?'Jambu':'Mangga'),.62);ui.beep(534+combo*80)
  }
  for(const {g,v} of particles){
   g.position.copy(o.g.position);g.visible=true;g.material.color.setHex(o.type?0xb1f0fa:rand()>.5?0xffc320:0xff7342)
   v.set((rand()-.5)*3.7,rand()*3.4-.53,rand()*2.36)
  }
 }
 ui.render=(dt,t)=>{
  const w=Math.max(innerWidth,innerHeight),h=Math.min(innerWidth,innerHeight)
  portrait=innerHeight>innerWidth
  if(w!==width||h!==height){
   width=w;height=h;cam.aspect=w/h
   cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.316,.425/cam.aspect)))
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   gl.setPixelRatio(Math.min(devicePixelRatio,1.65));gl.setSize(w,h,false)
  }
  age+=dt;time=Math.max(0,time-dt);swarm=Math.max(0,swarm-dt)
  for(const o of targets){
   if(o.dead&&o.g.visible){
    o.v-=dt*9.81;o.g.position.y+=o.v*dt;o.g.position.z+=dt*.88;o.g.rotation.z+=dt*3
    if(o.g.position.y<.22){o.g.position.y=.22;o.v=-.37*o.v;if(o.v<.33)o.g.visible=false}
   }else if(!o.type){o.g.position.x=o.x+.067*Math.sin(age*1.72+o.i);o.g.rotation.z=(o.x-o.g.position.x)*2}
  }
  if(shot){
   const n=Math.max(1,Math.ceil(dt*120))
   for(let j=0;j<n&&shot;j++){
    shot.t+=dt/.54;arc(stone.position,shot.p,shot.t)
    const o=targets.find(o=>!o.dead&&o.g.position.distanceTo(stone.position)<o.r)
    if(o||shot.t>1.12){shot=null;hit(o)}
   }
  }else stone.position.copy(drag?pocket:start)
  const base=drag?pocket:start
  pins.forEach((p,i)=>{
   const b=bands[i];b.position.lerpVectors(p,base,.5)
   b.scale.y=base.distanceTo(p);b.quaternion.setFromUnitVectors(up,dir.subVectors(p,base).normalize())
  })
  dots.forEach((d,i)=>{d.visible=!!drag;if(d.visible)arc(d.position,pocket,(i+1)/13)})
  for(const {g,v} of particles)if(g.visible){
   v.y-=dt*9.81;g.position.addScaledVector(v,dt)
   if(g.position.y<0)g.visible=false
  }
  bees.forEach((g,i)=>{
   const o=targets[10+i%2],s=swarm?Math.min(1,swarm*2):0
   g.position.set((1-s)*o.x+Math.sin(age*4+i)*(s+.36),o.y+Math.cos(age*6+i*2)*.46,1+s*5.49)
  })
  if(veil.visible){
   for(let i=1;i<drops.length;i+=3)drops[i]=(drops[i]+10-dt*(rain?11:.93))%10
   geometry.attributes.position.needsUpdate=true
  }
  if(!ui.active)drag=null
  const f=targets.find(o=>!o.dead&&!o.type),q=f.g.position.clone().project(cam),a=(q.x+1)*width/2,b=(1-q.y)*height/2
  ui.stats(score+' poin   ·   '+hits+'/8   ·   '+Math.ceil(time)+' dtk',{time,score,hits,weather:opt.weather,season:opt.season,fruit:{x:portrait?innerWidth-b:a,y:portrait?a:b}})
  if(ui.active&&(time<=0||hits>=8))ui.end(hits>=8,hits+' buah dipetik',score+Math.floor(time)*10)
  gl.render(scene,cam)
 }
 ui.release=()=>{house?.removeFromParent();disposeScene(scene);gl.dispose();gl.forceContextLoss()}
 ui.run()
 return ui
}
