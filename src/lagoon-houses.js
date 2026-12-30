// Hand-built surfacing for the three buildings. Local +Z faces the beach.
import * as T from 'three'
import {group,ball,pole,cyl,hoop,box} from './art.js'
const {sin,cos,abs,pow,PI,sqrt}=Math,TAU=PI*2
const {smoothstep:ss}=T.MathUtils
const C=x=>new T.Color(x)
const gold=0xffbe52,light=0xffe8a3,brass=0xc67828,bronze=0x723217,iron=0x263e54
function part(g,geo,color=0xffffff){
 const o=new T.Mesh(geo)
 o.userData.tint=C(color);g.add(o)
 return o
}
// Build on a regular two-parameter surface with shared vertices. Average
// normals across the longitude seam, keeping bevels on the fitted trim.
function surface(g,n,m,fn,wrap=false){
 const xyz=[],rgb=[],tri=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const [x,y,z,c]=fn(i/n,j/m)
  xyz.push(x,y,z);rgb.push(c.r,c.g,c.b)
  const a=i+j*(n+1),b=a+n+1
  if(i<n&&j<m)tri.push(a,a+1,b,b,a+1,b+1)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 mesh.setIndex(tri);mesh.computeVertexNormals()
 if(wrap){
  const norm=mesh.attributes.normal
  for(let j=0;j<=m;j++){
   const a=(n+1)*j,b=a+n
   const N=new T.Vector3().fromBufferAttribute(norm,a).add(new T.Vector3().fromBufferAttribute(norm,b)).normalize()
   norm.setXYZ(a,N.x,N.y,N.z);norm.setXYZ(b,N.x,N.y,N.z)
  }
 }
 return part(g,mesh)
}
function line(g,color,pts,r,n=6){
 const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 return part(g,new T.TubeGeometry(curve,Math.max(12,pts.length*2),r,n,false),color)
}
function dial(g,x,y,z,r,metal,lit=false){
 const node=group(g,x,y,z);node.scale.setScalar(r)
 const disc=(c,R,d,Z)=>{const ring=cyl(node,c,0,0,Z,R*2,d,1,36);ring.rotation.x=PI/2}
 disc(iron,1.14,.4,-.114);disc(metal,1.018,.22,.12)
 hoop(node,lit?brass:0x36556c,0,0,.2,1.013,.078,true)
 hoop(node,lit?light:0xa9d9db,0,0,.237,.973,.032,true)
 hoop(node,0x0b2339,0,0,.25,.766,.112,true)
 hoop(node,lit?gold:0x7bc4d5,0,0,.322,.743,.041,true)
 // Convex glass with a deep rim and curved reflection.
 surface(node,32,10,(u,t)=>{
  const a=u*TAU,r=.725*t,shade=cos(a)*t
  const color=C(0x96fff9).lerp(C(0x0989bc),ss(t,.09,1)).lerp(C(0x082554),ss(shade,.22,1)*.89)
  return [sin(a)*r,cos(a)*r,.493-.205*t*t,color.multiplyScalar(1.36)]
 },true)
 line(node,0xe3ffff,[[-.49,.18,.417],[-.39,.335,.42],[-.22,.454,.415],[-.03,.51,.41]],.033)
 ball(node,0xffffff,-.324,.272,.46,.156,.12,.058,9)
 ball(node,0xb6ffff,.36,-.26,.445,.069,.081,.026)
 for(let i=0;i<10;i++)ball(node,lit?light:0xd6e6d9,.875*sin(i*TAU/10),.875*cos(i*TAU/10),.259,.096,.096,.083,6)
 return node
}
function portal(g,y,z,size,kind){
 const d=group(g,0,y,z);d.scale.setScalar(size)
 const p=kind===0,m=kind===1
 const frame=p?brass:m?0x415065:0x984c21
 const rim=p?gold:m?0x8aafbc:0xc8844d
 function arch(w,depth,front,colour){
  const shape=new T.Shape()
  shape.moveTo(-w,-.15);shape.lineTo(w,-.15);shape.lineTo(w,.858)
  shape.absarc(0,.858,w,0,PI,false);shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth,curveSegments:18,bevelThickness:.03,bevelSize:.024,bevelSegments:3})
  part(d,geo,colour).position.z=front-depth
 }
 arch(.53,.52,0,p?bronze:m?0x232330:0x663c28)
 arch(.482,.116,.067,frame)
 arch(.402,.057,.105,0x321c1c)
 const arc=[[-.485,-.04,.089],[-.485,.48,.089]]
 for(let i=0;i<=20;i++)arc.push([-.485*cos(i*PI/20),.858+.485*sin(i*PI/20),.089])
 arc.push([.485,.48,.089],[.485,-.04,.089])
 line(d,rim,arc,.029)
 for(let j=-4;j<=4;j++){
  const x=j*.084
  const h=(a)=>.858+sqrt(.383**2-a*a)
  const shade=[0x995121,0xbf6931,0xb05920,0xad5e2d][(j+4)%4]
  surface(d,4,9,(u,v)=>{
   const a=x+(u-.5)*.0805,b=(h(a)+.085)*v-.085
   const grain=.94+.065*sin(121*a+2.2*sin(6*b+j))+.046*sin(11*b+a*60)
   return [a,b,.147+.011*sin(u*PI),C(shade).multiplyScalar(grain*1.21)]
  })
 }
 for(let i=0;i<11;i++){
  const a=i*PI/10
  ball(d,p?light:brass,.434*cos(a),.858+.434*sin(a),.118,.039,.039,.033,7)
 }
 for(const h of [.256,.865]){
  box(d,m?iron:bronze,-.244,h,.184,.288,.064,.032,.23)
  for(const x of [-.34,-.154])ball(d,gold,x,h,.207,.025)
 }
 ball(d,bronze,.279,.554,.179,.128,.137,.067)
 ball(d,gold,.279,.554,.229,.087)
 if(p){
   const wheel=group(d,0,.679,.206)
   hoop(wheel,bronze,0,0,0,.192,.045,true)
   hoop(wheel,gold,0,0,.037,.199,.018,true)
   for(let i=0;i<8;i++){
    const a=i*PI/4
    pole(wheel,brass,[0,0,.021],[.251*cos(a),.251*sin(a),.021],.026)
    ball(wheel,gold,.252*cos(a),.252*sin(a),.021,.052)
   }
   ball(wheel,brass,0,0,.035,.146);ball(wheel,light,0,0,.091,.074)
 }else if(!m)dial(d,0,.856,.159,.137,brass,true)
 box(d,m?0x839da0:0xbe8353,0,.042,.143,1.065,.116,.37,.17)
}
// Padded diamonds with a recessed border, a warm sunlit shoulder and a
// small thorn at the centre of each cell. No rods laid over a sphere.
export function pineapple(g){
 const w=1.312,h=1.965,mid=1.412
 const off=-.865
 const profile=y=>w*sqrt(Math.max(0,1-((y-mid)/h)**2))*(1-.049*(y-mid))
 surface(g,160,112,(u,v)=>{
   const a=TAU*u,t=T.MathUtils.lerp(off,1.568,v),y=mid+h*sin(t)
   const X=u*10,Y=(v*7)-2.25
   const A=abs(sin(PI*(X+Y))),B=abs(sin(PI*(X-Y)))
   const edge=ss(Math.min(A,B),.017,.516),pad=pow(A*B,.51)
   const spine=pow(A*B,19),growth=ss(y,-.04,.95)
   const r=profile(y)*(1+.037*pad-.017*spine+.022*edge)
   const c=C(0x9b2c05).lerp(C(0xff6b09),edge)
   c.lerp(C(0xffc535),.58*pad+.126*sin(t*4+a))
   c.lerp(C(0x9b3608),ss(spine,.49,.98))
   c.multiplyScalar((.73+.28*growth)*(.94+.11*sin((X+Y)*6.28+.2)+.09*sin((Y-X)*6.28)))
   return [sin(a)*r,y,cos(a)*r,c]
 },true)
 for(let j=0;j<3;j++)for(let i=0;i<10-2*j;i++){
  const leaf=group(g,0,3.063+j*.055,0)
  leaf.rotation.y=TAU*i/(10-2*j)+j*.48
  const out=[1.13,.748,.35][j]+.107*sin(i*2.71),high=[.86,1.345,1.67][j]+.12*cos(i*4.38)
  surface(leaf,8,14,(u,t)=>{
    const k=u*2-1,width=.296*pow(Math.max(0,sin(PI*(.11+.889*t))),.745)*(1-.18*j)
    const col=C(0x184d34).lerp(C([0x52a42a,0x92c52a,0xc1db32][j]),.11+.81*t)
    col.multiplyScalar(.80+.35*(1-abs(k))+.26*(k===0)+.12*k)
    return [width*k+.084*sin(t*3+i)*t,.048+t*(high+.47)-.47*t*t-.049*abs(k),.115+out*t*(.56+.44*t)+width*abs(k)*.44,col]
  })
 }
 portal(g,.249,1.398,1.023,0)
 for(const [ang,y,r] of [[-.534,2.184,.302],[.835,1.295,.251],[-1.78,1.46,.222],[2.46,1.93,.239]]){
  const o=group(g);o.rotation.y=ang
  dial(o,0,y,profile(y)*1.045,r,brass,true)
 }
 line(g,brass,[[.905,2.46,-.32],[1.199,2.46,-.32],[1.331,2.474,-.32],[1.437,2.56,-.32],[1.459,2.778,-.32],[1.459,3.008,-.32]],.091,16)
 for(const y of [2.71,2.903,2.998])hoop(g,gold,1.459,y,-.32,.112,.027)
 cyl(g,bronze,1.459,3.002,-.32,.171,.027)
}
// Continuous lofts. Each cross section carries radius, depth, centre,
 // exponent and pigmentation, including the rolled edges at the crown.
