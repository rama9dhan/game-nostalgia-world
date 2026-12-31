import * as T from 'three'
import {mesh,slab,tex} from './village.js'

// Hand drawn kite, cloud and star repeats. Print the pattern once, then reuse it.
export function skyPaper(){
 const map=tex((c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#3d92cf');grad.addColorStop(.65,'#80d3f4');grad.addColorStop(1,'#bee8e9')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)for(let i=-1;i<6;i++){
   c.save();c.translate((i+.36+.5*(j%2))*213,67+j*147+15*Math.sin(i*4+j*3))
   if((i+2*j+5)%4===0){
    c.rotate(-.27);c.strokeStyle='#fffada';c.lineWidth=3;c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-36,32,38,51,6,76);c.stroke()
    for(let k=0;k<4;k++){
     c.fillStyle=['#ffe76c','#ef6451','#ff914b','#fff3cd'][k]
     c.beginPath();c.moveTo(0,0);c.lineTo(k%2?23:-23,-8);c.lineTo(0,k<2?-35:28);c.fill()
    }
   }else{
    c.scale(.8+.18*Math.cos(i),.8)
    for(const [x,y,r] of [[-52,0,21],[-17,-16,37],[14,-22,41],[50,-2,23]]){
     c.fillStyle='#fdf9e9';c.beginPath();c.arc(x,y,r,0,7);c.fill()
    }
    c.fillRect(-52,-10,100,31)
   }
   c.restore()
   c.fillStyle='#fff3a6';c.beginPath()
   for(let q=0;q<10;q++){const a=q*Math.PI/5,r=q%2?5:13;c.lineTo((i+.8)*213+Math.sin(a)*r,j*147+105+Math.cos(a)*r)}
   c.fill()
  }
 },1024,640)
 return new T.MeshStandardMaterial({map,roughness:.86})
}

export function playroom(scene,magic){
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
  const b=slab(scene,col,-.704+i*.214,.107,1.856,.198,.2,.2,.021)
  b.rotation.y=.31*Math.sin(i*7)
  const stamp=tex((c,w,h)=>{c.fillStyle='#fff5ca';c.textAlign='center';c.font='900 84px Nunito';c.fillText('ABC'[i],w/2,95)},128,128)
  mesh(b,new T.PlaneGeometry(.17,.17),new T.MeshBasicMaterial({map:stamp,transparent:true}),0,0,.101)
 }
 const star=new T.Shape()
 for(let i=0;i<=10;i++){
  const a=i*Math.PI/5,r=i%2?.082:.177
  if(!i)star.moveTo(0,r);else star.lineTo(Math.sin(a)*r,Math.cos(a)*r)
 }
 mesh(magic,new T.ExtrudeGeometry(star,{depth:.023,bevelThickness:.008,bevelSize:.01,bevelSegments:2}),
  new T.MeshStandardMaterial({color:0xffd24f,emissive:0xef8011,emissiveIntensity:.58}),0,1.57,.061)
 const edge=new T.MeshBasicMaterial({color:0x97ffe7})
 for(const s of [-1,1])slab(magic,edge,.455*s,1.104,.088,.018,2.052,.014)
 slab(magic,edge,0,2.117,.088,.938,.018,.014)
}
