import * as T from 'three'
import {props,deck} from './floorplan.js'

const pi=Math.PI
export function canvasMap(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 draw(el.getContext('2d'),w,h)
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace
 return map
}
function materialMap(type,rand){
 return canvasMap(1024,512,(c,w,h)=>{
  c.fillStyle='#e9dbc7';c.fillRect(0,0,w,h)
  if(type==='timber'||type==='boards'){
   const count=type==='boards'?9:4
   for(let i=0;i<count;i++){
    const y=h*i/count
    c.fillStyle='rgba(89,34,8,'+(.02+rand()*.17)+')';c.fillRect(0,y,w,h/count)
    for(let j=0;j<175;j++){
     const start=rand()*w*1.4-.4*w,o=y+rand()*h/count
     c.strokeStyle=rand()<.57?'rgba(71,34,7,.15)':'rgba(255,228,171,.29)'
     c.lineWidth=rand()*1.6+.25;c.beginPath();c.moveTo(start,o)
     c.bezierCurveTo(start+135,o-6*rand(),start+275,o+rand()*10,start+rand()*680,o+3*rand())
     c.stroke()
    }
    for(let j=0;j<3;j++){
     const l=rand()*w,b=y+(rand()*.7+.15)*h/count
     c.strokeStyle='#4d2e1a55'
     for(let r=1;r<5;r++){c.beginPath();c.ellipse(l,b,r*5,r*1.6,0,0,pi*2);c.stroke()}
    }
    c.fillStyle='#593c24';c.fillRect(0,y,w,3);c.fillStyle='#ffebc6';c.fillRect(0,y+3,w,1.5)
   }
  }else{
   for(let j=0;j<16000;j++){
    const x=rand()*w,y=rand()*h
    c.fillStyle=rand()<.6?'#5c403110':'#ffffff24'
    c.fillRect(x,y,rand()*4+1,rand()*6+1)
   }
   for(let i=0;i<45;i++){
    let x=rand()*w,y=rand()*h
    c.strokeStyle='#55392440';c.lineWidth=rand()*1.7;c.beginPath();c.moveTo(x,y)
    for(let j=0;j<10;j++){x+=rand()*10-5;y+=rand()*6;c.lineTo(x,y)}
    c.stroke()
   }
   if(type==='tile'){
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
     const x=i*128,y=j*128
     c.strokeStyle='#533e31a1';c.lineWidth=1.8;c.strokeRect(x,y,128,128)
     c.fillStyle='rgba(100,68,41,'+rand()*.12+')';c.fillRect(x,y,128,128)
    }
   }
  }
  const im=c.getImageData(0,0,w,h),a=im.data
  for(let i=0;i<a.length;i+=4){
   const n=(rand()-.5)*28
   for(let k=0;k<3;k++)a[i+k]+=n
  }
  c.putImageData(im,0,0)
 })
}

