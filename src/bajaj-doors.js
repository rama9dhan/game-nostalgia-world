import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,paint,pole,bake} from './art.js'

function enamel(){
 const map=paint(256,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [k,col] of [[0,'#ffac36'],[.08,'#ff8227'],[.7,'#f36a16'],[.94,'#d64f10'],[1,'#ff8316']])g.addColorStop(k,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#6e301f';c.fillRect(0,183,w,15)
  c.fillStyle='#ffd378';c.fillRect(0,185,w,7);c.fillRect(0,202,w,3)
  for(let i=0;i<23000;i++){
   c.fillStyle=i%2?'#ffffff0b':'#62150012'
   c.fillRect(Math.random()*w,Math.random()*h,1,1)
  }
  for(const [r,col] of [[43,'#d35a12'],[40,'#ffdc85'],[37,'#293f4b'],[32,'#ffd787'],[30,'#293f4b']]){
   c.beginPath();c.arc(128,117,r,0,2*Math.PI);c.fillStyle=col;c.fill()
  }
  c.translate(128,117);c.fillStyle='#ffdc85';c.beginPath()
  for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?9:24;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
  c.fill()
 })
 return new T.MeshStandardMaterial({map,roughness:.38,metalness:.22})
}
export function doorPair(frame){
 const panels=[],skin=enamel(),rim=new T.MeshStandardMaterial({color:0xef6112,roughness:.46})
 for(const side of [-1,1])for(const dir of [-1,1]){
  const fwd=dir<0,d=fwd?.526:.586,h=group(frame,side*.582,.661,fwd?.532:-.606)
  const leaf=new T.Mesh(new RoundedBoxGeometry(.046,.584,d,2,.022),rim)
  leaf.castShadow=leaf.receiveShadow=true
  leaf.position.z=dir*d/2;h.add(leaf)
  const face=new T.Mesh(new T.PlaneGeometry(d-.031,.555),skin)
  face.position.set(side*.0234,0,dir*d/2);face.rotation.y=side*Math.PI/2;h.add(face)
  const trim=group(h),z=dir*d
  pole(trim,0x332321,[0,.291,0],[0,.291,z],.023,1,10)
  pole(trim,0xe8daca,[side*.026,.266,0],[side*.026,.266,z],.009)
  pole(trim,0xac4115,[0,-.276,z],[0,.284,z],.014)
  pole(trim,0x422c28,[side*.037,.189,z*.66],[side*.037,.189,z*.915],.024)
  pole(trim,0xf4eadb,[side*.057,.194,z*.68],[side*.057,.194,z*.895],.013)
  for(const y of [-.205,.202])pole(trim,0x934018,[0,y,0],[0,y+.065,0],.029,1,10)
  bake(trim)
  panels.push({h,side,dir})
 }
 const ss=T.MathUtils.smoothstep
 return function pose(u,side,both=false){
  let open=0
  for(let i=0;i<4;i++){
   const p=panels[i],v=u-(p.dir>0?.027:0)
   const k=(p.dir<0||both)&&p.side===side&&u<1?ss(v,.046,.305)-ss(v,.69,.954)+.022*Math.sin(Math.PI*ss(v,.285,.4))+.019*Math.sin(Math.PI*ss(v,.94,.973)):0
   p.h.rotation.y=p.side*p.dir*1.47*k
   open=Math.max(open,k)
  }
  return open
 }
}
