import * as T from 'three'

// Rasterize only low, upward-facing triangles into the porch grid. The
// highest valid intersection is the first hit of a vertical ray from 0.76 m.
export function samplePorch(root,x,z,size){
 const step=.12,left=x-size.x*.5-.1,front=z+size.z*.5+.25
 const cols=Math.ceil((size.x+.31)/step),depth=Math.ceil(2.74/step)
 const rows=Array.from({length:cols},()=>new Float32Array(depth))
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const ab=new T.Vector3(),ac=new T.Vector3(),normal=new T.Vector3()
 root.updateMatrixWorld(true)
 root.traverse(m=>{
  if(!m.isMesh)return
  const {index,attributes:{position}}=m.geometry
  const read=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(m.matrixWorld)
  for(let k=0;k<(index?.count??position.count);k+=3){
   read(a,k);read(b,k+1);read(c,k+2)
   if(Math.min(a.y,b.y,c.y)>=.55||Math.max(a.y,b.y,c.y)<=0||Math.max(a.z,b.z,c.z)<front-2.74)continue
   ab.subVectors(b,a);ac.subVectors(c,a);normal.crossVectors(ab,ac)
   const det=-normal.y
   if(det>=-1e-10||normal.y<.69*normal.length())continue
   const i0=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-left)/step))
   const i1=Math.min(cols-1,Math.floor((Math.max(a.x,b.x,c.x)-left)/step))
   const j0=Math.max(0,Math.ceil((front-Math.max(a.z,b.z,c.z))/step))
   const j1=Math.min(depth-1,Math.floor((front-Math.min(a.z,b.z,c.z))/step))
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
    const u=left+i*step-a.x,v=front-j*step-a.z
    const s=(u*ac.z-v*ac.x)/det,t=(v*ab.x-u*ab.z)/det
    if(s<0||t<0||s+t>1)continue
    const y=a.y+s*ab.y+t*ac.y
    if(y<.55&&y>rows[i][j])rows[i][j]=y
   }
  }
 })
 return {x,left,front,step,rows}
}