function carve(g,rows,colour,n=52,rough=.012){
 const power=(x,p)=>Math.sign(x)*pow(abs(x),p)
 surface(g,n,rows.length-1,(u,v)=>{
   const [y,w,d,z,p,l]=rows[Math.round(v*(rows.length-1))],a=u*TAU
   const scar=sin(a*5+y*2.45)+.6*cos(a*8-y*9.3)+.4*cos(19*a+y*4)
   const r=1+rough*scar
   return [w*power(sin(a),p)*r,y,z+d*power(cos(a),p)*r,C(colour).multiplyScalar(l*(1+.082*scar))]
 },true)
}
export function idol(g){
 carve(g,[
  [0,1.119,.996,0,.65,.45],[.254,1.091,.962,0,.66,.52],[.402,1.058,.933,0,.668,.71],
  [.83,1.002,.91,0,.67,.873],[1.51,.927,.822,0,.674,.91],[2.14,.88,.77,0,.678,.88],
  [2.534,.821,.741,0,.675,.76],[2.94,.812,.716,0,.68,.62],[3.128,.829,.732,0,.67,.71],
  [3.19,.816,.712,0,.71,.8],[3.28,.791,.705,0,.739,.83],[3.66,.753,.663,0,.81,.91],
  [3.984,.683,.613,0,.838,1.04],[4.08,.594,.554,0,.87,1.08],[4.148,.282,.273,0,.93,1.1],
  [4.157,.002,.002,0,1,1.12]],0x6b8499,72)
 // Chamfered ears and inset window sockets, bounded by a single stone brow.
 for(const s of [-1,1]){
   const ear=group(g,s*.88,0,-.019)
   ear.rotation.y=s*.091
   carve(ear,[[1.49,.172,.175,0,.753,.52],[1.56,.257,.31,0,.53,.78],[1.719,.253,.336,0,.58,.91],[2.497,.208,.358,0,.61,.92],[2.723,.182,.314,0,.64,1.06],[2.757,.069,.169,0,.81,1.15],[2.759,.001,.002,0,.9,1.1]],0x536880,28)
   const eye=group(g,.409*s,2.537,.683)
   eye.rotation.y=s*.13;eye.rotation.x=-.123
   ball(eye,0x344456,0,0,.019,.782,.802,.29,24)
   dial(eye,0,0,.149,.285,0x6890a3)
 }
 carve(g,[[2.83,.752,.835,.045,.47,.51],[2.866,.9,.888,.078,.45,.54],[2.927,.944,.913,.087,.45,.73],[3.057,.943,.917,.07,.45,.882],[3.116,.913,.89,.046,.47,1.02],[3.154,.785,.754,.016,.58,.85]],0x7695ac)
 carve(g,[[1.677,.224,.157,1.034,.56,.46],[1.707,.273,.281,1.012,.49,.68],[1.758,.286,.29,1.003,.445,.95],[1.832,.264,.301,.989,.455,.93],[2.178,.2,.264,.927,.49,.88],[2.609,.146,.225,.849,.5,.87],[2.917,.151,.193,.80,.56,.56]],0x789cb0,42,.009)
 portal(g,.241,.939,.917,1)
}
export function dome(g){
 surface(g,82,35,(u,v)=>{
   const a=TAU*u,t=-.14+1.71*v,y=sin(t)
   const notch=.006*sin(a*11+t*3)+.002*cos(a*18+t*6)
   const r=1.426*cos(t)*(1+notch*cos(t))
   const c=C(0x955635).lerp(C(0xc68055),ss(y,-.03,.82)).multiplyScalar(.96+notch*1.43+.076*cos(a*7+t*14))
   return [sin(a)*r-.04*y,.18+1.675*y,cos(a)*r*.96,c]
 },true)
 portal(g,.241,1.361,.694,2)
 for(let j=0;j<3;j++){
   const a=1.72+j*.117
   cyl(g,bronze,1.395*sin(a),.311,1.33*cos(a),.116,.165,1,14).rotation.x=1.57
 }
 const mast=group(g,-.04,1.819,0)
 cyl(mast,bronze,0,.062,0,.243,.141,.68,18)
 cyl(mast,gold,0,.337,0,.046,.555)
 for(let i=0;i<3;i++)hoop(mast,light,0,.142+.147*i,0,.043,.014)
 pole(mast,gold,[-.436,.445,0],[.441,.445,0],.056)
 ball(mast,brass,0,.445,0,.157)
 ball(mast,light,0,.636,0,.102)
 line(mast,gold,[[-.275,.582,0],[-.439,.484,0],[-.512,.445,0],[-.313,.348,0],[-.275,.321,0]],.026)
 for(const s of [-1,1]){
  line(mast,gold,[[.219,.449,0],[.356,.462+.115*s,0],[.562,.459+.119*s,0],[.461,.449,0]],.022)
  for(let i=0;i<3;i++)pole(mast,brass,[.27+.063*i,.446,0],[.365+.06*i,.446+.101*s,0],.016)
 }
}
