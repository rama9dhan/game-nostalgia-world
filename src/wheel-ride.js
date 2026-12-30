import * as T from 'three'
import {group,box,pole,bake} from './art.js'
import {tr} from './island-language.js'
import {symbol} from './vectors.js'

// Preserve the GLB's eight suspended cars, with a deeper footwell and open sides.
// Car meshes share a quantized position accessor. Filter only their own indices.
export function cabin(hinge,car,i){
  hinge.attach(car)
  const g=car.geometry,points=g.attributes.position,p=new T.Vector3(),idx=g.index.array,keep=[]
  const height=j=>p.fromBufferAttribute(points,j).applyMatrix4(car.matrix).y
  for(let j=0;j<idx.length;j+=3){
    const y=[height(idx[j]),height(idx[j+1]),height(idx[j+2])]
    if(Math.max(...y)<-1.366||Math.min(...y)>-.055)keep.push(idx[j],idx[j+1],idx[j+2])
  }
  const shell=new T.BufferGeometry()
  for(const [k,a] of Object.entries(g.attributes))shell.setAttribute(k,a)
  shell.setIndex(keep)
  car.geometry=shell
  const pod=group(hinge,0,.163,1.58)
  pod.scale.z=1.51
  pod.add(car)
  const floor=group(hinge,0,-1.425,1.405)
  const trim=[0x118682,0xd14e33,0xe4a334,0x28577a][i%4]
  const hull=group(floor)
  box(hull,trim,0,.03,0,1.09,.13,1.02,.047)
  box(hull,0xc88044,0,.103,0,1,.04,.98)
  box(hull,trim,0,.328,-.253,.97,.16,.354,.04)
  box(hull,0xefaf67,0,.407,-.253,.94,.063,.354,.046)
  box(hull,trim,0,.593,-.444,1,.46,.073,.06)
  box(hull,trim,0,1.542,0,1.14,.069,1.113,.046)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      pole(hull,0xb07a3a,[s*.483,.13,k*.431],[s*.508,1.54,k*.453],.036)
      box(hull,0xffdc84,s*.498,1.485,k*.471,.09,.085,.09,.02)
    }
    box(hull,trim,s*.495,.244,0,.057,.345,.974,.028)
    box(hull,0xf4cb80,s*.498,.429,0,.065,.033,1,.008)
    box(hull,trim,0,.18,.49*s,1.01,.166,.051,.013)
    pole(hull,0x9c5b33,[s*.49,.625,.41],[s*.49,.833,.118],.032)
  }
  pole(hull,0xf6c275,[-.51,.833,.118],[.51,.833,.118],.045,1,24)
  pole(hull,0x935f37,[0,1.582,-1.405],[0,1.582,0],.085)
  bake(hull,false)
  return floor
}

