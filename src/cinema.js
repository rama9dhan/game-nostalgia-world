import * as T from 'three'
import {group,box,pole,cyl,ball,bake,sign} from './art.js'
import {tr} from './island-language.js'
const link='https://rama9dhan.vercel.app'
export function cinema(scene,street,hud,leave){
 const x=12,z=37.05,y=2.72
 const root=group(scene,x,0,z),g=group(root),lights=group(root)
 root.rotation.y=Math.PI
 const wood=0x9a5c32,gold=0xecbd73
 for(const side of [-1,1]){
  const u=side*3.7
  pole(g,wood,[u,0,0],[u,5.45,0],.16)
  pole(g,wood,[u,3.65,0],[u,0,-1.12],.147)
  pole(g,0x583927,[u,5.41,0],[u*1.27,0,2.64],.026)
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
   pole(g,wood,[u,0,v],[u,4.22,v],.106)
   street.block(x-u,z-v,.137,.137)
   if(!j)continue
   for(let i=0;i<6;i++){
    const a=i/6,h=f=>4.12-.41*Math.sin(f*Math.PI)
    pole(g,0x493828,[u,h(a),v-2+2*a],[u,h(a+1/6),v-2+2*(a+1/6)],.018)
    if(i%2)ball(lights,0xffbd59,u,h(a)-.065,v-2+2*a,.111,.139,.111,9)
   }
  }
 }
 for(const h of [y-2,y+2])pole(g,wood,[-3.88,h,0],[3.88,h,0],.155)
 box(g,0xffdfaa,0,y,0,7.26,4.15,.064,.043)
 sign(root,'LAYAR TANCEP',0,5.109,0,3.14,.632,0x085354)
 for(let i=0;i<18;i++){
  const u=(i+.5)/18,Y=f=>5.65-.131*Math.sin(f*Math.PI)
  pole(g,0x3b2925,[-3.7+7.4*i/18,Y(i/18),.28],[-3.7+7.4*(i+1)/18,Y((i+1)/18),.28],.015)
  ball(lights,0xffdbaa,-3.7+u*7.4,Y(u)-.069,.28,.093,.137,.093)
 }
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){
   const at=group(g,side*2.89,0,2.23+i*4.54)
   cyl(at,i?0xe84221:0x009e97,0,.412,0,.441,.102,1,20)
   for(let k=0;k<4;k++){
    const a=1.571*k+.78
    pole(at,i?0xe84221:0x009e97,[.218*Math.sin(a),0,.218*Math.cos(a)],[.159*Math.sin(a),.389,.159*Math.cos(a)],.068)
   }
  }
 }
 const booth=group(g,1.71,0,6.84)
 box(booth,wood,0,.619,0,.86,1.24,.654,.06)
 box(booth,0x29434a,0,1.47,0,.57,.49,.623,.076)
 for(const s of [-1,1])pole(booth,0x24383c,[-.15,1.837,s*.173],[.15,1.837,s*.173],.401)
 pole(booth,0xc4ad83,[0,1.54,-.31],[0,1.54,-.49],.21)
 ball(lights,0xffefd6,1.71,1.54,6.34,.198)
 street.block(x,z,.32+7.1,.28)
 street.block(x-1.71,z-6.84,.86,.66)
 street.fuel('bioskop',x,z,7.6,1,5.3);street.fuel('proyektor',x-1.71,z-6.84,.88,.72,1.94)
 bake(g);const lamps=bake(lights,false)
 lamps.material=new T.MeshBasicMaterial({color:0xffce80})
 const cover=new T.TextureLoader().load('/layar.webp')
 cover.colorSpace=T.SRGBColorSpace;cover.anisotropy=8
 const screen=new T.Mesh(new T.PlaneGeometry(7,3.9375,32,12),new T.MeshBasicMaterial({map:cover,toneMapped:false}))
 screen.position.set(0,y,.051);root.add(screen)
 const beam=new T.Mesh(new T.CylinderGeometry(.064,1.76,6.54,32,1,true),new T.MeshBasicMaterial({color:0xffddb2,transparent:true,opacity:.021,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(1.71,-1.18,6.32).normalize());beam.position.set(.855,2.13,3.19);root.add(beam)
 const pane=document.createElement('iframe'),nav=document.createElement('div')
 pane.title='Rama Dhan · 3D Animator';pane.id='screen21';pane.hidden=nav.hidden=true
 pane.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups')
 nav.id='film21'
 nav.innerHTML='<button type="button"></button><button type="button"></button><a href="'+link+'" target="_blank" rel="noopener">rama9dhan.vercel.app ↗</a>'
 document.body.append(nav)
 let active=false,blend=0,live=false,loaded=false,requested=false,delay=0
 const eye=new T.Vector3(),m=new T.Matrix4(),local=new T.Matrix4(),view=new T.Matrix4()
 const [back,toggle]=nav.children
 function labels(){
  back.textContent=tr('Kembali','Back')
  toggle.textContent=live?tr('Pratinjau','Preview'):tr('Jelajahi','Explore')
 }
 function close(){
  if(!active)return
  nav.hidden=pane.hidden=true;active=false;live=false;pane.blur();leave()
 }
 back.onclick=close
 toggle.onclick=()=>{live=!live;labels()}
 pane.onload=()=>{if(requested)loaded=true}
 const pos=screen.geometry.attributes.position
 return {
  get active(){return active},close,
  open(){active=true;live=navigator.onLine;nav.hidden=false;labels()},
  tick(cam,dt,t,night,enabled){
   lamps.material.color.setScalar(1+night*4.2).multiply(tint)
   beam.visible=night>.23&&blend<.1&&Math.abs(cam.position.x-x)>2.7
   blend=T.MathUtils.damp(blend,active?1:0,6.7,dt)
   
   if(blend>.002){
    const dist=Math.max(2.672,4.09/cam.aspect)/Math.tan(cam.fov*Math.PI/360)
    eye.set(x,y,z-dist)
    cam.position.lerp(eye,blend)
    cam.lookAt(x,y,z);cam.updateMatrixWorld()
   }
   const near=enabled&&cam.position.z<z-.7&&cam.position.z>z-10&&Math.abs(cam.position.x-x)<4
   if(!near&&!active){pane.hidden=true;delay=0
    if(requested){pane.remove();requested=false;loaded=false}
    return}
   for(let i=0;i<pos.count;i++)pos.setZ(i,.021*Math.sin(t*2+pos.getX(i)*3)*(1-Math.abs(pos.getY(i))*.5))
   pos.needsUpdate=true
   delay+=dt
   if(!requested&&navigator.onLine&&(active||delay>1.2)){requested=true;pane.src=link;document.body.append(pane)}
   const w=innerWidth/2,h=innerHeight/2
   view.set(w,0,0,w,0,-h,0,h,0,0,.001,0,0,0,0,1)
   local.makeScale(-7/1280,-7/1280,1).setPosition(x+3.5,y+1.96875,z-.06)
   m.copy(view).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(local)
   const e=m.elements
   pane.hidden=!loaded||!enabled||!navigator.onLine||e[15]<.1||e[15]+1280*e[3]<.1||(!active?delay<.75||blend>.02||e[15]>9.5:!live||blend<.82)
   if(!pane.hidden){
    pane.style.pointerEvents=active?'auto':'none'
    pane.style.transform='matrix3d('+e.join(',')+')'
   }
  },
  hide(){pane.hidden=nav.hidden=true;pane.remove();requested=false;loaded=false;delay=0},
  dispose(){pane.remove();nav.remove();cover.dispose()}
 }
}
const tint=new T.Color(0xffbe67)
