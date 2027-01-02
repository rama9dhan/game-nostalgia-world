import {relief27} from './island.js'
import * as T from 'three'
import {beach} from './island.js'

// Use the same lane/noise thresholds as the planar reflection material.
const fract=n=>n-Math.floor(n)
function hash(x,z){
 let a=fract(x*.1031),b=fract(z*.103),c=fract(x*.0973)
 const f=a*(b+33.33)+b*(c+33.33)+c*(a+33.33)
 return fract((a+b+2*f)*(c+f))
}
function noise(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=T.MathUtils.smoothstep(x-a,0,1),v=T.MathUtils.smoothstep(z-b,0,1)
 return T.MathUtils.lerp(T.MathUtils.lerp(hash(a,b),hash(a+1,b),u),T.MathUtils.lerp(hash(a,b+1),hash(a+1,b+1),u),v)
}
export function contactFX(parent){
 const stamp=document.createElement('canvas')
 stamp.width=64;stamp.height=128
 const c=stamp.getContext('2d');c.filter='blur(1px)'
 c.fillStyle='#fff';c.beginPath();c.roundRect(5,5,54,118,26);c.fill()
 c.globalCompositeOperation='destination-out'
 for(let i=0;i<9;i++)c.fillRect(11,18+11*i,42,2)
 const sole=new T.CanvasTexture(stamp),d=new T.Object3D()
 const make=(g,n,mat)=>{
  const o=new T.InstancedMesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,...mat}),n)
  o.count=0;o.frustumCulled=false;parent.add(o);return o
 }
 const marks=make(new T.PlaneGeometry(.121,.249).rotateX(-Math.PI/2),64,{map:sole,opacity:.63})
 const fades=new T.InstancedBufferAttribute(new Float32Array(64),1)
 marks.geometry.setAttribute('soleAlpha',fades)
 marks.material.onBeforeCompile=s=>{
  s.vertexShader='attribute float soleAlpha; varying float vSole;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSole=soleAlpha;')
  s.fragmentShader='varying float vSole;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=vSole;\n#include <alphatest_fragment>')
 }
 const paw=document.createElement('canvas')
 paw.width=paw.height=96
 const toe=paw.getContext('2d')
 toe.fillStyle='white'
 for(const [x,y,w,h,a] of [[48,63,25,18,0],[38,71,16,12,0],[58,71,16,12,0],[18,38,9,12,-.45],[37,22,9,13,-.17],[59,22,9,13,.17],[78,38,9,12,.45]]){
  toe.beginPath();toe.ellipse(x,y,w,h,a,0,6.284);toe.fill()
 }
 const paws=make(new T.PlaneGeometry(.117,.117).rotateX(-Math.PI/2),96,{map:new T.CanvasTexture(paw),opacity:.78})
 const tracks=[],last=new WeakMap()
 const pin=document.createElement('canvas');pin.width=128;pin.height=96
 const pen=pin.getContext('2d');pen.fillStyle='#fff'
 for(const side of [-1,1])for(let j=-1;j<=1;j++){
  pen.beginPath();pen.ellipse(64+side*(42-6*j*j),47+22*j+side*4,4.2,10,side*(.63+j*.4),0,Math.PI*2);pen.fill()
 }
 const traces=make(new T.PlaneGeometry(.245,.142).rotateX(-Math.PI/2),144,{map:new T.CanvasTexture(pin),color:0x965129,opacity:.72})
 const trail=Array.from({length:144},()=>({t:-99,x:0,z:0,y:0,a:0}))
 let tip=0
 const waves=make(new T.RingGeometry(.925,1,26).rotateX(-Math.PI/2),16,{color:0xb1edff,opacity:.56})
 const drops=make(new T.IcosahedronGeometry(.016,0),112,{color:0xffffff,opacity:.86})
 const pool=[],stats={crab:0,sand:0,tire:0,lanes:0,paw:0,catWater:0,spray:0,snow:0,mud:0,water:0,soil:0}
 const pigment={sand:new T.Color(0xb78053),snow:new T.Color(0x8fa8c2),mud:new T.Color(0x4f301c),soil:new T.Color(0x955d36),water:new T.Color(0xb1e6ff)}
 let prev=null,dist=0,step=1
 function put(m,sx,sy,sz){
  d.scale.set(sx,sy,sz);d.updateMatrix();m.setMatrixAt(m.count++,d.matrix)
 }
 // A rolling trail stores arc-length samples, independent of frame rate.
 const path=[],tread=document.createElement('canvas')
 tread.width=64;tread.height=128
 const ink=tread.getContext('2d')
 ink.fillStyle='#ffffff7d';ink.fillRect(2,0,60,128);ink.strokeStyle='#fff';ink.lineWidth=9
 for(let y=-14;y<145;y+=32){
   ink.beginPath();ink.moveTo(3,y);ink.lineTo(29,y+12);ink.lineTo(60,y);ink.stroke()
 }
 const tires=make(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),1152,{map:new T.CanvasTexture(tread),opacity:.72,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1})
 const alpha=new T.InstancedBufferAttribute(new Float32Array(1152),1)
 tires.geometry.setAttribute('soleAlpha',alpha)
 tires.material.onBeforeCompile=marks.material.onBeforeCompile
 let lastTire
 function roll(t,x,y,z,yaw,mode,kind){
  if(lastTire?.mode!==mode){path.length=0;lastTire=null}
  const p={x,y,z,mode,kind},q=lastTire
  if(!kind||q?.kind!==kind||Math.hypot(q.x-x,q.z-z)>.92)lastTire=p
  else{
   const dx=x-q.x,dz=z-q.z,length=Math.hypot(dx,dz)
   if(length>.089){
    const segments=Math.ceil(length/.18)
    for(let i=0;i<segments;i++){
     const u=(i+.5)/segments,cx=q.x+dx*u,cz=q.z+dz*u
     const sand=beach(cx,cz)<5.15
     if(y>.065||y<-.115||cx< -25.35&&cx> -34&&Math.abs(cz-17.75)<1.55)continue
     const ground=mode==='snow'?'snow':sand?'sand':'soil'
     path.push({x:cx,y:q.y+(y-q.y)*u+(ground==='snow'?.048:.026),z:cz,t,angle:Math.atan2(dx,dz),length:length/segments,ground,kind})
     stats.tire+=kind==='bajaj'?3:1
     if(kind==='bajaj'&&(mode==='wet'||beach(cx,cz)<.51)&&i===0)for(const s of [-.53,.53])pool.push({x:cx+s*Math.cos(yaw),y:y+.033,z:cz-s*Math.sin(yaw),t,yaw,kind:'water',wheels:true})
    }
    lastTire=p
   }
  }
  while(path.length&&(path.length>384||t-path[0].t>=13))path.shift()
  tires.count=0
  for(const f of path){
   const board=f.kind==='board'
   for(const side of f.kind==='bajaj'?[-.509,.509,0]:board?[-.103,.103]:[0]){
    d.rotation.set(0,f.angle,0)
    const shift=f.kind==='bajaj'?(side?-.32:1.23):0
    d.position.set(f.x+side*Math.cos(f.angle)+shift*Math.sin(f.angle),f.y,f.z-side*Math.sin(f.angle)+shift*Math.cos(f.angle))
    const k=tires.count
    tires.setColorAt(k,pigment[f.ground]);alpha.setX(k,(1-T.MathUtils.smoothstep(t-f.t,6,13))*(f.ground==='soil'?.58:.98))
    put(tires,board?.045:f.kind==='bajaj'?.131:f.kind==='vespa'?.112:.057,1,f.length+.009)
   }
  }
  stats.lanes=tires.count
  if(tires.count)alpha.needsUpdate=tires.instanceMatrix.needsUpdate=tires.instanceColor.needsUpdate=true
 }
 function tick(t,x,y,z,yaw,opt,walking,wheels=false,speed=0,cats=[],airborne=false,crabs=[]){
 if(airborne){
   prev=lastTire=null;dist=path.length=pool.length=tracks.length=0
   marks.count=waves.count=drops.count=paws.count=tires.count=0
 traces.count=0
   for(const cat of cats)last.delete(cat)
   return
 }
  if(wheels){x-=.39*Math.sin(yaw);z-=.39*Math.cos(yaw)}
  const snow=opt.season==='winter',wet=opt.wet||['rain','storm'].includes(opt.weather)
  const mode=snow?'snow':wet?'wet':'dry'
  roll(t,x,y,z,yaw,mode,walking?wheels:false)
  if(prev?.mode!==mode)pool.length=0
  const travel=prev?Math.hypot(x-prev.x,z-prev.z):0
  if(walking&&travel<.76)dist+=travel
  else dist=0
  prev={x,z,mode}
  if(dist>(wheels?.28:.365)){
   dist=0;step=-step
   const px=x+step*.087*Math.cos(yaw),pz=z-step*.087*Math.sin(yaw)
   const lane=Math.min(Math.abs(Math.abs(px)-7),Math.abs(pz-4.75-13*T.MathUtils.clamp(Math.round((pz-4.75)/13),0,2)))
   const road=lane<1.41&&px> -21&&px<37&&pz<32&&pz> -6
   const pier=px< -25.3&&px> -34&&Math.abs(pz-17.75)<1.56
   const tide=beach(px,pz)<.61&&!pier
   const hard=pier||y>.05+relief27(px,pz)||px>-19.4&&px<19.8&&pz>24.2&&pz<31.92
   const poolLevel=.64*noise(px*.87,pz*.87)+.24*noise(px*3.4,pz*3.4)+.12*noise(px*15,pz*15)
   const kind=tide?'water':snow&&!wheels?'snow':!wheels&&beach(px,pz)<5.15&&!pier?'sand':wet&&road&&poolLevel>.33&&!pier?'water':hard||wheels?null:wet?'mud':'soil'
   if(kind){
    pool.push({x:px,z:pz,y:y+(snow?.046:.024),yaw:Math.PI+yaw+.075*step,t,kind,wheels})
    if(pool.length>64)pool.shift()
    stats[kind]++
   }
  }
  if(mode!==last.mode){tracks.length=0;last.mode=mode}
  for(const cat of cats){
   const p=cat.rig.root.position,old=last.get(cat)
   const dx=p.x-(old?.x??p.x),dz=p.z-(old?.z??p.z),dist=Math.hypot(dx,dz)
   if(old&&dist<.159)continue
   const s=old?-old.s:1
   last.set(cat,{x:p.x,z:p.z,s})
   const shore=beach(p.x,p.z),sand=shore<5.15&&p.y<.065
   if(!old||dist>.81||cat.perched||cat.active||cat.from||!(sand||snow||wet||p.y<.055&&shore>5.15)||Math.hypot(p.x-x,p.z-z)>17)continue
   const yaw=Math.atan2(dx,dz),u=p.x+.043*s*Math.cos(yaw),v=p.z-.043*s*Math.sin(yaw)
   const kind=snow?'snow':sand?'sand':wet?'mud':'soil'
   const lane=Math.min(Math.abs(Math.abs(u)-7),Math.abs(v-4.75-13*T.MathUtils.clamp(Math.round((v-4.75)/13),0,2)))
   const road=lane<1.41&&u> -21&&u<37&&v<32&&v> -6
   const pier=u< -25.3&&u> -34&&Math.abs(v-17.75)<1.56
   const poolLevel=.64*noise(u*.87,v*.87)+.24*noise(u*3.4,v*3.4)+.12*noise(u*15,v*15)
   const splash=!pier&&(shore<.56||(!snow&&wet&&road&&poolLevel>.33))
   if(splash)stats.catWater++
   tracks.push({x:u,y:p.y+(snow?.047:.024),z:v,t,yaw:Math.PI+yaw,kind})
   stats.paw++
   if(tracks.length>96)tracks.shift()
   pool.push({x:u,z:v,y:p.y+.028,yaw,t,kind:splash?'water':kind,cat:true})
   stats.spray++;if(pool.length>64)pool.shift()
  }
  marks.count=waves.count=drops.count=paws.count=0
 traces.count=0
 for(const o of crabs){
  const dx=o.x-(o.px??o.x),dz=o.z-(o.pz??o.z)
  if(o.active||o.dropping||Math.hypot(x-o.x,z-o.z)>16){o.px=o.x;o.pz=o.z;continue}
  if(o.px!==undefined&&dx*dx+dz*dz<.009)continue
  if(o.px!==undefined&&dx*dx+dz*dz<.49){
   const f=trail[tip++%trail.length]
   f.x=o.x;f.z=o.z;f.y=o.rig.root.position.y+.014;f.t=t;f.a=o.yaw;stats.crab++
  }
  o.px=o.x;o.pz=o.z
 }
 for(const f of trail)if(t>=f.t&&t-f.t<6.2){
  const s=1-T.MathUtils.smoothstep(t-f.t,3.2,6.2)
  d.position.set(f.x,f.y,f.z);d.rotation.set(0,f.a,0);put(traces,s,1,s)
 }
 if(traces.count)traces.instanceMatrix.needsUpdate=true
  while(tracks.length&&t-tracks[0].t>8)tracks.shift()
  for(const f of tracks){
   const k=1-T.MathUtils.smoothstep(t-f.t,5,8)
   d.position.set(f.x,f.y,f.z);d.rotation.set(0,f.yaw,0)
   paws.setColorAt(paws.count,pigment[f.kind]);put(paws,k,1,k)
  }
  while(pool.length&&t-pool[0].t>9)pool.shift()
  for(const f of pool){
   const a=t-f.t
   d.rotation.set(0,f.yaw,0)
   if(!f.cat&&f.kind!=='water'&&marks.count<64){
     const alpha=1-T.MathUtils.smoothstep(a,f.kind==='soil'?1.9:3.4,f.kind==='soil'?6.7:8.9)
     d.position.set(f.x,f.y,f.z)
     marks.setColorAt(marks.count,pigment[f.kind]);fades.setX(marks.count,alpha*(f.kind==='soil'?.82:1))
     put(marks,1,1,1)
   }
   if(f.cat||f.kind==='water'||f.kind==='soil'){
    if(a>.62||waves.count>=16)continue
    const r=.056+a*.55
    if(f.kind==='water'){d.position.set(f.x,f.y,f.z);put(waves,r,1,r)}
    if(a<.35)for(let j=0;j<7;j++){
     if(drops.count>=112)break
     const s=(1-a/.35)*(f.cat?.58:1)*(f.kind==='soil'?.69:1),b=j*2.399+f.yaw,trail=f.wheels?a*1.21:0
     drops.setColorAt(drops.count,pigment[f.kind])
     d.position.set(f.x+a*.7*Math.cos(b)+trail*Math.sin(f.yaw),f.y+(2+j*.19)*a*s,f.z+a*.75*Math.sin(b)+trail*Math.cos(f.yaw));put(drops,s,s*1.7,s)
    }
   }
  }
  if(marks.count)fades.needsUpdate=true
  for(const m of [marks,waves,drops,paws])if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
return {stats,tick,dispose(){
 for(const m of [marks,waves,drops,paws,traces,tires]){m.removeFromParent();m.dispose();m.material.map?.dispose();m.material.dispose();m.geometry.dispose()}
}}
}