export const gate={kind:'wheel',id:'wheel',x:-12.66,z:24.48,title:['Naik Bianglala','Ride Ferris wheel']}
export function passenger(hud,cam,spin,say,leave,snap,pause,midway,phone){
 const pad=document.createElement('div')
 pad.id='gondola';pad.hidden=true;hud.append(pad)
 pad.innerHTML='<button data-lens></button><button data-land></button><button data-shot></button><button data-rest></button><button data-ridephone></button>'
 const [toggle,exit,photo,rest,device]=pad.children
 let type='wheel',cameraStart=0,lastFront
 const orientation=new T.Quaternion(),offset=new T.Vector3(),head=new T.Vector3()
 let car=null,pov=false,az=.47,pitch=.13,drag,elapsed=0,boarding=false
 const origin=new T.Vector3(),target=new T.Vector3(),eye=new T.Vector3()
 function label(){
  device.innerHTML=symbol('camera');device.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>'
  device.ariaLabel=tr('Hape','Phone')
  photo.innerHTML=symbol('camera');photo.setAttribute('aria-label',say('snap'))
  rest.innerHTML=symbol('pause');rest.setAttribute('aria-label',say('pause'))
  toggle.innerHTML=symbol(pov?'orbit':'pov')+say(pov?'orbit':'pov')
  toggle.setAttribute('aria-pressed',String(pov))
  exit.innerHTML=symbol('door')+say('down')
 }
 function switchView(){
   pov=!pov;az=pov?0:.47;pitch=pov?-.10:.13
   label()
 }
 pad.onclick=e=>{e.stopPropagation();if(device.contains(e.target))phone();if(toggle.contains(e.target))switchView();if(exit.contains(e.target))leave();if(photo.contains(e.target))snap();if(rest.contains(e.target))pause()}
 pad.onpointerdown=e=>{
  if(e.target!==pad)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  pad.setPointerCapture(e.pointerId)
 }
 pad.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  az+=(drag.x-e.clientX)*.008
  pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.006,-.83,.76)
  drag.x=e.clientX;drag.y=e.clientY
 }
 pad.onpointerup=pad.onlostpointercapture=()=>drag=null
 return {
   get active(){return !!car},switchView,
   enter(id='wheel'){
     type=id;cameraStart=0
     car=id==='wheel'?spin.lowest():midway.board(id)
     hud.classList.add('onWheel');pad.hidden=false;elapsed=0;boarding=true;pov=false;az=type==='coaster'?.26:.38;pitch=type==='coaster'?.247:.12;label()
     pad.animate([{backgroundColor:'#131726'},{backgroundColor:'transparent'}],420)
   },
   finish(){
     midway.leave();car=null;pad.hidden=true;hud.classList.remove('onWheel')
   },
   update(t,dt,player,night,phoneView){
     if(rest.getAttribute('aria-label')!==say('pause'))label()
     elapsed+=dt
     car.getWorldPosition(origin)
     player.contact.visible=false
     player.root.scale.setScalar(1)
     car.getWorldQuaternion(orientation)
     player.root.position.copy(origin).add(eye.set(0,-.016,-.201).applyQuaternion(orientation))
     player.root.quaternion.copy(orientation)
     player.animate(t,boarding?.52:dt,0,NaN,{sit:true,wheel:true,handle:car,mood:'happy',night})
     boarding=false
     player.root.visible=phoneView?phoneView.selfie:!pov
     if(type!=='wheel'||phoneView){
       const front=phoneView?.selfie
       if(phoneView&&(cameraStart===0||lastFront!==front)){cameraStart=phoneView.lensAngle+1e-6;lastFront=front}
       if(!phoneView)cameraStart=0
       const yaw=phoneView?phoneView.lensAngle-cameraStart:az
       const pitch0=phoneView?phoneView.lensPitch:pitch
       eye.set(Math.sin(yaw)*Math.cos(pitch0),Math.sin(pitch0),Math.cos(yaw)*Math.cos(pitch0)).applyQuaternion(orientation)
       head.copy(origin).add(offset.set(0,1.15,-.075).applyQuaternion(orientation))
       if(front){
         cam.position.copy(head).addScaledVector(eye,1.09)
         cam.lookAt(head)
       }else if(pov||phoneView){
         cam.position.copy(head).addScaledVector(eye,.178)
         cam.lookAt(target.copy(cam.position).add(eye))
       }else{
         target.copy(origin).add(offset.set(0,.77,0).applyQuaternion(orientation))
         cam.position.copy(target).addScaledVector(eye,type==='coaster'?2.05:2.22)
         cam.position.y=Math.max(1.36,cam.position.y);cam.lookAt(target)
       }
       cam.fov=(front?49:pov||phoneView?81:cam.aspect<1?77:55)/(phoneView?.zoom||1)
       cam.updateProjectionMatrix()
       return
     }
     const a=az+(pov?0:.18*Math.sin(elapsed*.28))
     eye.set(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch))
     if(pov){
       cam.position.copy(origin);cam.position.y+=1.166;cam.position.z+=.26
       target.copy(cam.position).add(eye)
     }else{
       target.copy(origin);target.y+=.703
       const lift=T.MathUtils.smoothstep(origin.y,.94,2.85)
      const r=T.MathUtils.lerp(cam.aspect<.8?2.18:2.40,cam.aspect<.8?3.22:2.68,lift)
      // The track table sits just in front of the boarding gate.
      if(lift<1)eye.y=Math.max(eye.y,.16*(1-lift)-.8*lift)
       cam.position.copy(target).addScaledVector(eye,r)
       cam.position.y=Math.max(1.52,cam.position.y)
     }
     cam.fov=pov?79:cam.aspect<1?T.MathUtils.lerp(79,59,T.MathUtils.smoothstep(origin.y,.9,2.85)):48
     cam.lookAt(target);cam.updateProjectionMatrix()
   },
   stats:()=>car?{type,index:spin.cabs.indexOf(car),height:origin.y,pov,az}:null
 }
}
