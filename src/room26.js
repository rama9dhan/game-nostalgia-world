import * as T from 'three'
import {mesh,slab,tex} from './village.js'

export function skyPaper(){
 const map=tex((c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#3d92cf');grad.addColorStop(.65,'#80d3f4');grad.addColorStop(1,'#bee8e9')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){
    c.save();c.translate(40+i*128+(j%2)*49,58+j*128);c.rotate((i+j)%2?.12:-.15)
    c.fillStyle='#fffef8';c.beginPath()
    for(let k=0;k<10;k++){const angle=k*Math.PI/5,r=k%2?16:38;c.lineTo(Math.sin(angle)*r,-Math.cos(angle)*r)}
    c.closePath();c.fill();c.restore()
  }
 },1024,640)
 return new T.MeshStandardMaterial({map,roughness:.86})
}

export function playroom(scene){
 const rug=tex((c,w,h)=>{
  c.translate(w/2,h/2)
  for(const [r,color] of [[255,'#a33938'],[248,'#ff8556'],[236,'#ffdf9d'],[222,'#144586'],[190,'#ffe8af'],[185,'#2cb2ba']]){
   c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<20;i++){
   c.rotate(Math.PI/10);c.fillStyle='#ffdf9d';c.fillRect(-10,-209,20,6)
  }
  c.fillStyle='#ffcd49';c.beginPath()
  for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?62:146;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}
  c.fill()
 },512,512)
 const mat=new T.MeshStandardMaterial({map:rug,roughness:1})
 mesh(scene,new T.CircleGeometry(1,72),mat,.48,.012,.95).rotation.x=-Math.PI/2
 for(let i=0;i<12;i++){
  const t=i/11,y=3.087-.15*Math.sin(Math.PI*t)
  const mark=mesh(scene,new T.ConeGeometry(.084,.167,5),[0xff5353,0xffcb36,0x1b9797,0xfffadc][i%4],.11+2.59*t,y,-2.015)
  mark.rotation.z=Math.PI
 }
 for(const [i,col] of [0xf55339,0x185da1,0xf6bb32].entries()){
  const b=slab(scene,col,-.968+i*.214,.107,2.12,.198,.2,.2,.021)
  b.rotation.y=.31*Math.sin(i*7)
  const stamp=tex((c,w,h)=>{c.fillStyle='#fff5ca';c.textAlign='center';c.font='900 84px Nunito';c.fillText('ABC'[i],w/2,95)},128,128)
  mesh(b,new T.PlaneGeometry(.17,.17),new T.MeshBasicMaterial({map:stamp,transparent:true}),0,0,.101)
 }
}
