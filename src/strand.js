import * as T from 'three'
import {paint,box,pole,cyl,ball} from './art.js'

export function shades(scene,timber){
 const canvas=paint(512,512,(ctx,w,h)=>{
   ctx.fillStyle='#eee0c7';ctx.fillRect(0,0,w,h)
   for(let j=0;j<h;j+=3){
    ctx.fillStyle=j%2?'#6546213b':'#fffcec70'
    ctx.fillRect(j,0,1,h);ctx.fillRect(0,j,w,1)
   }
   ctx.fillStyle='#fff1df';ctx.fillRect(2,0,5,h)
   ctx.fillStyle='#a160273e';ctx.fillRect(7,0,3,h)
   for(let k=0;k<512;k+=8){ctx.fillRect(7,k,2,5);ctx.fillRect(k,495,4,2)}
 })
 const weave=paint(1024,1024,(c,w,h)=>{
  let seed=3387;const rand=()=>((seed=seed*48271%2147483647)/2147483647)
  c.fillStyle='#77552a';c.fillRect(0,0,w,h)
  for(let j=0;j<9;j++)for(let i=0;i<238;i++){
   const x=rand()*1024,y=1024-128*j-150
   c.strokeStyle=['#855527','#ac7437','#c88b42','#e5ad55','#a0642e','#d09047'][i%6]
   c.lineWidth=2+rand()*10;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*29-15,y+156+rand()*57);c.stroke()
   c.strokeStyle='#fffcb832';c.lineWidth=1;c.stroke()
  }
 })
 for(const tx of [canvas,weave]){tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=12}
 return (x,z,kind)=>{
  const straw=!kind,mat=new T.MeshStandardMaterial({map:straw?weave:canvas,vertexColors:true,roughness:straw?.94:.78,bumpMap:straw?weave:canvas,bumpScale:straw?.024:.003,side:T.DoubleSide})
  const pos=[],uv=[],idx=[],rgb=[],n=straw?4:12,W=straw?40:10,H=straw?17:13
  const tint=new T.Color()
  function point(q,u,v){
    if(straw){
     const w=1.73*v,dx=(2*u-1)*w
     const h=3.384-1.48*v+.36*v*v+.049*Math.sin(Math.PI*(v*8%1))+.034*v*Math.sin(73*u+53*q)
     return [x+[dx,w,-dx,-w][q],h,z+[w,-dx,-w,dx][q]*1.092]
    }
    const a=(q+u)*2*Math.PI/n,r=1.392*Math.min(1,v*1.095)
    return [x+r*Math.sin(a),2.666-.653*Math.pow(v,1.79)+.053*v*Math.sin(Math.PI*u)-Math.max(0,v-.919)*2.56*Math.sin(Math.PI*u),z+r*Math.cos(a)]
  }
  for(let q=0;q<n;q++){
   for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
    const a=i/W,b=j/H,base=pos.length/3
    pos.push(...point(q,a,b))
    uv.push(straw?(a-.5)*b*2.35:a,1-b)
    tint.setHex(straw?0xffffff:q%2?(kind===1?0xef4624:0x009aa1):0xfff5d4)
    tint.multiplyScalar(.83+.18*Math.sin(Math.PI*a)-.12*b)
    rgb.push(tint.r,tint.g,tint.b)
    if(i&&j)idx.push(base-W-2,base-W-1,base,base,base-1,base-W-2)
   }
   pole(timber,straw?0x74421f:0xe6ccb2,point(q,0,0),point(q,0,straw?1:.92),straw?.094:.023)
   if(straw){
    pole(timber,0xad7034,point(q,0,1),point(q,1,1),.095)
    for(let k=0;k<75;k++){
     const u=k/75,a=point(q,u,1)
     pole(timber,k%2?0xb87732:0xdca458,a,[a[0]+.016,a[1]-.078-.086*Math.abs(Math.cos(k*1.37)),a[2]-.014],.043,.36,4)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals()
  const roof=new T.Mesh(g,mat);roof.castShadow=roof.receiveShadow=true;roof.userData.snow=3
  scene.add(roof)
  if(straw)for(const s of [-1,1]){
    for(let i=0;i<19;i++)cyl(timber,0xc07b37,x+s*1.22,.423,z-1.18+i*.131,.046,.739,1,8)
    pole(timber,0x955228,[x+s*1.22,.829,z-1.4],[x+s*1.22,.829,z+1.4],.102)
  }else ball(timber,0xbc8a49,x,2.68,z,.151,.122,.151)
 }
}