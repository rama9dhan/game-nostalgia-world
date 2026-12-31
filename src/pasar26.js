import * as T from 'three'
import {tex,mesh} from './village.js'
import {pole,box,ball} from './art.js'

export function bunting(scene,props,lamps,lit,index,x,z){
 const [dye,pale]=[['#b51b39','#fff1c7'],['#157e83','#ffdd78'],['#c83820','#fff3cc'],['#5451a9','#ffcf77']][index]
 const canvas=tex((c,w,h)=>{
  for(let i=0;i<12;i++){
   const left=i*w/12
   c.fillStyle=i%2?pale:dye;c.fillRect(left,0,Math.ceil(w/12),h)
   const fold=c.createLinearGradient(left,0,left+w/12,0)
   fold.addColorStop(0,'#250f2840');fold.addColorStop(.39,'#fff3ce28');fold.addColorStop(1,'#250f2822')
   c.fillStyle=fold;c.fillRect(left,0,w/12,h)
  }
  for(let i=0;i<w;i+=3){c.fillStyle='#2e0c190d';c.fillRect(i,0,1,h)}
  for(let j=0;j<h;j+=3){c.fillStyle='#fff9ca10';c.fillRect(0,j,w,1)}
  c.fillStyle='#ffaf30';c.fillRect(0,h-24,w,14);c.fillRect(0,h-6,w,5)
 },768,256)
 const cloth=new T.MeshStandardMaterial({map:canvas,emissiveMap:canvas,emissive:0xffc176,emissiveIntensity:0,side:T.DoubleSide,roughness:.84})
 lit.push([cloth,.23])
 const cover=new T.PlaneGeometry(2.99,1,108,14),p=cover.attributes.position,uv=cover.attributes.uv
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i),lip=Math.max(0,(v-.714)/.286)
  const y=3.09-.61*Math.min(v,.714)-lip*(.135+.122*Math.sin(Math.PI*(u*12%1)))+.017*Math.cos(24*Math.PI*u)
  p.setXYZ(i,p.getX(i),y,-.29+1.61*Math.min(v,.714)+.068*lip)
 }
 cover.computeVertexNormals()
 mesh(scene,cover,cloth,x,0,z)
 for(const sign of [-1,1]){
  const a=x+1.312*sign
  pole(props,0x9c5229,[a,0,z+.72],[a,2.66,z+.72],.085)
  for(let j=0;j<4;j++)ball(props,j%2?0xffdd9f:0xd73e29,a,.66+j*.43,z+.72,.108,.18,.107,8)
  box(props,0xf9aa34,a,1.09,z+.725,.146,.075,.145,.12)
 }
 for(let j=0;j<=16;j++)lamps.push([x-1.41+2.82*j/16,2.67+.022*Math.cos(3*j),z+.934,.043,j%3?0xffc650:0xfff1b3])
 // Festoon follows a shallow hanging cable above each booth.
 for(let j=0;j<12;j++){
  const t=j/12,b=t+1/12,py=a=>3.69-.33*Math.sin(Math.PI*a)
  const a=x-1.5+j*.25
  pole(props,0x543127,[a,py(t),z+.32],[a+.25,py(b),z+.32],.017)
  if(j>0){
   const f=new T.BufferGeometry()
   f.setAttribute('position',new T.Float32BufferAttribute([a-.096,py(t),z+.32,a+.096,py(t),z+.32,a+.028,py(t)-.202,z+.35],3))
   f.computeVertexNormals();f.setIndex([0,1,2,2,1,0])
   const banner=new T.Mesh(f);banner.userData.tint=new T.Color([0xf14b32,0xffc84b,0x28b9b0,0xfff4ce][(j+index)%4]);props.add(banner)
  }
 }
 for(const s of [-1,1])pole(props,0x704331,[x+1.5*s,2.54,z+.32],[x+1.5*s,3.74,z+.32],.044)
}
