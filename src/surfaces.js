import * as T from 'three'
// Source maps from Poly Haven, stored locally. Only albedo carries an sRGB transfer function.
export const layers={}
let pending
export function loadSurfaces(){
 const loader=new T.TextureLoader()
 return pending??=Promise.all(['earth','relief','soil','cotton','weave'].map(async key=>{
  const tex=await loader.loadAsync('/surface/'+key+'.webp')
  if(key==='earth')tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=8
  layers[key]=tex
 }))
}
// Occupancy baked once on the XZ plane for the contact shadows of buildings,
// rails, crates and vegetation. It also works on low quality without a post pass.
export function groundContact(street){
 const block=street.block
 const tile=document.createElement('canvas')
 tile.width=tile.height=1024
 const c=tile.getContext('2d')
 c.fillStyle='#fff';c.fillRect(0,0,1024,1024)
 const k=1024/96
 street.block=(x,z,w,d)=>{
  block(x,z,w,d)
  c.fillStyle='rgba(0,0,0,.068)'
  const span=Math.min(.83,.23+.24*Math.min(w,d))
  for(let i=1;i<=8;i++){
   const r=span*(i/8)**1.76
   c.beginPath()
   c.roundRect((x+42-w/2-r)*k,(z+35-d/2-r)*k,(w+2*r)*k,(d+2*r)*k,r*k)
   c.fill()
  }
 }
 const map=new T.CanvasTexture(tile)
 return {map,seal(){street.block=block;map.needsUpdate=true}}
}
