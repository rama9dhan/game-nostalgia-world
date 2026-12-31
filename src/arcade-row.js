import * as T from 'three'
import {group,box,ball,cyl,pole,wood,dark,paint} from './art.js'

const honey=0xe6a04a,cream=0xffe5b7,coffee=0x462128,brass=0xcf8538
const colors=[[0xb63e2b,0xffb24e],[0x124269,0x39cbd1],[0x125445,0xe4b659]]
function awning(g,w,accent,trim){
  // Curved canvas strips with a rolled, scalloped hem. Baked once with the timber.
  for(let i=0;i<9;i++){
    const a=group(g,((i+.5)/9-.5)*w,0,0),c=i%2?trim:accent
    let y=2.99,z=-1
    for(let k=1;k<=6;k++){
      const t=k/6,py=2.99-.402*t*t,pz=-1+t*2.14
      box(a,c,0,(y+py)/2,(z+pz)/2,w/9+.001,.061,Math.hypot(py-y,pz-z)+.01).rotation.x=Math.atan2(y-py,pz-z)
      y=py;z=pz
    }
    box(a,c,0,y-.056,z,w/9,.143,.065)
    ball(a,c,0,y-.112,z,w/9,.19,.064,12)
    box(a,cream,0,y-.021,z+.034,w/9,.021,.014)
  }
}
function artCard(g,lit,x,y,z,w,h,kind){
  const map=paint(512,kind===2?704:300,(c,W,H)=>{
    const pool=kind===1,poster=kind===2
    c.fillStyle=poster?'#f4c37b':pool?'#154834':'#091932'
    c.fillRect(0,0,W,H)
    c.strokeStyle=pool?'#b8dfbb':poster?'#923e26':'#78ecfc';c.lineWidth=6
    c.strokeRect(12,12,W-24,H-24)
    c.textAlign='center'
    if(poster){
      for(let i=0;i<22;i++){
        c.fillStyle=i%2?'#c44b28':'#f5ba51'
        c.beginPath();c.moveTo(256,366);c.arc(256,366,216,i*Math.PI/11,(i+1)*Math.PI/11);c.fill()
      }
      for(const [r,y,col] of [[142,371,'#16272c'],[79,338,'#fff5d7']]){
        c.beginPath();c.arc(256,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
      }
      c.fillStyle='#35232c';c.font='bold 142px Georgia';c.fillText('8',256,388)
      c.font='bold 79px Georgia';c.fillText('BILIAR',256,115);c.font='bold 53px Georgia';c.fillText('MELATI',256,647)
      return
    }
    c.fillStyle=pool?'#e5ebcb':'#b7efff'
    c.font=pool?'italic bold 42px Georgia':'bold 42px monospace'
    c.fillText(pool?'Papan Skor':'AIR HOCKEY',256,68)
    if(pool){
      c.lineWidth=4;c.beginPath();c.moveTo(256,91);c.lineTo(256,264)
      for(let j=0;j<3;j++){c.moveTo(37,91+j*60);c.lineTo(475,91+j*60)}
      c.stroke();c.font='italic 42px Georgia'
      for(let i=0;i<3;i++){
        c.fillText(['Merah','Biru','Hijau'][i],146,137+i*60)
        c.fillText(['12','08','05'][i],373,137+i*60)
      }
    }else{
      for(let i=0;i<2;i++){
        c.fillStyle=i?'#ff6465':'#79fff9';c.shadowColor=c.fillStyle;c.shadowBlur=11
        c.font='bold 126px monospace';c.fillText(i?'02':'04',150+i*212,207)
      }
      c.font='bold 39px monospace';c.fillStyle='#ffdb77';c.fillText('01:42',256,265)
    }
  })
  map.anisotropy=8
  const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:0,roughness:.76})
  lit.push([mat,kind===0?.83:.31])
  const face=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  face.position.set(x,y,z);g.add(face)
  box(g,kind===0?0x173044:brass,x,y,z-.046,w+.085,h+.085,.081,.053)
}
function prize(g,x,y,col,special){
  const p=group(g,x,y,-.289)
  ball(p,col,0,.079,0,.223,.177,.174,9)
  ball(p,col,0,.217,0,.27,.227,.188,11)
  for(const s of [-1,1]){
    ball(p,col,s*.093,.309,0,.092,special?.154:.099,.081,8).rotation.z=-s*.2
    ball(p,0xff9e84,s*.093,.314,.033,.059,special?.106:.061,.033,7).rotation.z=-s*.2
    ball(p,coffee,s*.053,.221,.086,.031,.038,.022,7)
    ball(p,col,s*.1,.066,.068,.088,.098,.091,7)
  }
  ball(p,cream,0,.18,.087,.11,.082,.047,8)
  ball(p,coffee,0,.197,.113,.037,.024,.018,7)
}
export function arcadeBooth(parent,lamps,lit,i,x,w){
 const [accent,trim]=colors[i],g=group(parent,x,0,24.03),a=w*.5-.072
 const bulb=(u,y,v,r,c)=>lamps.push([x+u,y,24.03+v,r,c])
 for(let j=0;j<13;j++)box(g,j%2?wood:0x8a4b2b,w*((j+.5)/13-.5),1.39,-.74,w/13-.005,2.78,.087,.015)
 for(const s of [-1,1]){
   box(g,dark,a*s,1.39,.855,.11,2.78,.122,.025)
   pole(g,wood,[a*s,2.14,.855],[a*s,2.71,.29],.08)
   box(g,brass,a*s,.206,.855,.149,.412,.147,.033)
   for(let j=0;j<8;j++)box(g,j%2?0x915734:wood,a*s,1.3,-.68+.187*j,.063,2.61,.18)
   for(let j=0;j<7;j++)bulb(a*s,1.14+j*.183,.929,.028,i===1?(s>0?0xff4249:0x3cffff):0xffb454)
 }
 box(g,dark,0,2.68,0,w,.134,2)
 box(g,accent,0,.461,0,w-.11,.899,1.455,.045)
 box(g,wood,0,.928,0,w,.08,1.56,.034)
 box(g,trim,0,.834,.74,w-.11,.06,.032)
 awning(g,w+.025,accent,trim)
 if(i===0){
   for(let r=0;r<3;r++){
    const y=1.032+r*.424
    box(g,wood,0,y-.035,-.37,w-.14,.071,.51,.038)
    for(let j=0;j<5;j++)prize(g,(j-2)*.361,y,[0xe4a258,0xe67264,0x8bbfa8,0xfbe4ab,0xd899ad][(2*r+j)%5],(r+j)%3===1)
   }
   for(let j=0;j<9;j++){
    const u=(j-4)*.211,y=2.34+.116*(u*u)
    cyl(g,[0xe54e43,0xfacf55,0x48b09e][j%3],u,y,.452,.205,.195,0,3).rotation.z=Math.PI
    pole(g,coffee,[u-.11,y+.1,.452],[u+.11,y+.1,.452],.014)
   }
   for(const s of [-1,1]){
    const u=s*(a-.18)
    cyl(g,brass,u,2.35,.61,.044,.44)
    bulb(u,2.08,.61,.118,0xffae47)
    for(const v of [-1,1])cyl(g,brass,u,2.08+v*.107,.61,.168,.051)
   }
 }else if(i===1){
   artCard(g,lit,0,1.98,-.46,1.72,.862,0)
   box(g,brass,0,1.363,-.32,1.94,.073,.16)
   for(let j=0;j<4;j++){
    const u=(j-1.5)*.446
    const p=group(g,u,1.246,-.205)
    p.rotation.x=Math.PI/2
    cyl(p,j%2?0xdc3d42:0x18c4cd,0,0,0,.288,.072,1,20)
    cyl(p,cream,0,.074,0,.112,.116,.83,14)
   }
   for(const side of [-1,1])box(g,side<0?0x45dfff:0xff3844,side*.92,1.864,-.321,.061,.966,.075,.061)
 }else{
   artCard(g,lit,-.46,1.819,-.48,1.36,.85,1)
   artCard(g,lit,.622,1.897,-.49,.475,.697,2)
   for(let j=0;j<5;j++){
    const u=.931+j*.09
    cyl(g,cream,u,1.707,-.11,.038,1.58,.46,7)
    cyl(g,j%2?dark:honey,u,1.102,-.11,.043,.36)
   }
   for(const y of [1.014,1.901])box(g,brass,1.115,y,-.083,.532,.073,.108)
   cyl(g,coffee,.117,2.515,.495,.02,.316)
   cyl(g,brass,.117,2.36,.495,.132,.126)
   cyl(g,0x126443,.117,2.244,.495,.555,.196,.218,24)
   cyl(g,brass,.117,2.14,.495,.572,.026,1,24)
   bulb(.117,2.094,.495,.081,0xffdb88)
 }
}
