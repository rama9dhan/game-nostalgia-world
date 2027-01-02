import * as T from 'three'
import {mesh} from './village.js'
import {box,pole,sign,group,cyl,ball,paint} from './art.js'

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
      // Retain the moulded plinth, perimeter wall and courtyard, including
      // the flag. Replace the broken upper storeys as complete orthogonal bays.
      const X=x*.745-14,Z=z*.545+8.78
      if(ymax>3.105||ymax>.53&&((Z<8.32&&X< -9.36)||(X< -14.061&&Z<11.53)))continue
      if(z>5.54&&x>1.79&&x<4.94&&ymin>1.68)continue
   }
  if(id===6&&z>1.798&&ymax<2.32)continue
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

export function schoolRoof(scene,props){
 const plank=0x763720
 function wing(cx,cz,w,d,turn,ridge){
  const node=group(scene,cx,0,cz),frame=group(props,cx,0,cz)
  frame.rotation.y=node.rotation.y=turn
  const eave=2.764,slope=Math.atan2(ridge-eave,d),len=Math.hypot(ridge-eave,d)
  const gable=new T.Shape()
   gable.moveTo(-d,2.43);gable.lineTo(d,2.43);gable.lineTo(d,eave);gable.lineTo(0,ridge);gable.lineTo(-d,eave);gable.closePath()
  for(const side of [-1,1]){
   const geo=new T.PlaneGeometry(w,len,Math.ceil(w/.214)*6,10)
   const p=geo.attributes.position,uv=geo.attributes.uv
   for(let i=0;i<p.count;i++){
    p.setZ(i,.039*Math.abs(Math.sin(i%(geo.parameters.widthSegments+1)*Math.PI/6)))
    uv.setXY(i,uv.getX(i)*w*.78,uv.getY(i)*len*.81)
   }
   geo.computeVertexNormals()
   const face=mesh(node,geo,clay(),0,(ridge+eave)*.5,side*d*.5)
   face.rotation.x=-Math.PI/2+side*slope
   face.receiveShadow=face.castShadow=true;face.userData.snow=3
   box(frame,plank,0,(ridge+eave)*.5-.061,side*d*.5,w,.094,len).rotation.x=side*slope
   box(frame,plank,0,eave-.07,side*d,w+.14,.167,.135,.028)
   box(frame,0xc06c39,0,eave-.07,side*(d+.074),w+.083,.033,.021)
   const wall=mesh(node,new T.ShapeGeometry(gable),new T.MeshStandardMaterial({color:0xffdfad,side:T.DoubleSide}),side*(w/2-.16),0,0)
   wall.rotation.y=Math.PI/2
   for(const dir of [-1,1])pole(frame,plank,[w*.5*side,eave,d*dir],[w*.5*side,ridge,0],.123)
   for(let i=-2;i<=2;i++)box(frame,plank,side*(w/2-.149),eave+.21,i*.126,.041,.282,.064)
  }
  pole(frame,0xaa4428,[-w/2-.056,ridge+.027,0],[w/2+.056,ridge+.027,0],.153,1,16)
 }
 wing(-14.39,6.858,9.86,1.417,0,4.39)
 wing(-16.815,9.282,4.97,2.814,Math.PI/2,4.314)
 const cream=0xffdfac,red=0xa23a26,teak=0x573121,green=0x21614c
 function block(x,z,w,d){
   box(props,red,x,.66,z,w,.89,d)
   box(props,cream,x,1.86,z,w,1.534,d)
   box(props,0xffe0a9,x,1.115,z,w+.045,.075,d+.045)
   box(props,teak,x,2.534,z,w+.036,.156,d+.036)
 }
 block(-14.39,6.705,9.49,1.524)
 block(-17.496,9.30,3.506,4.974)
 // Stepped end caps and pilasters tie the gable to the red plinth.
 for(const [x,z,a,width] of [[-9.626,6.703,Math.PI/2,1.562],[-17.496,11.804,0,3.51]]){
   const end=group(props,x,0,z);end.rotation.y=a
   for(const side of [-1,1]){
     const edge=side*(width*.5-.063)
     box(end,0xd59e6f,edge,1.493,.018,.113,2.078,.092)
     box(end,red,edge,.76,.036,.155,.681,.147,.01)
     box(end,cream,edge,1.111,.038,.166,.075,.155)
     box(end,teak,edge,2.454,.04,.164,.146,.158)
   }
   box(end,0xa55037,0,2.37,.026,width,.044,.047)
   for(let j=-2;j<=2;j++)box(end,0x63382b,j*.164,2.133,.034,.115,.196,.044,.012)
   box(end,cream,0,1.988,.046,.937,.057,.107)
 }
 function bay(x,z,a,door){
   const f=group(props,x,0,z)
   f.rotation.y=a
   const w=door?.804:1.092,h=door?1.924:1.036,b=door?.446:1.28
   box(f,teak,0,b+h/2,.021,w+.145,h+.054,.11,.012)
   box(f,green,0,b+h/2,.082,w,h,.079,.015)
   for(const s of [-1,1]){
     box(f,green,s*(w/2+.025),b+h/2,.087,.073,h,.12,.008)
     box(f,0x253f40,s*w*.232,1.857,.128,w*.387,.708,.032)
     box(f,0x406d60,s*w*.232,1.872,.151,.023,.736,.017)
     if(door)box(f,0x307958,s*.184,.968,.128,.317,.776,.03,.014)
   }
   for(const y of [1.664,1.93,2.194])box(f,green,0,y,.156,w,.035,.026)
   box(f,cream,0,2.401,.069,w+.195,.081,.22,.01)
   box(f,door?0xb79575:cream,0,b,.099,w+.164,.077,.215,.013)
   if(door)ball(f,0xeeb659,.287,1.319,.193,.04,.04,.04,8)
 }
 for(const x of [-14.79,-13.19,-11.71,-10.279])bay(x,7.49,0,x===-10.279)
 for(const z of [8.172,9.51,10.99])bay(-15.72,z,Math.PI/2,z===9.51)
 for(const x of [-18.16,-16.64,-15.09,-13.54,-11.99,-10.44])bay(x,5.926,Math.PI,false)
 for(const z of [7.9,9.36,10.83])bay(-19.269,z,-Math.PI/2,false)
 for(const x of [-15.36,-12.71,-9.86]){
   box(props,0x78251c,x,1.562,8.06,.136,2.34,.14,.015)
   box(props,cream,x,.57,8.06,.215,.326,.218)
 }
 box(props,0xcfac89,-12.64,.422,7.933,6.21,.092,.962)
 box(props,0xc39e76,-15.33,.422,9.972,.974,.092,3.37)
 box(props,plank,-17.496,2.605,11.795,3.596,.199,.09)
  // The perimeter on the east side of the school has two vacant bays.
  // Match the dark green rail, cream plinth and existing end posts.
  for(const [lo,hi] of [[8.52,9.61],[10.77,11.96]]){
    const mid=(lo+hi)*.5,x=-8.586
    box(props,0xc39e76,x,.213,mid,.116,.436,hi-lo,.015)
    for(const y of [.462,1.056])box(props,0x25493b,x,y,mid,.042,.038,hi-lo)
    for(let j=1;j<10;j++){
      const z=lo+(hi-lo)*j/10
      box(props,0x25493b,x,.78,z,.036,.738,.035,.006)
    }
  }
  // Hinged gates close the entrance below the school sign.
  for(const side of [-1,1]){
    const x=-11.36+side*.394
    for(const y of [.213,.943,1.146])box(props,green,x,y,11.964,.789,.049,.054,.005)
    for(let j=-3;j<=3;j++)box(props,0x25493b,x+.112*j,.689,11.964,.035,1.09,.034,.005)
    box(props,green,x-side*.364,.68,11.964,.054,1.09,.065,.006)
    box(props,0xdba450,x-side*.303,.78,12.013,.027,.171,.033,.01)
  }
}
export function toyShop(scene,props,street){
 const shelf=group(props,14,0,11.476)
 const colors=[0x008caf,0xf2472a,0xffce27,0x38a66b,0x3261ac,0xdb5386]
 // One atlas for both cabinets. Each row has its own box size and packaging.
 const map=paint(2048,1024,(c,w,h)=>{
  c.fillStyle='#331612';c.fillRect(0,0,w,h)
  const ink='#132038',paper='#fff6d4',ruby='#ec402c',sun='#ffbc29',aqua='#2dc8bd'
  const inks=['#046e98','#b3323b','#187866','#d4861a','#1d317a','#c34220','#793482']
  const panel=(x,y,w,h,color,r=0)=>{
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const oval=(x,y,w,h,color)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  const title=(text,y,size,color)=>{
   c.font='italic 1000 '+size+'px "Arial Black",sans-serif'
   c.fillStyle=color;c.textAlign='center';c.fillText(text,0,y,211)
  }
  for(let side=0;side<2;side++)for(let row=0;row<4;row++){
   const kind=[[1,0,2,5],[3,4,0,2]][side][row],count=[3,5,4,3,4,5][kind],bw=1024/count
   for(let i=0;i<count;i++){
    const n=side*5+row*3+i,base=inks[n%7],accent=[sun,ruby,paper,aqua][n%4]
    c.save();c.translate(side*1024+bw*(i+.5),row*256+124);c.scale((bw-8)/248,.94)
    panel(-124,-120,248,240,base,8)
    c.save();c.beginPath();c.rect(-123,-119,246,238);c.clip()
    for(let p=0;p<10;p++){
     c.rotate(.6283);c.fillStyle='#fff7872c';c.beginPath();c.moveTo(0,0);c.lineTo(210,0);c.lineTo(214,47);c.fill()
    }
    c.restore()
    panel(-121,-118,242,43,'#14133480',6)
    const label=[['JET RACER','TURBO 4WD','SATRIA GT'],['ROBO','GARUDA','MEKA'],['GASING','PUSARAN'],['GIMBOT','JAGOAN'],['BERUANG','SI MANIS'],['KELERENG','PELANGI']][kind]
    title(label[i%label.length],-84,33,paper)
    c.save();c.translate(0,10);c.rotate(i%2?.095:-.14)
    if(kind===0){
     panel(-98,-16,195,47,ink,13);panel(-104,-23,204,38,accent,10)
     panel(-66,-56,93,40,accent,11);panel(-58,-50,74,24,ink,6)
     panel(-102,-54,11,42,ink);panel(-110,-58,43,11,paper)
     panel(49,-15,46,7,paper);title('0'+(i+1),9,28,ink)
     for(const k of [-65,61]){oval(k,22,29,33,ink);oval(k,22,18,20,paper);oval(k,22,9,11,ruby)}
    }else if(kind===1){
     for(const k of [-1,1]){
      panel(k*69-19,-24,38,68,accent,8);panel(k*26-17,27,34,40,paper,7)
      panel(k*26-22,54,44,16,ink,4);panel(k*49-6,-66,12,27,accent)
     }
     panel(-49,-59,98,53,paper,9);panel(-38,-47,76,21,ink,5)
     for(const k of [-1,1])oval(k*20,-37,10,7,sun)
     panel(-48,-5,96,45,ink,7);oval(0,16,22,18,ruby);oval(0,16,12,11,sun)
    }else if(kind===2){
     oval(0,64,66,9,'#26152980');panel(-7,31,14,32,paper)
     oval(0,8,66,41,accent);oval(0,0,92,22,ink);oval(0,-10,94,25,accent)
     oval(0,-18,74,18,paper);oval(0,-23,38,13,ruby);panel(-9,-61,18,39,sun,9)
    }else if(kind===3){
     panel(-102,-56,204,113,ink,22);panel(-103,-64,206,114,accent,23)
     panel(-53,-54,106,90,ink,6);panel(-44,-44,88,70,'#a1bd8a')
     for(let k=0;k<13;k++)panel(-39+k%6*13,12-Math.floor(k/6)*13,11,11,ink)
     panel(-93,-12,33,13,ink);panel(-83,-22,13,33,ink)
     oval(72,7,10,11,ruby);oval(91,-13,10,11,ink)
    }else if(kind===4){
     for(const k of [-1,1]){
      oval(k*54,-42,29,26,accent);oval(k*55,-43,16,15,paper)
      oval(k*37,50,30,18,accent)
     }
     oval(0,24,47,38,accent);oval(0,-14,73,48,accent);oval(0,0,36,22,paper)
     for(const k of [-1,1])oval(k*29,-21,8,10,ink)
     oval(0,-5,11,7,ink);panel(-32,30,64,14,ruby,7)
    }else for(let j=0;j<6;j++){
     const x=j%3*63-63,y=Math.floor(j/3)*63-28
     oval(x,y,31,31,[aqua,sun,paper,ruby][(j+i)%4]);oval(x-9,y-11,9,8,'#ffffffcc')
    }
    c.restore()
    panel(-122,88,244,29,ink,4);title(['KOLEKSI • 02','SERI JUARA','EDISI ISTIMEWA'][n%3],110,19,sun)
    const gloss=c.createLinearGradient(-126,0,126,0)
    for(const [u,v] of [[0,'#18080788'],[.04,'#fffad963'],[.16,'#fff9b400'],[.85,'#00000000'],[1,'#2006127a']])gloss.addColorStop(u,v)
    panel(-124,-120,248,240,gloss)
    const shade=c.createLinearGradient(0,-120,0,-49)
    shade.addColorStop(0,'#250b0baf');shade.addColorStop(1,'#280c0800')
    panel(-124,-120,248,72,shade)
    c.restore()
   }
  }
 })
 map.anisotropy=16
 const mat=new T.MeshStandardMaterial({map,roughness:.46})
 for(const s of [-1,1]){
  const mid=1.41*s
  box(shelf,0x532d20,mid,1.23,-.048,1.66,2.04,.099)
  for(const u of [-1,1])box(shelf,0xaa663a,mid+u*.865,1.22,.095,.091,2.12,.33,.014)
  for(let j=0;j<5;j++)box(shelf,0xae6636,mid,.249+j*.49,.112,1.73,.058,.362,.014)
  const geo=new T.PlaneGeometry(1.655,1.959)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+(s>0?1:0))*.5)
  mesh(scene,geo,mat,14+mid,1.229,11.614)
  for(const row of [1,2,3]){
   const y=.252+row*.49
   for(const a of [-1,1]){
    const x=mid+a*.483
    box(shelf,0xffe4a2,x,y,.297,.198,.062,.014)
    box(shelf,0xb63815,x-.059,y,.308,.043,.041,.006)
    for(let j=0;j<4;j++)box(shelf,0x492218,x+.008+j*.018,y,.307,.012,.026,.006)
   }
  }
  street.block(14+mid,11.69,1.8,.36)
  for(let j=0;j<6;j++){
   const x=mid+(j-2.5)*.255
   if(s>0){
    cyl(shelf,colors[j],x,.379,.272,.165,.181,.64,12)
    ball(shelf,colors[5-j],x,.504,.272,.191,.153,.191)
    for(const u of [-1,1])ball(shelf,0x2c2027,x+.036*u,.519,.356,.027)
   }else{
    cyl(shelf,colors[j],x,.381,.256,.049,.159,4.32,18)
    cyl(shelf,0xffde63,x,.489,.256,.211,.054,1,18)
    cyl(shelf,0xdeb084,x,.56,.256,.067,.113)
   }
  }
  for(let i=0;i<3;i++){
   const x=s*(1.88+.214*i),h=1.88-.114*i
   pole(shelf,0xf7ddae,[x,2.415,.416],[x,h,.416],.009)
   if(s<0){
    box(shelf,colors[3+i],x,h,.426,.225,.268,.051).rotation.z=.79
    for(let j=0;j<4;j++)box(shelf,colors[j],x+.026*Math.sin(j),h-.215-j*.074,.425,.067,.064,.042,.015)
   }else{
    ball(shelf,colors[i],x,h,.416,.261,.261,.261,18)
    cyl(shelf,0xfff1bc,x,h,.416,.265,.043,1,20).rotation.z=.33
   }
  }
 }
 box(shelf,0x074341,0,1.197,.042,1.14,2.194,.183,.04)
 for(const s of [-1,1])box(shelf,0xffaf47,.536*s,1.195,.158,.073,2.194,.098)
 for(let j=0;j<6;j++)box(shelf,0x195252,0,.324+j*.21,.137,.934,.166,.032,.014)
 sign(scene,'BUKA',14,1.765,11.675,.795,.332,0xc54128)
 ball(shelf,0xffbc4a,.36,1.023,.174,.095)
 street.block(14,11.53,1.141,.169)
}