export function buildHall(scene,renderer,opt){
 let seed=12289
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 const max=renderer.capabilities.getMaxAnisotropy()
 const low=opt.quality==='low'
 const fans=[],group=new T.Group()
 scene.add(group)
 scene.background=new T.Color(0xffdfa9)
 scene.fog=new T.FogExp2(0xefcb99,.014)
 const sun=new T.DirectionalLight(0xffe6ba,4.75)
 sun.position.set(-25,16,-9)
 const fill=new T.HemisphereLight(0xfff3e8,0xc3bbba,1.34)
 const rim=new T.DirectionalLight(0xc5e5ff,.58);rim.position.set(4,6,10)
 scene.add(sun,fill,rim)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 sun.castShadow=true
 sun.shadow.mapSize.setScalar(low?1024:opt.quality==='high'?4096:2048)
 Object.assign(sun.shadow.camera,{left:-26,right:26,top:20,bottom:-20,near:.2,far:72})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00018;sun.shadow.normalBias=.025
 const mats={}
 for(const [name,u,v] of [['timber',1,1],['boards',3,2],['plaster',2,1],['tile',4,10]]){
  const map=materialMap(name,rand)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(u,v);map.anisotropy=max
  mats[name]=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:name==='plaster'?.019:.034,roughness:name==='tile'?.61:.83})
 }
 mats.steel=new T.MeshStandardMaterial({metalness:.27,roughness:.5})
 mats.solid=new T.MeshStandardMaterial({roughness:.77})
 mats.glass=new T.MeshBasicMaterial({toneMapped:false})
 const geo={block:new T.BoxGeometry(),tube:new T.CylinderGeometry(.5,.5,1,10),sphere:new T.SphereGeometry(.5,12,8)}
 const buckets=new Map(),d=new T.Object3D(),up=new T.Vector3(0,1,0)
 function put(key,mat,color){
  const id=key+'/'+mat
  if(!buckets.has(id))buckets.set(id,[])
  d.updateMatrix()
  buckets.get(id).push([d.matrix.clone(),new T.Color(color)])
 }
 function block(mat,color,x,y,z,w,h,l,rx=0,ry=0,rz=0){
  d.position.set(x,y,z);d.rotation.set(rx,ry,rz,'YXZ');d.scale.set(w,h,l);put('block',mat,color)
 }
 function bar(a,b,r,color,mat='timber',tube=false){
  const v=new T.Vector3(...b),u=new T.Vector3(...a)
  d.position.lerpVectors(u,v,.5);d.scale.set(r,u.distanceTo(v),r)
  d.quaternion.setFromUnitVectors(up,v.sub(u).normalize())
  put(tube?'tube':'block',mat,color)
 }
 function plane(map,x,y,z,w,h,ry=0,flat=false){
  map.anisotropy=max
  const g=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false,transparent:true,depthWrite:false}))
  g.position.set(x,y,z);g.rotation.y=ry;if(flat)g.rotateX(-pi/2)
  group.add(g);return g
 }
 const wood=0xaf7642,edge=0xe0a167,rich=0x825338,steel=0x584940,ink=0x314043,cream=0xfff1d8
 const paper=canvasMap(512,300,c=>{
  c.fillStyle='#f9ebd6';c.fillRect(0,0,512,300)
  c.fillStyle='#9a452e';c.font='bold 46px Georgia';c.fillText('BUKU SD',38,78)
  c.fillStyle='#80684b';c.font='bold 26px Arial';c.fillText('SD NOSTALGIA   •   KELAS VI',38,124)
  for(let i=0;i<95;i++)c.fillRect(37+4*i,175,rand()*3,72)
 })
 const notice=canvasMap(1536,426,c=>{
  c.fillStyle='#284338';c.fillRect(0,0,1536,426)
  c.strokeStyle='#a7baa520'
  for(let i=0;i<1200;i++){
   c.lineWidth=rand()*9;c.beginPath();c.moveTo(rand()*1536,rand()*426);c.lineTo(rand()*1536,rand()*426);c.strokeStyle='#eafada04';c.stroke()
  }
  c.textAlign='center';c.fillStyle='#ffe9ac';c.font='italic bold 86px Georgia';c.fillText('★   SD NOSTALGIA   ★',768,162)
  c.fillStyle='#e2e6ce';c.font='italic 52px Georgia';c.fillText('Bermain jujur, menang bersama!',768,258)
  c.strokeStyle='#e8dfb7';c.lineWidth=4;c.beginPath();c.moveTo(311,295);c.quadraticCurveTo(724,280,1249,302);c.stroke()
  for(const x of [120,1410]){
   c.beginPath();c.moveTo(x-80,232);c.lineTo(x+70,173);c.lineTo(x-9,280);c.lineTo(x-29,239);c.lineTo(x+70,173);c.lineTo(x-51,235);c.closePath();c.stroke()
  }
 })
 const time=canvasMap(384,384,c=>{
  c.translate(192,192);c.beginPath();c.arc(0,0,183,0,2*pi);c.fillStyle='#fff6de';c.fill();c.strokeStyle='#4e372c';c.lineWidth=17;c.stroke()
  c.font='bold 32px Georgia';c.fillStyle='#2e221a';c.textAlign='center'
  for(let i=1;i<=12;i++)c.fillText(i,137*Math.sin(i*pi/6),11-137*Math.cos(i*pi/6))
  c.beginPath();c.moveTo(0,125);c.lineTo(0,0);c.lineTo(76,40);c.lineWidth=10;c.stroke()
 })
 const insignia=(red)=>canvasMap(256,448,c=>{
  c.fillStyle=red?'#ad492d':'#195e76';c.beginPath();c.moveTo(0,0);c.lineTo(256,0);c.lineTo(256,383);c.lineTo(128,448);c.lineTo(0,383);c.fill()
  c.strokeStyle='#ffe5a1';c.lineWidth=6;c.strokeRect(14,15,228,343)
  c.beginPath();c.arc(128,154,87,0,pi*2);c.stroke();c.fillStyle='#ffe5a1';c.textAlign='center';c.font='bold 84px Georgia';c.fillText('SJ',128,178)
  c.font='bold 29px Georgia';c.fillText(red?'REGU MERAH':'REGU BIRU',128,310)
 })
 const flags=[insignia(false),insignia(true)]
 block('tile',0xbcb5a7,0,-.13,0,30.5,.26,42.5)
 const glass=canvasMap(768,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#fffdf4');grad.addColorStop(.62,'#fff2bc');grad.addColorStop(1,'#e2ad64')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let i=0;i<72;i++){
   c.beginPath();c.arc(rand()*w,h-rand()*94,17+rand()*65,0,pi*2);c.fillStyle='#9884411a';c.fill()
  }
  c.fillStyle='#fff9ea52';c.fillRect(0,0,w,h)
 })
 const bloom=canvasMap(256,192,c=>{
  const grad=c.createRadialGradient(128,96,0,128,96,108)
  grad.addColorStop(0,'#ffdfa3af');grad.addColorStop(.57,'#ffd49c44');grad.addColorStop(1,'#ffbd6500')
  c.fillStyle=grad;c.fillRect(0,0,256,192)
 })
 for(const s of [-1,1]){
  block('plaster',0xe6dac8,0,6.43,21.18*s,30,.4+12.6,.36)
  block('plaster',0xb78b56,0,1.32,20.98*s,30,2.64,.09)
  block('plaster',0xd7b88d,s*15.2,3.32,0,.4,6.64,42)
  block('plaster',0xd3c2ad,s*15.2,12.37,0,.4,2.76,42)
  for(let j=0;j<6;j++){
   const z=-17.5+j*7
   if(s<0){
    const shaft=plane(bloom,-14.38,8.9,z,12,10,pi/2)
    shaft.material.blending=T.AdditiveBlending
   }
   plane(glass,s*15.11,8.79,z,6.88,4.55,-s*pi/2)
   for(let k=-3;k<=3;k++)block('steel',steel,14.96*s,8.79,z+1.05*k,.16,4.52,k%3?.061:.13)
   for(let k=-2;k<=2;k++)block('steel',steel,14.96*s,8.79+k*1.11,z,.16,.07,6.58)
   block('timber',wood,14.87*s,6.52,z,.4,.18,6.86)
   block('plaster',0xe2cda9,15*s,8.6,z-3.48,.65,5.1,.56)
   for(const y of [.45,2.46,4.17])block('timber',rich,14.94*s,y,z,.15,.21,7)
   if(j%2)for(let k=0;k<6;k++)block('timber',k%2?edge:wood,s*14.78,2.2,z-1.62+k*.63,.09,2.71,.61)
  }
  for(const y of [.25,2.84,4.14,11.64])block('timber',rich,0,y,20.85*s,30,.22,.22)
  for(const x of [-11.2,-7.4,0,7.4,11.2]){
   block('timber',wood,x,2.17,s*20.76,.34,4.3,.3)
   if(x)bar([x,2.6,20.73*s],[x,4.37,18.56*s],.21,steel)
  }
  plane(time,0,9.69,s*20.7,1.31,1.31,s>0?pi:0)
  for(const x of [-6.97,6.97])plane(flags[s<0?1:0],x,10.36,16*s,1.42,2.54,s>0?pi:0).material.side=T.FrontSide
  for(const z of [-16.55,-8.6,0,8.6,16.55]){
   bar([11.21*s,3.12,z],[13*s,4.49,z],.175,steel)
   bar([11.21*s,11.4,z],[9*s,12.83,z],.17,steel)
  }
  // Two sloping banks of planked ceiling and a central row of skylights.
  const pitch=.147
  block('boards',0x977254,8.13*s,13.97,0,14.38,.2,43,0,0,-s*pitch)
  for(let i=0;i<=16;i++)block('steel',steel,s*(1.15+i*.862),15.04-i*.128,0,.077,.09,42)
  for(let i=0;i<7;i++){
   const z=i*6-18
   bar([0,15.26,z],[s*15.1,12.96,z],.22,steel)
   block('steel',steel,s*7.5,12.83,z,15,.19,.16)
   for(let k=0;k<5;k++){
    const x=2.9*k
    bar([s*x,12.91,z],[s*(x+1.38),15.04-.15*(x+1.38),z],.102,steel)
    bar([s*(x+1.38),15.04-.15*(x+1.38),z],[s*(x+2.85),12.91,z],.102,steel)
   }
  }
 }
 block('glass',0xffedbc,0,15.23,0,2.33,.1,42.1)
 for(let z=-21;z<=21;z+=1.5)block('steel',steel,0,15.09,z,2.6,.16,.09)
 const shade=canvasMap(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#230c00ab');grad.addColorStop(.67,'#210a005a');grad.addColorStop(1,'#1a0a0000')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 const shadows=[]
 for(const {kind,x,y,z,w,h,d:l,angle:s} of props){
  const plank=(a,b,c,u,v,o,col=wood,rot=0)=>block('timber',col,x+a,y+b,z+c,u,v,o,0,0,rot)
  const leg=(a,b,c,u,v,o,col=steel)=>block('steel',col,x+a,y+b,z+c,u,v,o)
  if(['crate','scaffold','desk','chair','column','books','shelf'].includes(kind))shadows.push([x,y+.012,z,w*1.87,l*1.88])
  switch(kind){
   case 'column':
    plank(0,h/2,0,w,h,l,rich)
    for(const height of [.45,4.47,6.02,11.99])leg(0,height,0,w+.07,.18,l+.07)
    for(const dir of [-1,1])bar([x,2.96,z],[x,4.33,z+dir*1.56],.15,rich)
    break
   case 'board':
    plank(0,h/2,0,w,h,l,rich)
    plane(notice,x,y+h/2,z-.135*s,w-.23,h-.23,s>0?pi:0)
    plank(0,.04,-s*.13,w+.1,.14,.34,edge);break
   case 'deck':
    block('boards',wood,x,y+h/2,z,w,h,l)
    for(const m of [-1,1])leg(0,.11,l*m*.495,w,.23,.11)
    for(const m of [-1,1])leg(w*.495*m,.11,0,.11,.23,l)
    break
   case 'rail':case 'railZ':
    for(const b of [.56,1.03])leg(0,b,0,w,.088,l)
    for(let i=0,n=Math.ceil(Math.max(w,l)/2);i<=n;i++)leg(w*(i/n-.5),.53,l*(i/n-.5),.092,1.06,.092)
    break
   case 'ramp':{
    const a=-s*Math.atan(h/l),len=Math.hypot(l,h)
    block('boards',0xc4955b,x,y-.1,z,w,.21,len,a)
    for(let j=-7;j<=7;j++)block('timber',edge,x,y+j*h/16+.043,z+j*s*l/16,w,.064,.117,a)
    for(const k of [-1,1])block('timber',rich,x+k*1.3,y-.15,z,.15,.26,len,a)
    break
   }
   case 'crate':{
    const u=w/2
    plank(0,u,0,w-.09,w-.08,w-.09,[0xbf8a52,0xad784d,0xd19969][Math.floor(Math.abs(x+z))%3])
    for(const r of [-1,1]){
     for(const q of [-1,1]){
      plank(r*(u-.062),u,q*(u-.062),.123,w,.123,edge)
      plank(0,u+r*(u-.075),q*(u-.036),w-.04,.152,.09,edge)
      plank(r*(u-.036),u+q*(u-.075),0,.09,.152,w-.04,edge)
      for(const k of [-1,1])leg(k*(u-.093),u+r*(u-.075),q*(u+.015),.044,.044,.014)
     }
     plank(0,u,r*(u-.018),w*1.18,.167,.083,0xd89c63,pi/4)
     block('timber',0xd39962,x+r*(u-.018),y+u,z,w*1.18,.16,.077,0,pi/2,pi/4)
    }break
   }
   case 'scaffold':
    for(const r of [-1,1])for(const m of [-1,1]){
     const a=x+(w/2-.132)*r,c=z+(l/2-.132)*m
     bar([a,y,c],[a,y+h,c],.137,0xc39d55,'solid',true)
     for(let b=.5;b<h;b+=.54)bar([a,y+b,c],[a,y+b+.053,c],.164,0x766232,'solid',true)
     bar([a,y+.14,c],[a,y+h-.29,z*2-c],.089,0xc6a358,'solid',true)
     bar([a,y+.14,c],[x*2-a,y+h-.29,c],.089,0xd9a75e,'solid',true)
    }
    plank(0,h-.1,0,w,.2,l);plank(0,.29,0,w,.15,l)
    for(const dx of [-.73,.73])plank(dx,1.14,0,1.39,1.55,2.51,0xad773f)
    break
   case 'desk':case 'chair':{
    const top=kind==='desk'?.844:.481
    plank(0,top,0,w,.104,l,0xc58545)
    if(kind==='desk')plank(0,top-.164,0,w-.075,.222,l-.075,rich)
    else plank(0,.863,s*.25,w,.239,.078)
    for(const r of [-1,1])for(const m of [-1,1]){
     const ht=kind==='chair'&&s===m?.99:top
     leg((w/2-.058)*r,ht/2,(l/2-.056)*m,.067,ht,.067)
    }
    break
   }
   case 'books':
    block('solid',x<0?0xc0976c:0xad7950,x,y+h/2,z,w,h,l)
    block('solid',0xd8b883,x,y+h/2,z,.126,h+.008,l+.01)
    plane(paper,x,y+.24,z+l/2+.008,.36,.2)
    for(let i=0;i<6;i++)block('solid',[cream,0x853846,0x477476][i%3],x+.19,y+h+i*.026,z,.31,.027,.39,0,i*.034)
    break
   case 'shelf':
    for(let j=0;j<5;j++)plank(0,.1+.61*j,0,w,.081,l,rich)
    for(const k of [-1,1])plank(k*w*.48,h/2,0,.095,h,l)
    for(let i=0;i<4;i++)for(let j=0;j<12;j++){
     const b=.29+rand()*.225
     block('solid',[0x487775,0x9f5539,0x9f864d,0x313f49,0x9f3f27][j%5],x-1+j*.164,y+.14+i*.61+b/2,z,.144,b,.4)
    }
    break
   case 'fan':{
    bar([x,11.43,z],[x,13.34,z],.077,steel,'steel',true)
    bar([x,11.31,z],[x,11.59,z],.46,cream,'solid',true)
    const g=new T.Group();group.add(g);g.position.set(x,11.34,z)
    for(let j=0;j<3;j++){
     const blade=new T.Mesh(new T.BoxGeometry(1.75,.044,.256),new T.MeshStandardMaterial({color:0xd8d2b7}))
     const a=2*pi*j/3
     blade.rotation.set(.14,a,0,'YXZ');blade.position.set(Math.cos(a),0,-Math.sin(a));g.add(blade)
    }
    fans.push(g);break
   }
  }
 }
 for(let j=0;j<72;j++){
  const x=(rand()-.5)*23,z=(rand()-.5)*36
  block('solid',j%4?0xede4cf:0x936439,x,.024,z,.34,.018,.47,0,rand()*pi)
 }
 for(const [key,items] of buckets){
  const [g,m]=key.split('/'),mesh=new T.InstancedMesh(geo[g],mats[m],items.length)
  items.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)})
  mesh.castShadow=m!=='glass';mesh.receiveShadow=true;group.add(mesh)
 }
 const ao=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),shadows.length)
 shadows.forEach(([x,y,z,w,l],i)=>{d.rotation.set(0,0,0);d.position.set(x,y,z);d.scale.set(w,1,l);d.updateMatrix();ao.setMatrixAt(i,d.matrix)})
 group.add(ao)
 // Soft creases where timber meets the plaster and the floor.
 const edgeFade=canvasMap(64,128,c=>{
  const g=c.createLinearGradient(0,0,0,128)
  g.addColorStop(0,'#26170700');g.addColorStop(.62,'#26170730');g.addColorStop(1,'#1b0b008e')
  c.fillStyle=g;c.fillRect(0,0,64,128)
 })
 for(const s of [-1,1]){
  for(const y of [1.1,5.75]){
   plane(edgeFade,0,y,s*20.9,30,2.2,s>0?pi:0)
   if(y<2)plane(edgeFade,s*14.94,y,0,42,2.2,-s*pi/2)
  }
  const roof=plane(edgeFade,0,11.56,s*20.91,30,2.7,s>0?pi:0)
  roof.rotateZ(pi)
 }
 // Slanted shafts: view-faded light volumes, aligned to the real sun.
 const rayMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
  vertexShader:`varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pos;void main(){
   float t=pos.y+.5;
   float fade=pow(max(0.,1.-4.*pos.z*pos.z),1.5)*(.25+.75*t);
   float shafts=.72+.14*cos(pos.z*37.)+.07*sin(pos.z*87.);
   gl_FragColor=vec4(1.,.84,.57,.208*fade*shafts);
  }`})
 for(let i=0;i<6;i++){
  const geo=new T.BoxGeometry(1,1,1,1,1,24)
  const p=geo.attributes.position
  for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)-1.93*p.getY(j))
  const o=new T.Mesh(geo,rayMat);o.scale.set(8.1,9,6.2);o.position.set(-6.9,4.56,-14.6+i*7);group.add(o)
 }
 const points=new T.BufferGeometry(),a=new Float32Array(low?330:1110)
 for(let j=0;j<a.length;j+=3)a.set([rand()*28-14,rand()*10+.5,rand()*42-21],j)
 points.setAttribute('position',new T.BufferAttribute(a,3))
 const dust=new T.Points(points,new T.PointsMaterial({size:.035,color:0xffedab,transparent:true,opacity:.64,depthWrite:false,blending:T.AdditiveBlending}))
 group.add(dust)
 return t=>{
  fans.forEach((o,i)=>o.rotation.y=t*(1.82+.16*i))
  dust.position.set(.32*Math.cos(t*.52),.25*Math.sin(t*.73),.31*Math.sin(t*.65))
 }
}
