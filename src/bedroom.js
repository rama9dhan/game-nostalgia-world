import {tr} from './island-language.js'
import {records} from './storage.js'
import {outfits,appearance,complexions,hairColors} from './wardrobe.js'
import {createElement,Bed,Monitor,DoorOpen,Shirt,BookOpen,Fan,Image as Photo,Footprints} from 'lucide'
import {decor} from './decor.js'
import {album,links} from './personal.js'
import * as T from 'three'
import {prepare,interior,model,slab,mesh,tex,disposeScene} from './village.js'
import {playerActor} from './player.js'
import {gallery} from './smartphone.js'
export async function bedroom(data,save,done,wear=()=>{}){
 await prepare(interior)
 const opt=data.options
 const el=document.createElement('section')
 el.id='inside';el.innerHTML='<header><strong></strong><button style="pointer-events:auto" data-walk="portal">'+(opt.lang==='en'?'Magic Door':'Pintu Ajaib')+'</button></header><div class="roomCtl"></div><div id="computer" hidden></div><div class="curtain"></div>'
 document.body.append(el)
 const q=s=>el.querySelector(s),ctl=q('.roomCtl'),pc=q('#computer')
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.05,38)
 const r=new T.WebGLRenderer({antialias:true})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.03
 el.prepend(r.domElement)
 const wood=0x975433,dark=0x593628,cream=0xfce5b7
 const sun=new T.DirectionalLight(0xffce84,2.3),lamp=new T.PointLight(0xffbc68,3,4),hemi=new T.HemisphereLight(0xffe9ce,0xc47e61,1.48)
 sun.position.set(-1.45,4.8,1.83);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.012;sun.shadow.bias=-.00026
 const warm=new T.SpotLight(0xffdf9e,30,7,.66,.49,1.5)
 warm.position.set(-1.54,2.54,-2.05);warm.target.position.set(.2,0,.74)
 warm.castShadow=true;warm.shadow.mapSize.set(1024,1024);warm.shadow.normalBias=.01
 scene.add(warm,warm.target)
 lamp.position.set(.66,1.32,-1.2)
 scene.add(sun,lamp,hemi)
 function light(){
  const night=opt.timeOfDay==='night',gold=opt.timeOfDay==='evening'
  scene.background=new T.Color(night?0x1c253e:gold?0x8a5244:0xeab673)
  hemi.intensity=night?.56:1.52;sun.intensity=night?.36:gold?1.25:1.68
  sun.color.setHex(night?0x7ba9ff:gold?0xffa05c:0xffe1a6)
  lamp.intensity=night?4.8:1.28;warm.intensity=night?1.6:gold?18:11.8
 }
 light()
 const tile=tex((c,w,h)=>{
  c.fillStyle='#dfd0b7';c.fillRect(0,0,w,h)
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
   c.fillStyle=['#ebdcc5','#e8d9c3','#eee0cb'][(5*i+j+i*j)%3]
   c.fillRect(i*128+1,j*128+1,126,126)
   c.strokeStyle='#fff9e8';c.lineWidth=1;c.strokeRect(i*128+2,j*128+2,124,124)
  }
  for(let i=0;i<18000;i++){c.fillStyle='#99723b11';c.fillRect(Math.random()*w,Math.random()*h,1,1)}
 },1280,1024)
 const floor=mesh(scene,new T.PlaneGeometry(6,4.8),new T.MeshStandardMaterial({map:tile,roughness:.37}),0,0,0)
 floor.rotation.x=-Math.PI/2
 for(const x of [-2.8,2.8])slab(scene,dark,x,-.07,0,.4,.13,4.79)
 slab(scene,dark,0,-.07,2.37,6,.13,.072)
 slab(scene,dark,0,.12,-2.27,6,.24,.08)
 slab(scene,dark,-2.89,.12,0,.08,.24,4.75)
 slab(scene,cream,0,1.68,-2.4,6,.01+3.34,.15)
 const trim=0x8b5131
 for(let i=0;i<18;i++)slab(scene,i%2?wood:trim,.12+i*.16,.44,-2.298,.156,.86,.06)
 slab(scene,cream,-3,1.67,0,.14,3.36,4.8)
 for(const x of [-2.92,0,2.93])slab(scene,dark,x,1.7,-2.22,.17,3.45,.2)
 slab(scene,dark,0,3.31,-2.18,6.15,.22,.26)
 const view=new T.TextureLoader().load('/hills-day.webp')
 view.colorSpace=T.SRGBColorSpace;view.repeat.set(.38,.65)
 const windowMat=new T.MeshBasicMaterial({map:view,color:opt.timeOfDay==='night'?0x587cab:0xffe0a4})
 for(let i=0;i<10;i++){
  const y=1.278+i*.159
  slab(scene,0x96603b,-1.5,y,-2.18,2.01,.025,.074,.006)
  const slat=slab(scene,new T.MeshStandardMaterial({transparent:true,opacity:.17,roughness:.16,color:0xffe9c9,depthWrite:false}),-1.5,y+.069,-2.199,1.96,.144,.014)
  slat.rotation.x=.45;slat.castShadow=false
 }
 for(let i=0;i<6;i++)slab(scene,dark,-2.36+i*.34,2.03,-2.215,.013,1.68,.022)
 const glow=tex((c,w,h)=>{
  const g=c.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.47)
  g.addColorStop(0,'#ffefbba5');g.addColorStop(1,'#ffbc7000');c.fillStyle=g;c.fillRect(0,0,w,h)
 },512,512)
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending}))
 halo.position.set(-1.34,2.12,-1.93);halo.scale.set(4.9,3.94,1);scene.add(halo)
 const sunpatch=tex((c,w,h)=>{
  c.filter='blur(9px)';c.fillStyle='#ffe6a688'
  for(let i=0;i<6;i++)for(let j=0;j<5;j++)c.fillRect(28+i*77,24+j*92,62,80)
 },512,512)
 const patch=mesh(scene,new T.PlaneGeometry(2.36,2.81),new T.MeshBasicMaterial({map:sunpatch,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),-.63,.034,.72)
 patch.rotation.order='YXZ';patch.rotation.set(-Math.PI/2,.31,0);patch.castShadow=false
 for(const obj of [halo,patch])obj.visible=opt.timeOfDay!=='night'
 mesh(scene,new T.PlaneGeometry(1.93,1.58),windowMat,-1.5,2.03,-2.28)
 for(const x of [-2.5,-1.5,-.5])slab(scene,dark,x,2.03,-2.18,.078,1.78,.08)
 for(const y of [1.17,2.05,2.87])slab(scene,wood,-1.5,y,-2.14,2.18,.086,.14)
 for(const x of [-2.73,-.26])for(let j=0;j<11;j++)slab(scene,wood,x,1.31+j*.14,-2.12,.38,.13,.065).rotation.x=-.25
 model(scene,'Bed_Single',-1.97,0,-.19,1.4,.88,2.52)
 for(const z of [-1.41,1.03]){
  const high=z<0?1.19:.78
  for(const x of [-2.64,-1.3]){
   slab(scene,wood,x,high/2,z,.113,high,.113)
   mesh(scene,new T.SphereGeometry(.081,16,12),wood,x,high,z)
  }
  slab(scene,wood,-1.97,high-.158,z,1.36,.27,.107)
  slab(scene,dark,-1.97,.336,z,1.38,.129,.122)
 }
 slab(scene,0xfff3d7,-1.97,.52,-.19,1.316,.18,2.28,.086)
 slab(scene,0xffe6c9,-1.97,.66,-.96,.88,.14,.42,.066)
 const quilt=new T.MeshStandardMaterial({map:tex((c,w,h)=>{
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*64
   c.fillStyle=['#eeeace','#809dbb','#385d88'][(i%2)+(j%2)]
   c.fillRect(x,y,64,64);c.strokeStyle='#fff3cbab';c.lineWidth=2;c.setLineDash([4,3]);c.strokeRect(x+4,y+4,56,56)
   c.fillStyle='#fff7df26';for(let k=0;k<64;k+=3)c.fillRect(x+k,y,1,64)
  }
 },512,640)})
 const duvet=mesh(scene,new T.BoxGeometry(1.35,.058,1.56,38,1,32),quilt,-1.97,.641,.19)
 const surface=duvet.geometry.attributes.position
 const flat=surface.array.slice()
 function tuck(f){
  // The sides stay sewn to the mattress while the centre rises to cover the sleeper.
  for(let i=0;i<surface.count;i++){
   const x=flat[3*i],z=flat[3*i+2]
   const sides=1-T.MathUtils.smoothstep(Math.abs(x),.14,.64)
   const feet=1-T.MathUtils.smoothstep(z,.12,.75)
   const stitch=.007*Math.cos(23*x+3*z)*Math.sin(z*14)
   surface.setY(i,flat[3*i+1]+stitch+f*(.313*sides*feet+.02*Math.cos(z*8)*sides))
  }
  surface.needsUpdate=true
  duvet.geometry.computeVertexNormals()
  duvet.geometry.computeBoundingSphere()
 }
 tuck(0)
 // Window light fades along the beams and across the individual slats.
 const scatter=new T.ShaderMaterial({
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;
   void main(){float fall=pow(1.-v.y,1.38)*smoothstep(0.,.16,min(v.x,1.-v.x));
    float slats=.68+.32*cos(v.x*37.7);gl_FragColor=vec4(1.,.74,.34,.148*slats*fall);}`,
  transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 const beams=new T.Group();scene.add(beams)
 for(let i=0;i<9;i++){
  const plane=new T.PlaneGeometry(1,1),a=plane.attributes.position,y=1.44+i*.159
  a.setXYZ(0,-.25,.016,1.96);a.setXYZ(1,2.46,.016,1.96)
  a.setXYZ(2,-2.46,y,-2.14);a.setXYZ(3,-.54,y,-2.14)
  beams.add(new T.Mesh(plane,scatter))
 }
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:94},()=>{const t=Math.random();return [-2.4+2*t+Math.random()*1.95,(1-t)*(1.3+1.44*Math.random()),4*t-2.1]}).flat(),3))
 const motes=new T.Points(dust,new T.PointsMaterial({size:.011,color:0xffe991,transparent:true,opacity:.63,depthWrite:false}))
 beams.add(motes)
 model(scene,'furniture-kit__desk',1.05,0,-1.66,1.92,.78,.84)
 model(scene,'furniture-kit__computerScreen',1.08,.785,-1.84,.63,.45,.24)
 slab(scene,0xe4d4ad,1.08,1.08,-1.98,.596,.42,.425,.061)
 slab(scene,0xd2c09e,1.08,.812,-1.68,.42,.065,.31,.022)
 slab(scene,0xe8dcbd,.415,.368,-1.59,.343,.71,.673,.031)
 for(let i=0;i<2;i++)slab(scene,0x73654e,.415,.59-.09*i,-1.243,.296,.037,.024)
 for(let i=0;i<9;i++)slab(scene,dark,.299+i*.03,.136,-1.24,.008,.093,.008,.001)
 mesh(scene,new T.SphereGeometry(.018,9,8),0x65e59b,.439,.281,-1.219)
 slab(scene,0x2c5770,1.636,.808,-1.367,.3,.013,.243)
 slab(scene,cream,1.652,.836,-1.38,.081,.061,.131,.038)
 slab(scene,wood,1.06,.766,-1.695,2.02,.084,.875)
 slab(scene,wood,1.28,1.788,-2.073,2.01,.067,.385)
 for(let i=0;i<4;i++){
  const rig=new T.Group();scene.add(rig);rig.position.set(.526+i*.466,1.871,-2.045);rig.rotation.y=-.7
  const tint=[0xaa282d,0xe9ae25,0x2977b8,0x178d74][i]
  slab(rig,tint,0,.022,0,.16,.061,.315,.02);slab(rig,0x182e45,0,.071,-.021,.114,.056,.13)
  slab(rig,tint,0,.089,-.13,.188,.018,.048)
  for(const side of [-1,1])for(const z of [-.09,.09]){
   mesh(rig,new T.CylinderGeometry(.052,.052,.039,16),0x1e2128,side*.086,0,z).rotation.z=Math.PI/2
   mesh(rig,new T.CylinderGeometry(.03,.03,.048,12),0xffdf90,side*.086,0,z).rotation.z=Math.PI/2
  }
 }
 slab(scene,0xede7cb,1.08,1.081,-1.71,.72,.506,.382)
 const screen=new T.MeshBasicMaterial({map:tex((c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#194772');g.addColorStop(1,'#40b9a8');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='white';c.font='bold 58px Arial';c.fillText('NostalgiaNet',127,154)
  for(let i=0;i<4;i++)c.fillRect(20,20+i*54,36,32)
 })})
 mesh(scene,new T.PlaneGeometry(.624,.394),screen,1.08,1.08,-1.51)
 for(const x of [.625,1.54]){
  slab(scene,0x473533,x,.96,-1.62,.145,.35,.177)
  mesh(scene,new T.CircleGeometry(.05,14),0xeeda9c,x,.948,-1.526)
 }
 slab(scene,cream,1.07,.808,-1.296,.62,.067,.237)
 for(let i=0;i<12;i++)for(let j=0;j<4;j++)slab(scene,0xa59b86,.815+i*.046,.851,-1.37+j*.047,.039,.018,.039,.004)
 model(scene,'Light_Desk',.28,.78,-1.72,.34,.51,.4)
 model(scene,'Chair_2',1.05,0,-.69,.62,.92,.57,Math.PI)
 model(scene,'Bookshelf',2.5,0,-1.87,.86,1.98,.52)
 for(const y of [.17,.62,1.05,1.46])for(let j=0;j<7;j++)
  slab(scene,[0xa23523,0xffdc85,0x296f6c,0x33457a][j%4],2.19+.102*j,y+.155,-1.664,.094,.27+.081*Math.sin(j),.24)
 for(const x of [2.25,2.53,2.78]){
  slab(scene,dark,x,2,-1.83,.142,.046,.14)
  mesh(scene,new T.CylinderGeometry(.111,.027,.247,12),0xefad2b,x,2.143,-1.83)
 }
 model(scene,'Houseplant_3',2.62,0,.41,.45,.65,.42)
 const custom=[]
 const sideWall=new T.Group(),frontWall=new T.Group(),doorway=new T.Group(),leaf=new T.Group()
 scene.add(sideWall,frontWall,doorway)
 slab(sideWall,cream,3,1.67,-.82,.13,3.34,3.16)
 slab(sideWall,cream,3,1.67,2.17,.13,3.34,.46)
 slab(sideWall,cream,3,2.82,1.35,.13,1.05,1.24)
 slab(frontWall,cream,0,1.68,2.43,6,3.36,.11)
 for(let j=0;j<2;j++){
  const parent=j?frontWall:sideWall
  for(let i=j?0:1;i<5;i++){
   const a=new T.Group();parent.add(a)
   a.position.set(j?-2.3+i*1.14:2.902,1.8+.24*Math.sin(i*2),j?2.33:-1.94+i*.56)
   a.rotation.y=j?Math.PI:-Math.PI/2
   const w=j?.88:.44
   slab(a,dark,0,0,0,w,1.07,.06)
   slab(a,0xffedcb,0,0,.04,w-.054,.98,.04)
   if(!j){
    const title=['','KAMPUNG','BALAP','KETAPEL','PLETOKAN'][i]
    const thumb=tex((c,w,h)=>{
     c.fillStyle=['','#147972','#c2451b','#395383','#82242c'][i];c.fillRect(0,0,w,h)
     c.fillStyle='#fff4bf';c.textAlign='center';c.font='900 56px Nunito';c.fillText(title,w/2,100,w-48)
     c.save();c.beginPath();c.arc(w/2,440,213,0,Math.PI*2);c.clip();c.fillStyle='#ffe19b';c.fillRect(0,0,w,h);c.restore()
     c.fillStyle='#fff2ba';c.font='900 88px Nunito';c.fillText('0'+i,w/2,878)
    },512,1024)
    new T.TextureLoader().load('/'+['','rumahku','mini4wd-sketch','ketapel-sketch','pletokan-sketch'][i]+'.webp',map=>{
     const c=thumb.image.getContext('2d');c.save();c.beginPath();c.arc(256,440,207,0,Math.PI*2);c.clip();c.drawImage(map.image,48,232,416,416);c.restore();thumb.needsUpdate=true;map.dispose()
    })
    const sheet=mesh(a,new T.PlaneGeometry(.366,.868),new T.MeshStandardMaterial({map:thumb}),0,0,.067)
    sheet.name=title;custom.push(sheet);continue
   }
   slab(a,[0x3d88ab,0xe7753d,0x347467,0x975343,0xf4b755][i],0,.09,.073,w-.11,.66,.03)
   mesh(a,new T.CircleGeometry(w*.215,18),0xffce75,.012,.14,.094)
   for(let y=0;y<2;y++)slab(a,dark,0,-.318-y*.067,.08,w*(.65-.14*y),.02,.021)
  }
 }
 doorway.position.set(2.91,0,1.34);doorway.rotation.y=-Math.PI/2
 slab(doorway,0x080505,0,1.16,0,1.24,2.32,.072)
 for(const s of [-1,1])slab(doorway,dark,s*.629,1.16,.048,.114,2.34,.158)
 slab(doorway,dark,0,2.31,.064,1.38,.127,.16)
 doorway.add(leaf);leaf.position.set(.576,0,.106)
 slab(leaf,wood,-.575,1.122,0,1.15,2.244,.085)
 for(const y of [.553,1.652]){
  slab(leaf,dark,-.57,y,.052,.928,.925,.027)
  slab(leaf,0xbd7340,-.57,y,.073,.843,.84,.032)
 }
 mesh(leaf,new T.SphereGeometry(.069,14,9),0xf4c060,-1.018,1.043,.108)
 const magic=new T.Group();scene.add(magic)
 magic.position.set(-.232,0,-1.521)
 for(const s of [-1,1])slab(magic,0x157974,s*.507,1.09,0,.097,2.18,.18)
 slab(magic,0x4ae2d2,0,2.174,0,1.133,.125,.18)
 slab(magic,0x28a49f,0,1.083,-.03,.974,2.08,.114)
 for(const h of [.545,1.564])slab(magic,0x258587,0,h,.037,.829,.89,.02)
 mesh(magic,new T.SphereGeometry(.064,20,12),0xffbc49,.35,1.011,.124)
 const room=decor(scene)
 let chosen=0,notice=0
 room.frames.push(...custom)
 const photos=album(room.frames,r.domElement,cam,i=>{
  if(phase==='walk'){chosen=i;near='poster';use()}
 })
 let hero=playerActor(scene,opt.avatar)
 hero.contact.visible=false
 let phase='walk',dest=null,t=0,prev=performance.now(),raf,time=0,closed=false
 const pad=new Set();let pos=hero.root.position
 pos.set(0,0,1.92);hero.root.rotation.y=Math.PI
 function resize(){
  r.setPixelRatio(Math.min(devicePixelRatio,1.55));r.setSize(innerWidth,innerHeight)
  cam.aspect=innerWidth/innerHeight
  const f=Math.max(1,.97/cam.aspect)
  cam.position.set(2.05*f,4.1*f,6.36*f);cam.lookAt(0,1,0);cam.updateProjectionMatrix()
 }
 const controller=new AbortController(),on=(key,f)=>addEventListener(key,f,{signal:controller.signal})
 on('resize',resize);resize()
 const targets={portal:[-.104,-.663],exit:[2.39,1.34],closet:[-1,1.72],sleep:[-1.04,.162],pc:[1.05,-.1],comics:[2.12,-.56],fan:[-1,.95],poster:[-.88,.79]}
 const names={portal:opt.lang==='en'?'Magic Door':'Pintu Ajaib',exit:'Ke kampung',closet:'Ganti outfit',sleep:'Tidur & Simpan',pc:'Buka komputer',fan:'Ubah kipas',comics:'Baca komik',poster:'Ganti poster'}
 function say(msg){q('header strong').textContent=msg;notice=4}
 function toolbar(){
  q('header strong').textContent='Rumahku　•　Hari '+data.day
  ctl.innerHTML='<span></span><button data-use></button>'
 }
 toolbar()
 let near=null
 function use(){
  if(!near||phase!=='walk')return
  time=0;dest=null;pad.clear()
  if(near==='portal')return finish('portal')
   if(near==='fan'){room.fan=!room.fan;hero.greet();return say(room.fan?'Kipas dinyalakan':'Kipas dimatikan')}
  if(near==='comics'||near==='poster'){
   phase='inspect';ctl.hidden=true
   const panel=document.createElement('aside')
   panel.id='readable'
   if(near==='poster') photos.edit(panel,chosen)
   else panel.innerHTML='<small>KOMIK KAMPUNG · EDISI 03</small><h2>Si Oren ikut lomba</h2><p>Bel berbunyi. Bima mengayuh sekuat tenaga, tetapi si oren sudah duduk di garis finis. Rupanya ada jalan pintas di bawah pagar!</p>'+'<button data-dismiss>Tutup</button>'
   el.append(panel);return
  }
  if(near==='closet'){
   phase='inspect';ctl.hidden=true
   const panel=document.createElement('aside')
   panel.id='readable'
   const tones=(colors,key,title,selected)=>'<div class="tones">'+title+colors.map((c,i)=>'<button aria-label="'+title+' '+(i+1)+'" data-'+key+'="'+i+'" aria-pressed="'+(selected===i)+'" style="background:#'+c.toString(16).padStart(6,'0')+'"></button>').join('')+'</div>'
   const labels=['Nostalgia','Merah putih','Rimba','Langit','Jeruk','Mawar']
   panel.innerHTML='<h2>Lemari pakaian</h2><div class="looks">'+outfits.map((colors,i)=>'<button data-look="'+i+'" aria-pressed="'+(opt.avatar.suit===i)+'"><i style="background:linear-gradient(145deg,'+colors.map(v=>'#'+v.toString(16).padStart(6,'0')).join(',')+')">'+createElement(Shirt).outerHTML+'</i>'+labels[i]+'</button>').join('')+'</div>'+tones(hairColors,'hair','Rambut',opt.avatar.hairColor)+tones(complexions,'skin','Kulit',opt.avatar.skin)+'<button data-dismiss>Selesai</button>'
   el.append(panel);return
  }
  phase=near;ctl.hidden=true
 }
 function desktop(tab='Kabar'){
  pc.hidden=false
  const tabs=['Kabar','Buka Tautan','Cuaca','Permainan','Galeri','Catatan']
  pc.innerHTML='<header><strong>NostalgiaNet / '+tab+'</strong><button data-return>Tutup</button></header><nav>'+tabs.map(s=>'<button data-app="'+s+'">'+s+'</button>').join('')+'</nav><div></div>'
  pc.querySelectorAll('[data-app]').forEach(b=>b.toggleAttribute('data-current',b.dataset.app===tab))
  const body=pc.querySelector('div')
  if(tab==='Buka Tautan')links(body)
  if(tab==='Kabar')body.innerHTML='<h2>Selamat datang di NostalgiaNet</h2><p>Hari '+data.day+' • Kabar dari dermaga</p><p>Balap dua putaran Teluk Nostalgia dibuka! Pilih Dermaga di peta, lalu cari pelampung jingga.</p><p>Kucing abu-abu terlihat di depan SD Nostalgia.</p>'
  if(tab==='Cuaca')body.textContent='Cuaca hari ini • '+({clear:'Cerah',rain:'Hujan',storm:'Badai petir',cloud:'Mendung suram'})[opt.weather]+' • Besok pagi diperkirakan sama.'
  if(tab==='Permainan'){
   body.innerHTML='<h2>Catatan bermain</h2><p></p><p>Di peta, pilih permainan untuk menunjukkan jalan. Dekati cincin lalu tekan E. Coba balapan di Toko Mainan atau ikuti pelampung jingga di dermaga.</p>'
   body.querySelector('p').textContent='Pernah menang • '+(data.won.join(', ')||'Belum ada')+'　 Terakhir dimainkan • '+(data.recent.join(', ')||'Belum ada')
   for(const [i,n] of ['Klasik','Sedang','Besar'].entries()){
    const p=document.createElement('p');body.append(p)
    let best=0
    try{best=Number(records.getItem('gnw:speedboat:'+[.64,1.35,2.55][i]))}catch{}
    p.textContent='Speedboat '+n+' • '+(best?best.toFixed(2)+' detik':'Belum ada catatan waktu')
   }
  }
  if(tab==='Galeri')gallery(body)
  if(tab==='Catatan'){
   body.innerHTML='<p>Hari '+data.day+'</p><textarea placeholder="Tulis rencana untuk besok…"></textarea>'
   const text=body.querySelector('textarea');text.value=data.notes||''
   text.oninput=()=>{data.notes=text.value;save()}
  }
 }
 function stand(){
  pc.hidden=true;pc.replaceChildren();phase='walk';ctl.hidden=false
  hero.root.rotation.set(0,0,0);pos.set(.68,0,.57);hero.root.scale.setScalar(1)
  toolbar()
 }
 function loop(now){
  if(closed)return
  const dt=Math.min(.083,(now-prev)/1000);prev=now;t+=dt;time+=dt
  if(phase==='walk'){
   if(notice>0&&(notice-=dt)<=0)q('header strong').textContent='Rumahku • Hari '+data.day
   let x=+(pad.has('KeyD')||pad.has('ArrowRight'))-+(pad.has('KeyA')||pad.has('ArrowLeft')),z=+(pad.has('KeyS')||pad.has('ArrowDown'))-+(pad.has('KeyW')||pad.has('ArrowUp'))
   const [jx,jz]=room.stick
   if(jx||jz){dest=null;x=jx;z=jz}
   if(!dest){
    const a=room.angle
    ;[x,z]=[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]
    if(t<.58&&!x&&!z)z=-1
   }
   if(dest==='exit'&&pos.x>1.6&&pos.z<.9)pos.x=Math.min(pos.x,1.73)
   if(dest){
    x=targets[dest][0]-pos.x;z=targets[dest][1]-pos.z
    if(dest==='exit'&&pos.z<1.02)x=Math.min(x,1.68-pos.x)
    if(dest==='comics'&&pos.z>-.36){x=1.786-pos.x;if(pos.x<1.61)z=.019-pos.z}
    if(dest!=='comics'&&pos.x>1.92&&pos.z<-.16)z=0
    if(pos.z<-.17&&pos.x<.54&&targets[dest][0]>.54)z=.01-pos.z
    if(dest==='sleep'&&pos.x>1.51&&pos.z<-.17)z=.01-pos.z
   }
   const d=Math.hypot(x,z)
   if(d>.06){
    const rate=Math.min(dt*2,d)/d
    const u=T.MathUtils.clamp(pos.x+x*rate,-1.05,2.61),v=T.MathUtils.clamp(pos.z+z*rate,-.71,2.07)
    const free=(x,z)=>Math.hypot(x-2.32,z-.125)>.418&&!(Math.abs(x-1.05)<.51&&z<-.17)&&!(x>1.67&&x<2.19&&z<-.67)
    if(free(u,pos.z))pos.x=u
    if(free(pos.x,v))pos.z=v
   }
   hero.animate(t,dt,d>.06?2:0,d>.06?Math.atan2(x,z):hero.root.rotation.y)
   near=dest&&d<.088?dest:Object.keys(targets).sort((a,b)=>Math.hypot(pos.x-targets[a][0],pos.z-targets[a][1])-Math.hypot(pos.x-targets[b][0],pos.z-targets[b][1])).find(k=>Math.hypot(pos.x-targets[k][0],pos.z-targets[k][1])<.49)
   const action=q('[data-use]')
   if(action.dataset.target!==(near||'walk')){
    action.dataset.target=near||'walk'
    action.innerHTML=createElement(({portal:DoorOpen,exit:DoorOpen,closet:Shirt,sleep:Bed,pc:Monitor,comics:BookOpen,fan:Fan,poster:Photo})[near]||Footprints).outerHTML
    action.setAttribute('aria-label',names[near]||'Dekati perabot')
    ctl.firstChild.textContent=names[near]||''
    action.disabled=!near
   }
   if(dest&&d<.08)use()
  }else if(phase==='exit'){
   const k=T.MathUtils.smoothstep(time,.18,1.12)
   leaf.rotation.y=1.42*T.MathUtils.smoothstep(time,0,.66)
   pos.set(2.37+k*.55,0,1.34)
   hero.animate(t,dt,time<.27?0:1.28,Math.PI/2)
   q('.curtain').style.opacity=T.MathUtils.smoothstep(time,.58,.96)
   if(time>1.31){finish();return}
  }else if(phase==='pc'){
   pos.set(1.05,-.117,-.605);hero.animate(t,dt,0,Math.PI,{sit:true,item:true})
   if(pc.hidden&&time>.62)desktop()
  }else if(phase==='sleep'){
   const f=T.MathUtils.smoothstep(time,0,.88)
   pos.set(-1-.97*f,.79*f+.21*Math.sin(f*Math.PI),-.27+.52*f)
   hero.root.rotation.set(-Math.PI/2*f,0,0)
   hero.animate(t,dt,0,0,{})
   tuck(f)
   const fade=T.MathUtils.smoothstep(time,1,1.58)
   q('.curtain').style.opacity=fade
   if(time>1.9){
    data.day++;opt.timeOfDay='auto';light();stand()
    const saved=save();tuck(0)
    q('.curtain').style.opacity=0
    q('header strong').textContent=tr('Pagi • Hari ','Morning • Day ')+data.day+(saved?tr(' • Tersimpan',' • Saved'):tr(' • Gagal menyimpan',' • Save failed'))
   }
  }
  windowMat.color.setHex(opt.timeOfDay==='night'?0x385279:opt.timeOfDay==='evening'?0xffaf78:0xffffff)
  beams.visible=opt.timeOfDay!=='night';motes.position.y=.051*Math.sin(performance.now()*.00082)
  room.update(cam,dt,pos,phase)
  const side=Math.sin(room.angle),front=Math.cos(room.angle)
  sideWall.visible=side<.01
  doorway.visible=side<.72||phase==='exit'
  frontWall.visible=front<.03
  if(location.search.includes('stats'))window.roomStats={posters:room.frames.length,hair:opt.avatar.hairColor,skin:opt.avatar.skin,near,suit:opt.avatar.suit,phase,day:data.day,x:pos.x,z:pos.z,fan:room.fan,angle:room.angle}
  halo.visible=patch.visible=opt.timeOfDay!=='night';r.render(scene,cam);raf=requestAnimationFrame(loop)
 }
 function finish(result=false){
  if(closed)return
  closed=true;photos.close();controller.abort();cancelAnimationFrame(raf);hero.dispose()
  disposeScene(scene);r.dispose();el.remove();delete window.roomStats;done(result)
 }
 function back(){if(phase==='inspect'){q('#readable')?.remove();phase='walk';ctl.hidden=false}else if(phase==='pc')stand();else if(phase==='walk'){dest='exit';if(pos.x>2.22&&pos.z>1.12){near='exit';use()}}}
 on('keydown',e=>{if(phase!=='walk')return
  if(e.code==='KeyE'||e.code==='Space')use()
  if(/^(Key[WASD]|Arrow)/.test(e.code)){dest=null;pad.add(e.code)}
 })
 on('keyup',e=>pad.delete(e.code))
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const d=b.dataset
  if('exit'in d||'dismiss'in d)return back()
  if('return'in d)return stand()
  if('look'in d||'hair'in d||'skin'in d){
   const i=Number(d.look)
   opt.avatar=appearance({...opt.avatar,...('hair'in d?{hairColor:+d.hair}:'skin'in d?{skin:+d.skin}:{suit:i,tint:[...outfits[i]]})})
   const where=pos.clone(),a=hero.root.rotation.y
   hero.dispose();hero.root.removeFromParent()
   hero=playerActor(scene,opt.avatar);hero.contact.visible=false;hero.root.rotation.y=a
   pos=hero.root.position;pos.copy(where)
   save();wear(opt.avatar);b.parentNode.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b));return
  }
  if(d.app)return desktop(d.app)
  if(d.walk==='poster'){near='poster';return use()}
  if(d.walk)dest=d.walk
  if('use'in d)use()
 }
 raf=requestAnimationFrame(loop)
 return {finish,back}
}
