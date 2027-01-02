import * as T from 'three'
import {yardModel} from './props24.js'
import {beach} from './island.js'
import {tr} from './island-language.js'

const {sin,cos,PI}=Math
const {lerp,smoothstep:ss}=T.MathUtils
export const broomIcon='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m27 4-13 13m-3-2 6 6-5 7-10-10zM7 23l4-3m0 6 3-4M7 4v7M4 7.5h6m14 10v9M20 22h8"/></svg>'
const phoneIcon='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M9 3l5 7-4 4q2 5 8 8l4-4 7 5-3 5C16 32 0 14 4 6zM19 4q8 1 9 9M18 9q4 1 5 5"/></svg>'
function dust(parent){
 const count=96,g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage)
 const data=new T.BufferAttribute(new Float32Array(2*count),2).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',p);g.setAttribute('fade',data)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec2 fade;varying vec2 spark;
   void main(){spark=fade;vec4 pos=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*pos;gl_PointSize=clamp((fade.y<.5?63.:91.)*sqrt(max(.0,fade.x))/max(.2,-pos.z),1.,56.);}`,
  fragmentShader:`varying vec2 spark;
   void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float r=dot(p,p);
    float ray=exp(-14.*min(p.x,p.y))*max(0.,1.-r);
    float gold=1.-step(.5,spark.y);
    vec3 col=mix(vec3(.39,.85,1.),vec3(1.,.675,.158),gold);
    gl_FragColor=vec4(col,spark.x*(exp(-r*6.)*.8+ray*gold*.62));}`})
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=8;parent.add(obj)
 const tail=new T.Vector3(),history=Array.from({length:count},()=>new T.Vector3())
 let last=0,index=0
 const update=(t,f,frame)=>{
  frame.localToWorld(tail.set(0,0,-1.034))
  if(!last||t<last||t-last>.36){for(const q of history)q.copy(tail);last=t}
  if(t-last>.009){index=(index+1)%count;history[index].copy(tail);last=t}
  const moving=f?.broom?f.lean:0
  const surfing=moving>.18&&f.y<1.75&&beach(f.x,f.z)<-.34
  const gust=f?.broom?(f.settle?1-ss(f.settle,0,.54):1-ss(f.age,.48,.94)):0
  let i=0
  for(;i<(moving>.05?62:13);i++){
   const u=(i*.618+t*(.79+.07*(i%5)))%1,a=i*2.4+u*3.7
   const q=history[(index+count-Math.floor(u*32))%count],r=.033+u*.19
   p.setXYZ(i,q.x+r*cos(a),q.y+r*sin(a)+.22*u,q.z+sin(1.7*a)*r)
   data.setXY(i,(1-u)*(.46+moving*.72)*(.72+.28*sin(t*9+i)),0)
  }
  if(surfing||gust>.01){
   for(let k=0;k<34;k++,i++){
    const u=(t*1.84+k*.618)%1,a=k*2.4,side=k%2?1:-1
    if(surfing){
     const width=side*(.11+.7*u),length=.55+1.9*u
     p.setXYZ(i,f.x+cos(f.yaw)*width-sin(f.yaw)*length,.017+.24*sin(PI*u),f.z-sin(f.yaw)*width-cos(f.yaw)*length)
    }else p.setXYZ(i,f.x+cos(a)*u*1.06,f.base+.052+.16*sin(PI*u),f.z+sin(a)*u*1.06)
    data.setXY(i,(1-u)*(surfing?.68:gust*.43),1)
   }
  }
  g.setDrawRange(0,i);p.needsUpdate=data.needsUpdate=true
 }
 update.dispose=()=>{obj.removeFromParent();g.dispose();m.dispose()}
 return update
}
export function yard(parent,block,obstacle,floorY,effect,free){
 const frame=new T.Group(),booth=new T.Group(),sparks=dust(parent)
 parent.add(frame,booth)
 const broom={kind:'visit',id:'sapu',x:2.54,z:1.12,title:['Naik Sapu Terbang','Ride Flying Broom'],icon:broomIcon}
 let parkedYaw=1.36
 function park(at){
  const ok=Number.isFinite(at?.x)&&Number.isFinite(at.z)&&Number.isFinite(at.yaw)&&free(at.x,at.z)&&beach(at.x,at.z)>-.22
  broom.x=ok?at.x:2.54;broom.z=ok?at.z:1.12;parkedYaw=ok?at.yaw:1.36
  parked.set(broom.x,floorY(broom.x,broom.z)+.306,broom.z)
  frame.position.copy(parked);frame.rotation.set(0,parkedYaw,0)
 }
 const rush={value:0},breeze={value:0}
 const phone={kind:'visit',id:'telepon',x:-11.89,z:3.121,title:['Angkat Telepon','Pick up phone'],icon:phoneIcon}
 const parked=new T.Vector3(broom.x,floorY(broom.x,broom.z)+.306,broom.z)
 frame.position.copy(parked);frame.rotation.y=1.36
 booth.position.set(phone.x,floorY(phone.x,phone.z),phone.z)
 block(phone.x,phone.z,.75,.53);obstacle(phone.x,phone.z,.75,1.945,.55)
 let receiver,wire,started=-10,called=false,perched=false,notice
 const load=(path,root)=>{
   const scene=yardModel(path)
   scene.traverse(o=>{
    o.layers.mask=parent.layers.mask
    if(!o.isMesh)return
    o.castShadow=!o.material.transparent;o.receiveShadow=true
   if(path==='telepon'&&o.name!=='Wire'&&o.name!=='Receiver')o.userData.snow=3
    if(o.material.map)o.material.map.anisotropy=8
   if(o.name==='Hood'){o.material.depthWrite=false;o.material.side=T.DoubleSide;o.renderOrder=2;o.userData.snow=3}
   if(path==='sapu'){
    o.material.customProgramCacheKey=()=> 'flex25'
    o.material.onBeforeCompile=s=>{
     s.uniforms.uBreeze=breeze;s.uniforms.uSpeed=rush
     s.vertexShader='uniform float uBreeze,uSpeed;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float rear=smoothstep(.08,1.1,-position.z),brush=smoothstep(.59,1.1,-position.z);
     float sweep=uBreeze*5.+position.z*3.;
     transformed.y+=rear*(.017+.038*uSpeed)*sin(sweep)+brush*.014*sin(17.*uBreeze+position.x*40.);
     transformed.x+=rear*rear*(.011+.032*uSpeed)*cos(sweep*.72+position.y*6.);
     `)
    }
   }
    if(o.name==='Receiver')receiver=o
    if(o.name==='Wire')wire=o
   })
   root.add(scene)
 }
 load('sapu',frame);load('telepon',booth)
 // The cradle origin sits halfway up the handle, away from the loudspeakers.
 const grip=new T.Group(),hook=new T.Vector3(-.102,1.23,.176)
 const localEar=new T.Vector3(),handsetQ=new T.Quaternion()
 const earRotation=new T.Quaternion().setFromEuler(new T.Euler(0,-1.571,.43,'YXZ'))
 const restQ=new T.Quaternion(),lead=new T.Vector3()
 const cable=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(145*6*3),3).setUsage(T.DynamicDrawUsage)
 const idx=[]
 for(let i=0;i<144;i++)for(let k=0;k<6;k++){
   const a=6*i+k,b=6*i+(k+1)%6
   idx.push(a,b,b+6,a,b+6,a+6)
 }
 cable.setAttribute('position',coords);cable.setIndex(idx)
 wire.geometry=cable;wire.frustumCulled=false
 wire.material.dispose();wire.material=new T.MeshBasicMaterial({color:0x232535,side:T.DoubleSide})
 receiver.parent.add(grip);grip.position.copy(hook);grip.add(receiver);receiver.position.sub(hook)
 function cord(){
  grip.localToWorld(lead.set(0,-.17,-.012));booth.worldToLocal(lead)
  for(let i=0;i<=144;i++){
   const u=i/144,bow=sin(PI*u),loop=32*PI*u
   const x=lerp(-.111,lead.x,u)-.127*bow+.009*bow*cos(loop)
   const y=lerp(.912,lead.y,u)-(.105+Math.max(0,lead.z-.2)*.34)*bow
   const z=lerp(.128,lead.z,u)+.246*bow+.01*bow*sin(loop)
   for(let j=0;j<6;j++){
    const q=j*PI/3
    coords.setXYZ(6*i+j,x+.006*cos(q),y+.005*sin(q),z+.005*sin(q+PI*u))
   }
  }
  coords.needsUpdate=true
 }
 cord()
 function handset(t,hero,state){
  const age=t-started
  if(age<0||age>2.25&&!called)return
  const k=ss(age,.03,.64)*(1-ss(age,1.53,2.16))
  called=age<2.17
  hero.localToWorld(localEar.set(-.203,1.043,.058))
  booth.worldToLocal(localEar)
  grip.position.lerpVectors(hook,localEar,k)
  grip.position.z+=.165*sin(PI*k);grip.position.y+=.054*sin(PI*k)
  grip.quaternion.slerpQuaternions(restQ,handsetQ.copy(hero.quaternion).multiply(earRotation),k)
  grip.scale.setScalar(1-.227*k)
  grip.updateWorldMatrix(true,true)
  if(k>0){state.receiver=grip;state.pickupPhone=k;state.mood='curious'}
  cord()
 }
 const stick=new T.Vector3(),arc=new T.Vector3(),start=new T.Vector3()
 function launch(f,cat){
   f.broom=frame;f.errors=[0,0];f.straddle=0;f.perch=!cat.active&&!cat.from&&!cat.frozen
   f.pitch=0;f.target=4.84
  perched=f.perch
   start.copy(cat.rig.root.position)
 }
 function fly(f,t){
   const seated=ss(f.age,0,.57)*(1-ss(f.settle||0,.04,.52))
   f.straddle=seated
   const attach=ss(f.age,0,.35),drop=ss(f.settle||0,.21,.54)
   frame.position.set(f.x,f.y+.523+.042*f.weight,f.z)
   frame.position.lerp(parked,1-attach)
if(drop){
 if(!f.landingPad){
  const x=f.x+.47*cos(f.yaw),z=f.z-.47*sin(f.yaw)
  f.landingPad=free(x,z)&&beach(x,z)>-.22?{x,z,yaw:f.yaw}:{x:f.x,z:f.z,yaw:f.yaw}
 }
 const at=f.landingPad
 frame.position.y=lerp(frame.position.y,floorY(at.x,at.z)+.306,drop)
 frame.position.x=lerp(f.x,at.x,drop);frame.position.z=lerp(f.z,at.z,drop)
}
   frame.rotation.set(f.pitch,f.yaw+Math.atan2(sin(parkedYaw-f.yaw),cos(parkedYaw-f.yaw))*(1-attach),-f.bank*.84,'YXZ')
   frame.updateMatrixWorld(true)
 }
 function tick(t,f,cat){
  breeze.value=t;rush.value=f?.broom?f.lean:0
   if(!f?.broom){
     if(perched){
   perched=false
       cat.rig.root.rotation.set(0,cat.yaw,0)
       cat.rig.root.scale.setScalar(1)
       cat.rig.shade.visible=!cat.active
     }
     frame.position.copy(parked);frame.position.y+=.041*sin(2.35*t)
     frame.rotation.set(.027*sin(t*2.11),parkedYaw+.027*sin(t*1.62),0,'YXZ')
   }
   if(notice&&t-started>2.29){if(notice.el.textContent===notice.text)notice.el.hidden=true;notice=null}
   sparks(t,f,frame)
 }
 function perch(cat,f,t,dt){
  if(!f?.perch)return false
  if(cat.frozen){
   if(perched){
    cat.rig.root.rotation.set(0,cat.yaw,0)
    cat.rig.root.scale.setScalar(1)
    cat.rig.shade.visible=!cat.active
    perched=f.perch=false
   }
   return false
  }
   const root=cat.rig.root
   const u=ss(f.age,.012,.68)*(1-ss(f.settle||0,0,.49))
  if(f.settle){
   let sx=f.x-.62*cos(f.yaw),sz=f.z+.62*sin(f.yaw)
   if(!(free(sx,sz)&&beach(sx,sz)>-.22)){
    const p=free(f.x,f.z)&&beach(f.x,f.z)>-.22?f:f.safe
    sx=p.x;sz=p.z
   }
   start.set(sx,floorY(sx,sz),sz)
  }
   frame.localToWorld(stick.set(0,.028,.691))
   arc.copy(start).lerp(stick,u);arc.y+=.355*sin(PI*u)
   root.position.copy(arc);root.quaternion.copy(frame.quaternion)
   root.rotateY(.18*sin(t*1.5));root.rotateZ(.21*f.bank)
   root.scale.setScalar(1-.055*u)
   cat.rig.shade.visible=false
   cat.rig.animate(dt,false,false,0,true,0,false,u)
   cat.x=f.safe.x;cat.z=f.safe.z;cat.yaw=f.yaw;cat.route=null;cat.stuck=0
   if(f.settle&&u===0){cat.x=start.x;cat.z=start.z}
   return true
 }
 return {broom,phone,fly,launch,tick,perch,
  park,save:()=>({x:broom.x,z:broom.z,yaw:parkedYaw}),
   cancelCall(){
    if(!called&&!notice)return
    called=false;started=-10
    grip.position.copy(hook);grip.quaternion.copy(restQ);grip.scale.setScalar(1)
    grip.updateWorldMatrix(true,true);cord()
    if(notice&&notice.el.textContent===notice.text)notice.el.hidden=true
    notice=null
   },
  handset,get calling(){return called},
   call(t,hint){
    if(t-started<2.18)return
    called=true;started=t;effect?.('payphone')
    hint.hidden=false;hint.textContent=tr('Koin masuk. Terdengar nada sambung.','Coin accepted. Dial tone.')
    notice={el:hint,text:hint.textContent}
   },
   stats(){return {loaded:frame.children.length+booth.children.length,called,ear:grip.position.toArray(),position:frame.position.toArray()}},
   dispose(){
  cable.dispose()
     for(const node of [frame,booth]){node.traverse(o=>{if(o.isMesh)o.material.dispose()});node.removeFromParent()}
     sparks.dispose()
   }
 }
}
