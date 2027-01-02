import * as T from 'three'
import {slab,mesh,tex} from './village.js'
export function decor(scene){
 const wood=0x83492a,cream=0xf6d7a0,ink=0x302b24,brass=0xe8af53
 const poster=(title,theme)=>{
  const art=tex((c,w,h)=>{
   const pal=[['#ec7437','#05354a'],['#f1bd43','#aa3235'],['#6fd6d0','#1f3462'],['#ec715a','#242938'],['#f9e5bb','#c03826']][theme]
   c.fillStyle='#fff3d1';c.fillRect(0,0,w,h)
   c.fillStyle=pal[1];c.fillRect(10,10,w-20,h-20)
   c.fillStyle=pal[0];c.beginPath();c.arc(197,239,146,0,7);c.fill()
   c.save();c.translate(192,245)
   for(let i=0;i<23;i++){c.rotate(.2732);c.fillStyle='#ffffff28';c.fillRect(0,0,189,7)}
   c.restore()
   c.fillStyle='#fff8d4';c.textAlign='center';c.font='italic 900 56px Arial';c.fillText(title,192,75,341)
   c.font='bold 22px Arial';c.fillText(['TOUR NUSANTARA','PIALA ANTAR KOTA','VOL. 03   /   KOMIK','SERI LINTASAN','JULI'][theme],192,471)
   if(theme===0){
    for(let k=-1;k<=1;k++){
     c.save();c.translate(193+k*101,260+Math.abs(k)*45);c.rotate(k*.17)
     c.fillStyle=pal[1];c.beginPath();c.arc(0,-45,33,0,7);c.fill();c.beginPath();c.roundRect(-44,-15,88,149,31);c.fill()
     c.fillStyle='#ef9c55';c.fillRect(-32,-45,64,11);c.rotate(.55);c.fillStyle='#ffefbc';c.fillRect(-5,-45,12,125);c.beginPath();c.ellipse(2,92,26,36,0,0,7);c.fill();c.restore()
    }
   }else if(theme===1){
    c.fillStyle='#fff3d0';c.beginPath();c.arc(191,242,114,0,7);c.fill()
    for(let i=0;i<6;i++){
     const x=191+(i?88:0)*Math.cos(i*1.257),y=242+(i?88:0)*Math.sin(i*1.257)
     c.beginPath();c.fillStyle='#242938'
     for(let n=0;n<5;n++)c.lineTo(x+31*Math.cos(n*1.257),y+31*Math.sin(n*1.257))
     c.fill()
    }
   }else if(theme===2){
    c.fillStyle='#ffdda4';c.beginPath();c.ellipse(190,242,96,103,0,0,7);c.fill()
    c.fillStyle=pal[1];c.beginPath();for(let n=0;n<17;n++)c.lineTo(77+n*14,149+Math.sin(n*3)*63+n%2*35);c.fill()
    c.fillRect(92,238,197,15);c.fillStyle='#ed543b';c.fillRect(95,322,181,38)
    for(const x of [142,242]){c.fillStyle='#314263';c.beginPath();c.arc(x,244,33,0,7);c.fill();c.fillStyle='white';c.fillRect(x-16,224,14,14)}
   }else if(theme===3){
    c.translate(190,237);c.rotate(.55)
    c.fillStyle='#101821';for(const x of [-90,42])for(const y of [-93,56])c.fillRect(x,y,48,65)
    c.fillStyle='white';c.beginPath();c.moveTo(-61,126);c.lineTo(-77,-92);c.lineTo(0,-127);c.lineTo(77,-92);c.lineTo(61,126);c.fill()
    c.fillStyle='#236593';c.fillRect(-41,-37,82,102);c.fillRect(-97,85,194,32)
    c.fillStyle='#ffd84a';c.font='bold 43px Arial';c.fillText('11',0,21)
   }else{
    c.fillStyle='#f9edcd';c.fillRect(14,112,356,313)
    for(let i=0;i<31;i++){c.fillStyle=(i+4)%7===0?'#b22f30':'#48312a';c.font='bold 29px Arial';c.fillText(i+1,43+(i+4)%7*49,171+Math.floor((i+4)/7)*51)}
   }
  },384,512)
  return new T.MeshStandardMaterial({map:art,roughness:.81})
 }
 const frames=[],posters=['NADA KITA','BOLA 04','LANGIT','TURBO','2004']
 for(const [i,title] of posters.entries()){
  const art=poster(title,i)
  const left=i<2
  const sheet=mesh(scene,new T.PlaneGeometry(.652,.878),art,left?-2.906:.52+.76*(i-2),2.374,left?-.58+i*1.01:-2.176)
  sheet.name=title;frames.push(sheet)
  sheet.rotation.y=left?Math.PI/2:0;sheet.rotation.z=.034*(i%2?-1:1)
  for(const k of [-1,1]){
   const pin=mesh(sheet,new T.SphereGeometry(.017,9,6),i%2?0xbe7042:0x3d7672,k*.277,.39,.012)
   pin.castShadow=false
  }
 }
 // Slatted wardrobe and hanging uniform.
 const dresser=new T.Group();scene.add(dresser);dresser.position.set(-2.59,0,1.68);dresser.rotation.y=Math.PI/2
 slab(dresser,wood,0,1.01,0,1.09,2.02,.54)
 for(const k of [-1,1]){
  slab(dresser,0xb8733a,k*.259,1,.292,.489,1.87,.079)
  for(const h of [.41,1.39])slab(dresser,0x995531,k*.265,h,.341,.363,h>.8?.902:.473,.029)
  slab(dresser,brass,k*.065,1,.37,.028,.198,.044)
 }
 for(let i=0;i<5;i++){
  const s=mesh(dresser,new T.CircleGeometry(.072,5+i%3),[0xc63a2b,0x1e6471,0xf1b640][i%3],.15+i%2*.151,.64+i*.18,.37);s.rotation.z=i
 }
 const shirt=new T.Group();dresser.add(shirt);shirt.position.set(-.225,1.45,.404)
 slab(shirt,0xf2e5c4,0,0,0,.456,.549,.11,.05)
 for(const k of [-1,1]){
  slab(shirt,0xf4ebd4,k*.267,.094,0,.124,.25,.104).rotation.z=k*.57
  slab(shirt,cream,k*.05,.232,.062,.067,.14,.04).rotation.z=k*-.57
 }
 slab(shirt,0xba3033,0,.079,.074,.048,.275,.02)
 slab(shirt,0xad2624,.12,.069,.067,.083,.091,.028)
 // Bolster and painted rings.
 const pillow=mesh(scene,new T.CylinderGeometry(.116,.116,.83,28),0x98bbd7,-2.475,.766,-.12)
 pillow.rotation.x=Math.PI/2
 for(const sign of [-1,1])for(let i=0;i<3;i++)mesh(pillow,new T.CylinderGeometry(.118,.118,.019,26),i===1?0x345c89:0xfff4d9,0,sign*(.332+i*.031),0)
 const fan=new T.Group();scene.add(fan);fan.position.set(-2.712,1.247,.99);fan.rotation.y=Math.PI/2
 slab(fan,0x657789,0,1.17,-.14,.242,.335,.17)
 slab(fan,0x4e626a,.04,.72,-.13,.01,.9,.012)
 const rotor=new T.Group();fan.add(rotor);rotor.position.y=1.194
 for(let j=0;j<3;j++){
  const s=j*2*Math.PI/3,o=mesh(rotor,new T.SphereGeometry(1,18,9),0x2d8fa5,Math.sin(s)*.159,Math.cos(s)*.159,0)
  o.scale.set(.09,.164,.018);o.rotation.z=-s+.44
 }
 for(let i=1;i<=5;i++)mesh(fan,new T.TorusGeometry(.067*i,.008,5,48),0xe8d4aa,0,1.194,.096-i*.014)
 for(let i=0;i<12;i++)slab(fan,cream,0,1.194,.086,.008,.65,.007,.002).rotation.z=i*.262
 mesh(fan,new T.SphereGeometry(.068,16,8),0x276475,0,1.194,.097)
 const coil=[]
 for(let i=0;i<156;i++){const a=i*.226,r=.113-i*.000657;coil.push(new T.Vector3(r*Math.cos(a),0,r*Math.sin(a)))}
 mesh(scene,new T.CylinderGeometry(.144,.161,.045,24),ink,2.28,.07,-.624)
 mesh(scene,new T.TubeGeometry(new T.CatmullRomCurve3(coil),116,.007,5,false),0x53914a,2.28,.103,-.624)
 for(let i=0;i<8;i++){
  const comic=slab(scene,[0x385c76,0xb54729,0xeca039][i%3],1.92,.067+i*.054,-1.025,.32,.053,.412,.009)
  comic.rotation.y=Math.sin(i*3.71)*.24
  slab(comic,0xffedbd,0,0,.201,.304,.028,.018,.005)
 }
 // Fan sound is deliberately visual only. Its speed coasts down after switch-off.
 let spin=7,angle=-.539,pitch=.41,joystick=[0,0],pointer
 const pad=document.createElement('div');pad.className='roomStick';pad.innerHTML='<i></i>';document.getElementById('inside').append(pad)
 function stick(e){
  if(e.pointerId!==pointer)return
  const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2,k=Math.max(31,Math.hypot(dx,dz))
  joystick=[dx/k,dz/k];pad.firstChild.style.transform='translate('+joystick[0]*28+'px,'+joystick[1]*28+'px)'
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pointer=e.pointerId;stick(e)}
 pad.onpointermove=stick;pad.onlostpointercapture=()=>{pointer=null;joystick=[0,0];pad.firstChild.style.transform=''}
 const canvas=document.querySelector('#inside>canvas')
 let drag=null
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 canvas.onpointermove=e=>{
  if(!drag)return
  angle-=.009*(e.clientX-drag[0]);pitch=T.MathUtils.clamp(pitch+.006*(e.clientY-drag[1]),.21,.98);drag=[e.clientX,e.clientY]
 }
 canvas.onlostpointercapture=()=>drag=null
 const origin=new T.Vector3()
 const panels=[]
 function panel(root,limit,side){
   const items=[]
   root.traverse(o=>{if(!o.isMesh)return
     const m=o.material=o.material.clone();m.transparent=true;items.push([m,m.opacity])
   })
   panels.push({root,items,limit,side})
 }
 for(const o of scene.children)if(o.isMesh&&o.position.y>.14){
   if(o.position.z< -2.09)panel(o,-.21,false)
   else if(o.position.x< -2.89)panel(o,-.22,true)
 }
 panel(fan,-.22,true);panel(dresser,-.42,true)
 return {frames,fan:true,get angle(){return angle},get stick(){return joystick},update(cam,dt,hero,phase){
  spin=T.MathUtils.damp(spin,this.fan?9:0,2.8,dt);rotor.rotation.z+=dt*spin
  pad.hidden=phase!=='walk'
    const dst=Math.min(30,Math.max(7.1,9.9/cam.aspect))
  const x=Math.sin(angle),z=Math.cos(angle)
    origin.set(hero.x*.112+.29*(1-T.MathUtils.smoothstep(cam.aspect,.55,1.25)),1.11,hero.z*.12)
  cam.position.set(origin.x+dst*x*Math.cos(pitch),origin.y+dst*Math.sin(pitch),origin.z+dst*z*Math.cos(pitch))
  cam.lookAt(origin)
   for(const f of panels){
     const k=T.MathUtils.smoothstep(f.side?x:z,f.limit-.14,f.limit+.14)
     f.root.visible=k>.002
     for(const p of f.items){p[0].opacity=p[1]*k;p[0].depthWrite=k>.97}
   }
 }}
}
