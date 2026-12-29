import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Centred on the wheelbase. All four assemblies retain their own local pivots.
export function enamel(){
 const group=(p,name,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(0,y,z);p?.add(g);return g}
 const frame=group(null,'Vespa'),body=group(frame,'Hull'),fork=group(frame,'Steer',0,.51)
 const rear=group(frame,'Rear',.196,-.51),front=group(fork,'Front',.196)
 const blue=0x86d7f4,edge=0x407b96,silver=0xdfeaf1,white=0xfff8dd,black=0x202732,tan=0x944422
 const {PI,cos,sin}=Math
 const pieces=new Map()
 function mesh(p,g,c,x,y,z,q){
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv')
  if(q)g.applyQuaternion(q)
  g.translate(x,y,z)
  const color=new T.Color(c),attr=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
  for(let i=0;i<attr.count;i++)attr.setXYZ(i,color.r,color.g,color.b)
  g.setAttribute('color',attr)
  if(!pieces.has(p))pieces.set(p,[[],[],[]])
  pieces.get(p)[c===silver?1:[black,tan].includes(c)?2:0].push(g)
 }
 function box(p,c,x,y,z,w,h,d,r=.012){mesh(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)}
 function oval(p,c,x,y,z,w,h,d){mesh(p,new T.SphereGeometry(1,22,14).scale(w,h,d),c,x,y,z)}
 function bar(p,c,a,b,r,n=12){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),center=u.clone().lerp(v,.5)
  mesh(p,new T.CylinderGeometry(r,r,u.distanceTo(v),n),c,...center,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize()))
 }
 for(const p of [rear,front]){
  for(const [c,r,t] of [[black,.146,.05],[white,.135,.02],[silver,.109,.013]])mesh(p,new T.TorusGeometry(r,t,10,36).rotateY(PI/2).scale(c===black?1:2.45,1,1),c,0,0,0)
  bar(p,edge,[-.047,0,0],[.047,0,0],.105,28)
  for(const i of [-1,1]){
   oval(p,silver,i*.044,0,0,.021,.081,.081)
   for(let j=0;j<5;j++)oval(p,black,i*.061,.053*cos(j*PI*.4),.053*sin(j*PI*.4),.006,.009,.009)
  }
 }
 box(body,blue,0,.178,.052,.38,.054,.64,.026)
 box(body,blue,0,.423,-.335,.24,.422,.632,.102)
 oval(body,blue,0,.47,-.454,.19,.156,.306)
 for(const s of [-1,1]){
  oval(body,blue,s*.138,.384,-.435,.107,.166,.318)
  oval(body,silver,s*.232,.398,-.461,.014,.013,.154)
  for(let j=0;j<5;j++)box(body,edge,s*(.226-j*.006),.34,-.49-.022*j,.012,.052,.009)
  for(const x of [.06,.123,.18])bar(body,x===.18?silver:black,[x*s,.206,-.032],[x*s,.206,.337],.006)
  bar(body,silver,[s*.114,.517,-.64],[s*.142,.659,-.716],.011)
  bar(body,silver,[s*.142,.659,-.716],[s*.142,.659,-.51],.011)
 }
 bar(body,silver,[-.142,.659,-.716],[.142,.659,-.716],.011)
 box(body,0xe33414,0,.459,-.761,.121,.067,.034)
 box(body,black,0,.366,-.747,.14,.076,.021)
 for(const z of [-.484,-.188]){
  box(body,black,0,.598,z,.228,.076,.26,.037)
  box(body,white,0,.621,z,.231,.032,.274,.016)
  box(body,tan,0,.645,z,.23,.069,.274,.039)
 }
 // Pressed leg shield swept up from the footboard, rolled chrome edging.
 const rib=(u,v)=>[u*(.202+.036*sin(PI*v)),.178+.644*v,.284+.142*sin(PI*.79*v)+.027*v-.056*u*u]
 const pts=[]
 for(let i=0;i<12;i++)for(let j=0;j<14;j++){
  const a=(du,dv)=>rib((j+du)/7-1,(i+dv)/12)
  pts.push(...a(0,0),...a(1,0),...a(1,1),...a(0,0),...a(1,1),...a(0,1))
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals()
 mesh(body,geo,blue,0,0,0)
 for(const s of [-1,1])for(let j=0;j<12;j++)bar(body,silver,rib(s,j/12),rib(s,(j+1)/12),.009,6)
 for(let j=-7;j<7;j++)bar(body,silver,rib(j/7,1),rib((j+1)/7,1),.009,6)
 bar(body,blue,[0,.312,.501],[0,.912,.354],.065)
 oval(body,blue,0,.622,.46,.065,.205,.071)
 for(let i=0;i<4;i++)box(body,edge,0,.623-i*.021,.529,.078,.009,.012)
 box(body,0x214588,0,.754,.519,.042,.048,.012)
 oval(fork,blue,0,.394,0,.098,.084,.227)
 bar(fork,silver,[.069,.196,0],[.069,.446,-.041],.024)
 bar(fork,blue,[0,.411,-.03],[0,.96,-.168],.042)
 oval(fork,blue,0,.939,-.158,.185,.056,.072)
 bar(fork,silver,[0,.964,-.148],[0,.964,-.044],.083,32)
 oval(fork,0xffe9a4,0,.964,-.044,.074,.074,.022)
 for(const s of [-1,1]){
  bar(fork,blue,[0,.946,-.162],[s*.171,.957,-.308],.028)
  bar(fork,black,[s*.156,.957,-.308],[s*.269,.957,-.308],.022)
  bar(fork,silver,[s*.14,.955,-.15],[s*.228,1.129,-.143],.007,8)
  oval(fork,silver,s*.22,1.146,-.143,.052,.052,.022)
  oval(fork,edge,s*.22,1.146,-.157,.047,.047,.012)
  oval(fork,0xff8c13,s*.132,.94,-.108,.034,.022,.025)
 }
 const mats=[.2,.65,.02].map((metalness,i)=>new T.MeshStandardMaterial({vertexColors:true,metalness,roughness:[.27,.23,.66][i],side:T.DoubleSide}))
 for(const [p,lists] of pieces)lists.forEach((l,i)=>{if(l.length)p.add(new T.Mesh(mergeGeometries(l),mats[i]))})
 return frame
}

