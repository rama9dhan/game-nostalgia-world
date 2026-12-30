import * as T from 'three'
import {mesh} from './village.js'
import {box,pole,sign} from './art.js'

// Work in the normalized model frame. The mesh positions in the file
// are quantized, and testing them directly would cut the wrong surfaces.
export function restoreArchitecture(o,id){
 if(![1,2,5,6].includes(id))return
 const g=o.geometry
 if(!g.index)return
 const pts=Array.from({length:g.attributes.position.count},(_,j)=>new T.Vector3().fromBufferAttribute(g.attributes.position,j).applyMatrix4(o.matrixWorld))
 const indices=g.index.array,keep=[]
 for(let j=0;j<indices.length;j+=3){
  const a=pts[indices[j]],b=pts[indices[j+1]],c=pts[indices[j+2]]
  const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3
  const ymax=Math.max(a.y,b.y,c.y),ymin=Math.min(a.y,b.y,c.y)
  if(id===1&&ymin>2.49&&ymax>2.62)continue
  if(id===2){
    if(ymin>2.44&&ymax>2.55)continue
    if(z>1.70&&y>.84&&y<2.54&&x>-.75&&x<2.14)continue
    if(z>1.74&&x< -1.53&&x> -2.52&&ymin>.78&&ymax<1.81)continue
   }
  if(id===5){
    if(z>5.54&&x>1.79&&x<4.94&&ymin>1.68)continue
    if(x>.35&&x<.912&&z>.1&&z<1.78&&ymin>.39)continue
   }
  if(id===6&&z>1.8&&ymin>2.84&&ymax<3.76)continue
  keep.push(indices[j],indices[j+1],indices[j+2])
 }
 g.setIndex(keep)
}

