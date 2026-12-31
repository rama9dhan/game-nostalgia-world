import {bilingual,lettering} from './island-language.js'
import {canopy} from './land.js'
import * as T from 'three'
import {paint,group,ball,pole,cyl,box,hoop,bake,shadow,sign} from './art.js'
import {mesh,model} from './village.js'

const patterns={
 air:['#156c9a','rings'],gimbot:['#bb4033','bricks'],congklak:['#873a21','seeds'],gasing:['#b64827','top'],
 karung:['#996022','finish'],kelereng:['#127e86','marbles'],layangan:['#a3374c','kite'],beyblade:['#286aac','top'],
 gearclash:['#af3520','gears'],botol:['#187f71','bottle'],wadah:['#ba4331','cup'],gelang:['#196e82','rings'],
 kaleng:['#a44120','tin'],catur:['#252c49','chess'],domino:['#803f20','dice'],remi:['#b33232','cards'],
 sos:['#275985','grid'],tutup:['#ab5422','cap'],ulartangga:['#0c7863','ladder'],karambol:['#875223','puck'],
 bebek:['#126786','duck'],buaya:['#287244','teeth'],billiard:['#156456','eight'],hockey:['#195794','mallet']
}
const cream='#fff5c9',gold='#ffce53'
function crest(a,kind){
 a.save();a.translate(66,64);a.lineWidth=5;a.lineCap='round'
 const line=(pts,c=cream,n=6)=>{a.strokeStyle=c;a.lineWidth=n;a.beginPath();pts.forEach(p=>a.lineTo(...p));a.stroke()}
 const circle=(x,y,r,c,fill=false)=>{a.beginPath();a.arc(x,y,r,0,6.29);a.fillStyle=a.strokeStyle=c;fill?a.fill():a.stroke()}
 const rect=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
 circle(0,0,46,'#15223660',true)
 switch(kind){
 case 'rings':circle(-12,-6,17,gold);circle(11,9,17,cream);break
 case 'bricks':for(let i=0;i<5;i++)rect(i<3?i*18-26:-9,i<3?6:6-(i-2)*17,15,15,gold);break
 case 'top':line([[0,-32],[0,28]]);for(let j=-1;j<=1;j++)line([[-27+j*7,j*12],[27-j*7,j*12]],j?cream:gold,9);break
 case 'finish':case 'chess':case 'grid':for(let j=-2;j<=1;j++)for(let i=-2;i<=1;i++)if((i+j)%2)rect(13*i,13*j,13,13,kind==='finish'?gold:cream);break
 case 'marbles':case 'seeds':for(const [x,y] of [[-14,12],[14,12],[0,-13]]){circle(x,y,12,y<0?cream:gold,true);circle(x+3,y-4,3,'white',true)}break
 case 'kite':line([[0,31],[24,-8],[0,-30],[-24,-8],[0,31]]);line([[0,-29],[0,29]],gold);line([[-20,-8],[20,-8]],gold);break
 case 'gears':case 'cap':circle(0,0,18,gold);for(let i=0;i<10;i++){a.rotate(.628);line([[0,21],[0,29]])}break
 case 'bottle':line([[-8,-26],[-8,-7],[-17,5],[-17,27],[17,27],[17,5],[8,-7],[8,-26],[-8,-26]]);rect(-12,8,24,11,gold);break
 case 'cup':line([[-23,-10],[-15,27],[15,27],[23,-10],[-23,-10]]);circle(-5,-23,9,gold,true);break
 case 'tin':for(const [x,y] of [[-21,2],[2,2],[-10,-23]]){rect(x,y,19,22,cream);rect(x,y+6,19,9,gold)}break
 case 'dice':case 'cards':a.rotate(-.31);rect(-20,-28,40,56,cream);for(let i=-1;i<=1;i++)circle(10*i,16*i,5,'#a32817',true);break
 case 'ladder':a.rotate(.39);for(let i=-1;i<=1;i+=2)line([[15*i,-28],[15*i,28]]);for(let j=-2;j<=2;j++)line([[-14,j*10],[14,j*10]],gold,4);break
 case 'duck':circle(9,-11,15,gold,true);circle(-9,10,17,gold,true);rect(-8,2,24,16,gold);circle(12,-15,3,'#322012',true);rect(19,-10,13,7,'#f97033');break
 case 'teeth':line([[-28,-17],[28,-17],[28,17],[-28,17]],gold);for(let j=-2;j<=1;j++)line([[j*11,-14],[j*11,-4]],cream,7);break
 case 'eight':circle(0,0,28,cream,true);a.font='900 47px Arial';a.fillStyle='#212a30';a.fillText('8',-13,17);break
 case 'mallet':case 'puck':circle(0,0,28,gold);circle(0,0,14,cream,true);break
 }
 a.restore()
}
export function badge(g,id,label,y,z,w,field){
 const [color,kind]=patterns[id]
 const tx=bilingual(paint(640,128,()=>{}),(a,W,H)=>{
  a.fillStyle=color;a.fillRect(0,0,W,H)
  a.strokeStyle='#ffe994';a.lineWidth=4;a.strokeRect(6,6,W-12,H-12)
  for(let i=0;i<18;i++){a.fillStyle='#fff1';a.fillRect(i*39,10,2,108)}
  crest(a,kind)
  a.textAlign='center';a.font='900 63px "Nunito",sans-serif'
  a.fillStyle='#15182266';a.fillText(lettering(label.toUpperCase()),367,89,460)
  a.fillStyle='#fff6d9';a.fillText(lettering(label.toUpperCase()),367,85,460)
 })
 const panel=group(g,0,y,z)
 if(field){
  panel.userData.fieldBadge=true
  panel.position.x=id==='layangan'?-.46:.33
  pole(panel,0x764127,[0,-y,0],[0,.09,0],.046)
  panel.rotation.x=-.15
 }
 box(panel,0x61351e,0,0,0,w+.052,w*.2+.052,.047,.03)
 mesh(panel,new T.PlaneGeometry(w,w*.2),new T.MeshStandardMaterial({map:tx,roughness:.52,emissiveMap:tx,emissive:0x282828}),0,0,.026)
 for(const s of [-1,1]){
  cyl(panel,0xffb85e,s*w*.504,0,.029,.028,.018,1,9).rotation.x=1.57
  if(!field)box(panel,0x9f5b34,s*w*.455,.16,-.06,.049,.26,.044,.01)
 }
 if(field)bake(panel,false)
}
export function finishToys(g,id){
 if(['gimbot','air'].includes(id)){
  for(let i=-1;i<=1;i++)box(g,0x322734,i*.042,.821,.119,.015,.066,.014,.02)
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)ball(g,0xf8d88f,s*.388,1.016+j*.08,.103,.017,.017,.015)
   box(g,0x3d2b28,s*.199,1.409,0,.148,.026,.095,.028)
  }
  const tint=id==='air'?0x5dc4de:0x53635f
  for(let j=0;j<6;j++)box(g,tint,-.24+.087*j,1.281,.123,.061,.021,.004)
 }
 if(id==='bebek')for(let i=0;i<5;i++){
  const a=i*1.2566+.3
  for(const s of [-1,1])ball(g,0x312434,.34*Math.cos(a)+s*.036,1.104,.32*Math.sin(a)+.112,.019)
 }
 if(id==='buaya')for(let j=-3;j<=3;j++)cyl(g,0xfff2be,j*.098,1.29,.348,.054,.091,1.4,9)
 if(['sos','ulartangga','tutup'].includes(id)){
  for(let j=0;j<3;j++){cyl(g,[0x389aa7,0xffca52,0xca3a28][j],.706,.756+j*.039,.396,.124,.032);hoop(g,0xffdb77,.706,.771+j*.039,.396,.053,.007)}
 }
 if(['billiard','hockey','karambol'].includes(id))for(let j=-5;j<=5;j++)ball(g,0xffdc92,j*.13,.914,.515,.021,.009,.021)
 if(['kaleng','wadah','botol','gelang'].includes(id))for(let j=-1;j<2;j++){
  const x=j*(id==='kaleng'?.37:.615)
  for(let i=0;i<3;i++)hoop(g,[0xffcc54,0xfaf2cc,0xffcc54][i],x,.918+i*.037,0,id==='wadah'?.176:.155,.012)
 }
}
export function activities(scene){
 const g=group(scene)
 const tree=group(g,7.01,0,13.17),leaves=canopy(scene)
 shadow(tree,0,0,3.28,2.91)
 pole(tree,0x65472e,[0,0,0],[.1,2.69,.11],.27,.63)
 for(let i=0;i<9;i++){
  const a=i*2.4,b=Math.cos(a),c=Math.sin(a),y=2.32+(i%4)*.42
  pole(tree,0x886148,[0,1.53,0],[b,y,c],.099,.33)
  for(let j=0;j<6;j++){
   const f=a+j*2.4
   leaves.add(7.01+b+.43*Math.sin(f),y+.32+.18*Math.cos(f*3.18),13.17+c+.43*Math.cos(f),1.64,1.55,-f,.56+.42*Math.sin(f))
  }
  ball(tree,i%2?0xffab24:0xefa63e,b,y-.34,c,.167,.29,.17).rotation.z=.43
  pole(tree,0x7f9333,[b,y,c],[b,y-.34,c],.021)
 }
 leaves.finish()
 const sling=group(tree,-.57,0,.37)
 pole(sling,0x995121,[0,0,0],[0,.79,0],.125,.68)
 for(let s of [-1,1]){
  pole(sling,0xa34c21,[0,.76,0],[s*.293,1.17,0],.107)
  pole(sling,0xffc035,[s*.293,1.17,0],[0,1.052,.204],.04)
  for(let i=0;i<3;i++)cyl(sling,0xdf5639,0,.449+i*.051,0,.124,.027)
 }
 box(sling,0x4f362a,0,1.052,.2,.169,.123,.042,.043)
 sign(tree,'KETAPEL',0,1.43,.201,1.23,.265,0x13664b)
 // Toy shop display. The full-sized board is parked separately by the rider.
 const display=model(g,'mini-skate__skateboard',13.98,1.9,11.47,.25,.084,.74,0)
 display.rotation.set(1.57,0,.61,'ZXY')
 box(g,0x753d28,13.98,1.90,11.28,.85,1.14,.089)
 box(g,0xffdb80,13.98,1.90,11.34,.765,1.056,.038)
 model(g,'mini-arcade__arcade-machine',8.4,0,25.21,null,1.61,null,.17)
 model(g,'mini-arcade__air-hockey',15,.04,26,1.65,.57,.89)
 bake(g)
}
