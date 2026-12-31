import * as T from 'three'
import {group,paint,box,pole,cyl,ball,bake} from './art.js'
import {tr} from './island-language.js'
const link='https://rama9dhan.vercel.app'
export function cinema(scene,street,hud,leave,watch){
 const x=12,z=37.05,y=2.72
 const root=group(scene,x,0,z),g=group(root),lights=group(root)
 root.rotation.y=Math.PI
 const halos=[]
 const wood=0x9a5c32,gold=0xecbd73
 for(const side of [-1,1]){
  const u=side*3.7
  pole(g,wood,[u,0,0],[u,5.36,0],.16)
  pole(g,wood,[u,3.65,0],[u,0,-1.12],.147)
  pole(g,0x795031,[u,4.92,0],[u*1.1,0,1.51],.041)
  street.block(x-u*1.05,z-.75,.36,1.52)
  for(const v of [1.96,5.95]){
   pole(g,gold,[u,4.17,v],[u,3.92,v],.041)
   ball(lights,0xffc269,u,3.667,v,.423,.606,.423,18)
   halos.push([u,3.667,v,1.79])
   for(const j of [-1,1])cyl(g,wood,u,3.667+.278*j,v,.222,.066,1,16)
   for(let j=-3;j<=3;j++)cyl(g,0xa76e37,u,3.667+.062*j,v,.432*Math.sqrt(1-j*j*.042),.012,1,18)
  }
  for(let i=0;i<16;i++)pole(g,gold,[u,i*.342,0],[u,i*.342+.048,0],.188)
  for(let j=0;j<2;j++){
   const v=3.9+j*1.66
   for(let k=0;k<3;k++)box(g,wood,side*1.94,.46,v+k*.17,2.27,.079,.164,.024)
   for(const l of [-1,1])box(g,0x71402b,side*1.94+l*.89,.222,v+.17,.11,.443,.44,.021)
   street.block(x-side*1.94,z-v-.17,2.27,.52)
   street.fuel('bangku',x-side*1.94,z-v-.17,2.27,.52,.6)
  }
  for(let j=0;j<4;j++){
   const v=2*j
   if(j<3){
    pole(g,wood,[u,0,v],[u,4.22,v],.106)
    street.block(x-u,z-v,.137,.137)
   }else{
    // Suspend the last lantern from a cantilever so no upright blocks the arcade.
    pole(g,wood,[u,4.17,v-2],[u,4.17,v+.08],.075)
    pole(g,wood,[u,3.47,v-2],[u,4.17,v-.83],.059)
   }
   if(!j)continue
   for(let i=0;i<6;i++){
    const a=i/6,h=f=>4.12-.41*Math.sin(f*Math.PI)
    pole(g,0x493828,[u,h(a),v-2+2*a],[u,h(a+1/6),v-2+2*(a+1/6)],.018)
    if(i%2)halos.push([u,h(a)-.065,v-2+2*a,.77])
    if(i%2)ball(lights,0xffbd59,u,h(a)-.065,v-2+2*a,.111,.139,.111,9)
   }
  }
 }
 for(const h of [y-2,y+2])pole(g,wood,[-3.88,h,0],[3.88,h,0],.155)
 box(g,0xffdfaa,0,y,0,7.26,4.15,.064,.043)
 for(let i=0;i<18;i++){
  const u=(i+.5)/18,Y=f=>5.34-.23*Math.sin(f*Math.PI)
  pole(g,0x3b2925,[-3.7+7.4*i/18,Y(i/18),.28],[-3.7+7.4*(i+1)/18,Y((i+1)/18),.28],.015)
  halos.push([-3.7+u*7.4,Y(u)-.069,.28,.74])
  ball(lights,0xffdbaa,-3.7+u*7.4,Y(u)-.069,.28,.093,.137,.093)
 }
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){
   const at=group(g,side*2.89,0,2.23+i*4.54)
   street.block(x-side*2.89,z-2.23-i*4.54,.43,.43)
   cyl(at,i?0xe84221:0x009e97,0,.412,0,.441,.102,1,20)
   for(let k=0;k<4;k++){
    const a=1.571*k+.78
    pole(at,i?0xe84221:0x009e97,[.218*Math.sin(a),0,.218*Math.cos(a)],[.159*Math.sin(a),.389,.159*Math.cos(a)],.068)
   }
  }
 }
 const booth=group(g,1.71,0,6.84)
 box(booth,0x7d482a,0,.619,0,.86,1.24,.654,.04)
 for(const s of [-1,1]){
   for(let i=0;i<6;i++)box(booth,wood,0,.11+i*.203,s*.328,.827,.186,.032,.02)
   for(const j of [-1,1]){
     box(booth,0x503121,j*.384,.62,s*.343,.075,1.24,.052)
     box(booth,0x54301b,0,.621+j*.548,s*.348,.864,.082,.042)
   }
   box(booth,0x885223,0,.621,s*.36,.071,1.24,.031).rotation.z=-.60
 }
 box(booth,0x29434a,0,1.47,0,.57,.49,.623,.076)
 for(const s of [-1,1]){
   const v=s*.203
   pole(booth,0x182a31,[-.088,1.86,v],[.088,1.86,v],.387,1,22)
   for(const d of [-1,1]){
     const u=d*.093
     pole(booth,0xb79e70,[u,1.86,v],[u+d*.021,1.86,v],.398,1,24)
     pole(booth,0x314045,[u,1.86,v],[u+d*.031,1.86,v],.081)
     for(let j=0;j<6;j++){
      const y=1.86+.127*Math.sin(j*Math.PI/3),z=v+.127*Math.cos(j*Math.PI/3)
      pole(booth,0x1d2833,[u,y,z],[u+d*.024,y,z],.092,1,10)
     }
   }
 }
 for(let j=0;j<5;j++)box(booth,0x172231,0,1.355+j*.057,.315,.378,.023,.023)
 for(let j=0;j<2;j++)ball(booth,gold,.201,1.36+j*.127,.322,.055)
 pole(booth,0xc4ad83,[0,1.54,-.31],[0,1.54,-.49],.21)
 ball(lights,0xffefd6,1.71,1.54,6.34,.198)
 street.block(x,z,.32+7.1,.28)
 street.block(x-1.71,z-6.84,.86,.66)
 street.fuel('bioskop',x,z,7.6,1,5.3);street.fuel('proyektor',x-1.71,z-6.84,.88,.72,1.94)
 bake(g);const lamps=bake(lights,false)
 lamps.material=new T.MeshBasicMaterial({color:0xffce80})
 // Billboard bloom for the paper lanterns. The depth buffer occludes
 // the glows behind the marquee and the screen, including in portrait.
 const haloMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{gain:{value:0}},
  vertexShader:`varying vec2 delta; void main(){
    vec4 center=modelViewMatrix*instanceMatrix[3];
    delta=uv-.5;center.xy+=position.xy*instanceMatrix[0].x;
    center.z+=instanceMatrix[0].x*.11;
    gl_Position=projectionMatrix*center;
  }`,
  fragmentShader:`varying vec2 delta;uniform float gain;void main(){
    float r=length(delta)*2.;
    float glow=exp(-8.*r*r)*.38+exp(-24.*r*r)*.51+.075*(1.-smoothstep(.1,1.,r));
    gl_FragColor=vec4(1.,.61,.23,glow*gain);
  }`
 })
 const haze=new T.InstancedMesh(new T.PlaneGeometry(),haloMat,halos.length)
 const bubble=new T.Matrix4()
 halos.forEach(([a,b,c,d],i)=>haze.setMatrixAt(i,bubble.makeScale(d,d,d).setPosition(a,b,c)))
 root.add(haze)
 const woven=paint(768,432,(c,w,h)=>{
  const grad=c.createRadialGradient(w*.48,h*.51,0,w*.5,h*.5,w*.57)
  grad.addColorStop(0,'#fff6df');grad.addColorStop(.63,'#f8ebce');grad.addColorStop(1,'#dcc39f')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.strokeStyle='#bfa079';c.lineWidth=2;c.setLineDash([4,3]);c.strokeRect(7,7,w-14,h-14)
  c.setLineDash([])
  for(let i=0;i<w;i+=3){
   c.fillStyle='#7b492407';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   c.save();c.translate(a<0?w:0,b<0?h:0);c.scale(a,b)
   for(const theta of [.27,.54,.91,1.23]){
    c.save();c.rotate(theta);const fold=c.createLinearGradient(0,0,236,0)
    fold.addColorStop(0,'#7950333c');fold.addColorStop(1,'#79503300');c.fillStyle=fold
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(120,2,244,39);c.quadraticCurveTo(158,24,0,0);c.fill();c.restore()
   }
   c.fillStyle='#835d46';c.beginPath();c.arc(11,11,4,0,7);c.fill();c.restore()
  }
 })
 const fill=new T.PointLight(0xffc088,0,10,1.6)
 fill.position.set(12.6,3.59,30.65);scene.add(fill)
 const idle=new T.MeshStandardMaterial({map:woven,roughness:.94,emissive:0xffedd3,emissiveMap:woven,emissiveIntensity:.31})
 const show=new T.MeshBasicMaterial({toneMapped:false})
 const screen=new T.Mesh(new T.PlaneGeometry(7,3.9375,32,12),idle)
 screen.position.set(0,y,.051);root.add(screen)
 const beam=new T.Mesh(new T.CylinderGeometry(.064,1.76,6.54,32,1,true),new T.MeshBasicMaterial({color:0xffddb2,transparent:true,opacity:.021,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(1.71,-1.18,6.32).normalize());beam.position.set(.855,2.13,3.19);root.add(beam)
 const nav=document.createElement('div'),play=document.createElement('button')
 nav.id='film21';play.id='watch22';nav.hidden=play.hidden=true
 play.type='button';play.onclick=watch
 play.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M5 3Q5 1 7 2L22 11Q23 12 22 13L7 22Q5 23 5 21Z"/></svg><span></span>'
 hud.append(play)
 nav.innerHTML='<button type="button"></button><button type="button"></button><a href="'+link+'" target="_blank" rel="noopener noreferrer"></a>'
 document.body.append(nav)
 const normal=new T.Quaternion()
 let active=false,blend=0,live=false,loaded=false,pane,preview,coverReady=false,closing=false
 const eye=new T.Vector3(),m=new T.Matrix4(),local=new T.Matrix4(),view=new T.Matrix4()
 const [back,toggle,external]=nav.children
 const pos=screen.geometry.attributes.position
 function labels(){
  play.lastChild.textContent=tr('Sentuh Layar untuk Menonton','Tap Screen to Watch')
  back.textContent=tr('Kembali','Back')
  toggle.textContent=live?tr('Pratinjau','Preview'):tr('Jelajahi','Explore')
  external.textContent=tr('Buka situs','Open site')
 }
 function detach(){
  if(!pane)return
  pane.onload=null;pane.remove();pane=null;loaded=false
 }
 function select(value){
  live=value&&navigator.onLine
  if(live&&!pane){
   pane=document.createElement('iframe')
   pane.title='Rama Dhan · 3D Animator';pane.id='screen21';pane.hidden=true
   pane.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups')
   pane.onload=()=>{loaded=true}
   pane.src=link;document.body.append(pane)
  }
  if(!live){
   detach()
   if(!preview)preview=new T.TextureLoader().load('/layar.webp',tex=>{
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
    show.map=tex;show.needsUpdate=true;coverReady=true
   })
  }
  labels()
 }
 function close(){
  if(!active)return
  nav.hidden=true;active=live=false;closing=true;screen.material=idle;detach();leave()
 }
 back.onclick=close
 toggle.onclick=()=>select(!live)
 const offline=()=>{if(active)select(false)}
 addEventListener('offline',offline)
 return {
  get active(){return active},close,
  open(){active=true;closing=false;play.hidden=true;nav.hidden=false;select(true)},
  tick(cam,dt,t,night,enabled,near){
   lamps.material.color.setScalar(1+night*4.2).multiply(tint)
   fill.visible=night>.05
   fill.intensity=14.6*Math.max(0,night)
   haloMat.uniforms.gain.value=night*.99
   haze.visible=night>.08
   const prompt=enabled&&near&&!active&&blend<.05
   if(play.hidden===prompt){play.hidden=!prompt;if(prompt)labels()}
   beam.visible=active&&night>.23&&blend<.65
   blend=T.MathUtils.damp(blend,active?1:0,8.4,dt)
   if(blend>.001){
    const dist=5.24
    const fov=2*Math.atan(Math.max(3.39,4.22/cam.aspect)/dist)*180/Math.PI
    eye.set(x,y+.12,z-dist)
    cam.position.lerp(eye,blend)
    cam.fov+=(fov-cam.fov)*blend;cam.updateProjectionMatrix()
    normal.copy(cam.quaternion)
    cam.lookAt(x,y+.12,z)
    cam.quaternion.slerp(normal,1-blend);cam.updateMatrixWorld()
   }else closing=false
   if(pane){
    pane.hidden=!loaded||!enabled||!live||blend<.97
    if(!pane.hidden){
     const w=innerWidth/2,h=innerHeight/2
     view.set(w,0,0,w,0,-h,0,h,0,0,.001,0,0,0,0,1)
     local.makeScale(-7/1280,-7/1280,1).setPosition(x+3.5,y+1.96875,z-.06)
     m.copy(view).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(local)
     pane.style.transform='matrix3d('+m.elements.join(',')+')'
     return
    }
   }
   screen.material=active&&!live&&coverReady?show:idle
   if(active||closing||Math.abs(cam.position.x-x)>14||Math.abs(cam.position.z-z)>16)return
   for(let i=0;i<pos.count;i++)pos.setZ(i,.016*Math.sin(t*1.7+pos.getX(i)*3)*(1-Math.abs(pos.getY(i))*.5))
   pos.needsUpdate=true
  },
  hide(){play.hidden=nav.hidden=true;active=live=closing=false;detach();blend=0;beam.visible=false;screen.material=idle},
  dispose(){
   removeEventListener('offline',offline);detach();nav.remove();play.remove();fill.removeFromParent()
   haze.dispose();haze.geometry.dispose();haloMat.dispose();woven.dispose();preview?.dispose();idle.dispose();show.dispose();screen.geometry.dispose()
  }
 }
}
const tint=new T.Color(0xffbe67)