let tiling
function clay(){
 if(tiling)return tiling
 const c=document.createElement('canvas')
 c.width=c.height=512
 const ctx=c.getContext('2d')
 let seed=513
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<6;y++)for(let x=0;x<6;x++){
  const w=512/6,h=512/6,u=x*w,v=y*h
  const l=38+rng()*10,H=12+rng()*6
  const g=ctx.createLinearGradient(u,v,u+w,v)
  for(const [stop,d] of [[0,-16],[.06,-11],[.25,0],[.53,10],[.76,6],[.91,-2],[1,-16]])g?.addColorStop?.(stop,'hsl('+H+' 57% '+(l+d)+'%)')
  ctx.fillStyle=g;ctx.fillRect(u,v,w+1,h+1)
  ctx.fillStyle='#5126178a';ctx.fillRect(u,v,w,3)
  ctx.fillStyle='#ffc28c66';ctx.fillRect(u,v+h-3,w,2)
  for(let i=0;i<290;i++){ctx.fillStyle=i%2?'#ffc98835':'#56201128';ctx.fillRect(u+w*rng(),v+h*rng(),rng()*3,1.6)}
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=16
 return tiling=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.81})
}
export function roof(scene,props,id,x,z,sx,sy,sz){
 const house=id===1,ridge=z-(house?.685:.21)*sz,cx=x-(house?0:.222*sx)
 const w=(house?7.82:6.13)*sx,H=(house?4.72:4.34)*sy,cols=house?32:26
 const pos=[],uv=[],index=[]
 for(const side of [-1,1]){
  const end=z+side*(house?3.32:2.53)*sz
  const h=(house?(side===1?2.585:2.93):2.58)*sy
  const rows=side===1?13:10,n=cols*6
  for(let i=0;i<=rows;i++){
   const k=i/rows,Z=T.MathUtils.lerp(ridge,end,k)
   const y=T.MathUtils.lerp(H,h,k)-(house&&side>0?.22*Math.sin(k*Math.PI):0)
   const start=pos.length/3
   for(let j=0;j<=n;j++){
    const q=j/n
    pos.push(cx+(q-.5)*w,y+.061*sy*Math.sin(Math.PI*(j%6)/6),Z)
    uv.push(j/36,1-i/6)
    if(i&&j){const a=start+j;index.push(a-1,a,a-n-1,a-1,a-n-1,a-n-2)}
   }
   if(i)for(const s of [-1,1]){
    const a=start+(s>0?n:0),b=a-n-1
    pole(props,0x743b25,pos.slice(b*3,b*3+3),pos.slice(a*3,a*3+3),.115,.995,8)
   }
  }
  box(props,0x773f28,cx,h-.063,end,w+.035,.153,.13,.022)
  box(props,0xc57844,cx,h-.102,end+.067*side,w-.026,.032,.022)
  const pitch=Math.atan2(H-h,Math.abs(end-ridge))
  const soffit=box(props,0x663522,cx,(H+h)/2-(house&&side>0?.255:.089),(ridge+end)/2,w-.04,.13,Math.hypot(H-h,end-ridge))
  soffit.rotation.x=pitch*side
 }
 pole(props,0xb35632,[cx-w/2-.042,H+.035,ridge],[cx+w/2+.042,H+.035,ridge],.218,1,16)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 const tile=mesh(scene,g,clay(),0,0,0)
 tile.userData.snow=3
}
export function snacks(scene,props){
 const map=typeof Image==='undefined'?new T.Texture():new T.TextureLoader().load('/jajan.webp')
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=16
 const packets=[[10,9,74,140],[98,10,185,130],[208,9,295,124],[317,10,398,114],[424,11,498,98],[520,11,586,98],[330,141,401,212],[426,124,497,213],[522,125,587,214]]
 const pos=[],index=[],uv=[]
 const packet=(x,y,z,k,size)=>{
  const [left,top,right,bottom]=packets[k%packets.length],base=pos.length/3
  const width=size*Math.min(.82,(right-left)/(bottom-top))
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
   const a=j/4,b=i/6,puff=Math.sin(a*Math.PI)*Math.sin(b*Math.PI)
   pos.push(x+(a-.5)*width*(1-.06*Math.sin(b*Math.PI)),y+(.5-b)*size,z+puff*.036+.005*Math.cos(j*3))
   uv.push((left+a*(right-left))/600,1-(top+b*(bottom-top))/220)
   const n=base+i*5+j
   if(i&&j)index.push(n-6,n-1,n,n-6,n,n-5)
  }
 }
 for(const side of [-1,1]){
   const X=14+side*1.66
   box(props,0x4d2d1c,X,1.54,-1.62,2.11,1.78,.15)
   for(let row=0;row<3;row++){
     box(props,0xbb7439,X,1.07+row*.447,-1.31,2.095,.065,.48,.026)
     for(let i=0;i<8;i++)packet(X+(i-3.5)*.252,1.29+row*.447,-1.133,(row*5+i+side+3)%9,.37)
   }
   for(let i=0;i<6;i++){
    const x=14+side*(1+i*.318)
    box(props,0x8f5834,x,2.33,-.849,.018,.15,.015)
    for(let j=0;j<2;j++)packet(x,2.132-j*.388,-.811+.029*Math.sin(i+j*3),i+side+1+j*3,.391)
   }
   box(props,0x6e361c,14+side*2.782,1.247,-1.13,.109,2.47,.25,.018)
 }
 box(props,0x492e1f,14,1.13,-2.82,1.62,2.16,.142)
 for(let row=0;row<4;row++){
   box(props,0xad6940,14,.331+row*.414,-2.57,1.64,.067,.373)
   for(let i=0;i<5;i++)packet(14+(i-2)*.296,.54+row*.414,-2.412,i+row*2,.366)
 }
 for(let i=0;i<6;i++)packet(14+(i-2.5)*.266,2.09,-.906,i,.356)
 box(props,0xb3622f,14,2.37,-.875,5.65,.081,.113,.022)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
 mesh(scene,g,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x48443b,side:T.DoubleSide,roughness:.36}),0,0,0)
}
