import {beach,shoreFence} from './island.js'
import * as T from 'three'
import {group,box,pole,cyl,bake,ball,shadow} from './art.js'
import {mesh,slab} from './village.js'

export const gates=[4.75,17.75,30.15]
export const rails=[[-7.2,2.98],[6.52,15.91],[19.59,28.47],[31.83,33.48]]
export const seats=[[-24,6.98],[-24.55,11.45],[-24.12,25.6]]
export const tideLine=z=>-26.61+.39*Math.sin(.48*z)+.17*Math.cos(z*1.38)
export function terrainY(x,z){
 const pier=Math.abs(z-17.75)<1.49&&x< -25.27&&x> -34
 if(pier)return .163*T.MathUtils.smoothstep(-x,25.27,25.77)
 const v=beach(x,z)
 return -.18*(1-T.MathUtils.smoothstep(v,-.48,.85))
}
export function coastalEdge(x,z){
 if(shoreFence(x,z))return false
 if(z>=-7.46&&z<33.71&&Math.abs(x+21.06)<.38&&!gates.some((g,i)=>Math.abs(z-g)<[1.42,1.49,1.33][i]))return false
 return beach(x,z)>=-.03 || (x>=-33.61&&x< -25.27&&Math.abs(z-17.75)<1.12)
}
export function coastline(scene,actors,street){
 const timber=group(scene)
 for(const [start,end] of rails){
  const count=Math.ceil((end-start)/.22)
  for(const y of [.26,.65])pole(timber,0x805331,[-21.06,y,start],[-21.06,y,end],.081)
  for(let i=0;i<=count;i++){
   const z=start+(end-start)*i/count,h=.88+.045*Math.sin(i*3.71)
   box(timber,[0xb27c4d,0xc78f56,0xd29a62,0xcf9257][i%4],-21.06,h/2,z,.105,h,.159,.045)
   if(i===0||i===count||i%9===0){
    cyl(timber,0x875333,-21.06,.54,z,.173,1.09,.92,9)
    cyl(timber,0xe5c089,-21.06,1.123,z,.193,.097,1,9)
   }
  }
 }
 for(const [i,[x,z]] of seats.entries()){
  const base=group(timber,x,0,z)
  for(const h of [-1,1]){
   pole(base,0x73462e,[-.54,.09,.39*h],[.52,.54,.39*h],.072)
   pole(base,0x9b5a35,[-.54,.54,.39*h],[.52,.09,.39*h],.074)
   pole(base,0x6e4226,[.27,.4,.39*h],[.58,1.15,.39*h],.072)
  }
  for(let j=0;j<8;j++){
   box(base,0xde9d60,j*.103-.49,.436,0,.096,.067,.91,.022)
   box(base,j%2?0xbd7441:0xd18b53,.31+j*.038,.517+j*.087,0,.08,.079,.92,.021).rotation.z=-.42
  }
  box(base,i===1?0xd65b45:0x198682,-.079,.49,0,.66,.057,.694,.041)
  street.fuel?.('bangku',x,z,1.06,.81,1)
  street.block(x,z,1.06,.81)
  shadow(base,0,0,1.82,1.43,.025)
  if(i===0){
   street.fuel?.('gazebo',x,z,2.58,2.77,3.3)
   for(const side of [-1,1])for(const s of [-1,1]){
    const a=x+side*1.22,b=z+s*1.38
    cyl(timber,0x865433,a,1.18,b,.149,2.36,1,9)
    street.block(a,b,.15,.15)
    for(const h of [.18,2.18])cyl(timber,0xd69e5e,a,h,b,.213,.117)
    pole(timber,0x94502b,[a,2.32,b],[x,3.34,z],.116)
   }
   for(let j=0;j<11;j++){
    const side=4.56-j*.384
    const roof=cyl(timber,j%3===0?0xc58a41:0xd5994e,x,2.28+j*.09,z,side,.214,(side-.38)/side,4)
    roof.rotation.y=Math.PI/4;roof.scale.x*=1.12
   }
   ball(timber,0x6b3921,x,3.36,z,.18,.31,.18)
  }else{
   cyl(timber,0xaa7447,x+.45,1.08,z-.81,.059,2.24)
   street.fuel?.('payung',x+.45,z-.81,1.89,1.89,2.49)
   const parasol=new T.ConeGeometry(1.39,.61,12,3,true)
   parasol.clearGroups()
   for(let k=0;k<parasol.index.count;k+=3)parasol.addGroup(k,3,(parasol.index.getX(k+1)%13)%2)
   const parasols=new T.Mesh(parasol,[0xffe9bb,i===1?0xd54935:0x149992].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide})))
   parasols.position.set(x+.45,2.31,z-.81);parasols.castShadow=true;scene.add(parasols)
  }
 }
 bake(timber)
 return seagulls(actors)
}

// Bank into the turn, glide on extended primaries and flare before touchdown.
// Each bird follows its own time line. Only birds near the camera need posing.
function seagulls(actors){
 const points=[[-21.06,1.172,2.98],[-21.06,1.172,15.91],[-26.405,.776,19.14],[-21.06,1.172,28.47],[-29.255,.776,16.36],[-21.06,1.172,6.52],[-30.68,.776,19.14],[-21.06,1.172,31.83],[-21.06,1.172,-7.2]]
 const smooth=T.MathUtils.smoothstep
 const birds=points.map(([x,y,z],i)=>{
  const body=group(actors)
  ball(body,0xfffdf7,0,0,0,.164,.162,.358,10)
  ball(body,0xffffff,0,.083,.159,.139,.132,.143,10)
  pole(body,0xffae32,[0,.081,.20],[0,.065,.315],.053,.24)
  for(let j=-2;j<=2;j++)ball(body,j%2?0xe3e9ef:0xffffff,.022*j,.017,-.207,.053,.021,.212).rotation.y=-j*.109
  for(const s of [-1,1]){
   ball(body,0x301e16,.051*s,.099,.202,.022,.022,.022)
   pole(body,0xe5953c,[s*.034,-.04,0],[s*.037,-.137,-.01],.013)
   ball(body,0xfba14c,s*.037,-.135,.012,.045,.013,.056)
  }
  bake(body)
  const wings=[-1,1].map(s=>{
   const arm=group(body,s*.046,.037,.024)
   ball(arm,0xd4dfe9,s*.129,0,0,.323,.049,.179,8)
   for(let k=0;k<5;k++)ball(arm,0xf2f5f7,s*(.044+k*.051),-.009,-.076,.07,.016,.142)
   bake(arm)
   const tip=group(arm,s*.266,.005,.014)
   for(let k=0;k<7;k++){
    const quill=ball(tip,k<2?0x384252:k<4?0x8594ab:0xe6edf2,s*(.168-.019*k),0,-.017-k*.025,.374-k*.033,.021,.069)
    quill.rotation.y=s*(.41+k*.109)
   }
   bake(tip)
   return {arm,tip,s}
  })
  return {body,wings,x,y,z,phase:(i*9.7)%29,last:0}
 })
 return (t,px,pz)=>{
  let perched=0
  birds.forEach((b,i)=>{
   const {body,wings,x,y,z}=b
   const dt=Math.min(.1,Math.max(0,t-b.last));b.last=t
   let u=b.phase=(b.phase+dt)%30
   if(u<7&&Math.hypot(px-x,pz-z)<1.5)u=b.phase=7
   const f=Math.max(0,(u-7)/23),lift=smooth(f,0,.115)*(1-smooth(f,.865,1))
   const phase=2*Math.PI*f,r=5+i%4*1.12,alt=3.38+i%3
   const side=i%2?-1:1,flare=smooth(f,.86,.96)*(1-smooth(f,.97,1))
   body.position.set(x-r*(1-Math.cos(phase)),y+.142+lift*(alt+.57*Math.sin(2*phase)),z+side*r*.91*Math.sin(phase))
   body.visible=Math.abs(px-body.position.x)<33&&Math.abs(pz-body.position.z)<29
   if(!body.visible)return
   if(!f)perched++
   const spread=smooth(u,6.88,7.68)*(1-smooth(u,29.45,30))
   const wingBeat=Math.sin(10*t+i)*(.23+.3*(1-lift)+.13*Math.cos(t*1.6+i))
   body.rotation.set(.045*Math.cos(t*2+i)-.32*flare, (side<0?Math.PI:0)-side*phase+.28*(1-spread)*Math.sin(t*1.7+i),.375*side*lift,'YXZ')
   for(const {arm,tip,s} of wings){
    arm.rotation.set(.08,s*1.43*(1-spread),s*((.16+wingBeat)*spread-.26*(1-spread)),'YXZ')
    tip.rotation.set(0,s*.23,s*(.23*Math.sin(10*t+i-1.1)-.21)*spread)
    tip.scale.x=.18+.82*spread
   }
  })
  actors.userData.gulls=perched
 }
}
export function flag(scene,x,z,height=4.15){
 const mast=group(scene,x,0,z)
 for(let i=0;i<3;i++)cyl(mast,[0x766653,0xb79d7a,0xe6d1ae][i],0,.07+.128*i,0,.77-.156*i,.14,1,8)
 cyl(mast,0xf4e6cb,0,height/2,0,.059,height,.8,12)
 ball(mast,0xeab349,0,height,0,.112,.14,.112)
 bake(mast)
 const shape=new T.PlaneGeometry(1.58,1.03,38,17)
 shape.translate(.82,-.59,0)
 const fabric=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.83})
 const time={value:0},wind={value:0}
 fabric.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{wind,clock:time})
  s.vertexShader='varying vec2 fabricUV; uniform float clock,wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  fabricUV=uv;float x=uv.x,h=uv.y,p=clock*3.65-x*8.+h*.9;
  transformed.z+=x*(.09+.142*wind)*(sin(p)+.41*sin(1.8*p+3.*h)+.24*cos(p*3.-h*6.))+.12*x*x;
  transformed.y+=x*(.046*sin(1.32*p-h*3.)-.19*(1.-wind*.66)*x);
  transformed.x-=x*x*(.06+.043*cos(p*1.6));
  `)
  s.fragmentShader='varying vec2 fabricUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  diffuseColor.rgb=mix(vec3(1.,.983,.914),vec3(.91,.004,.012),smoothstep(.496,.504,fabricUV.y))*(.973+.027*sin(fabricUV.x*594.));
  `)

 }
 fabric.flatShading=true
 const cloth=mesh(scene,shape,fabric,x,height-.05,z)
 cloth.frustumCulled=false
 let last=0
 return (t,w)=>{const k=w==='storm'?1:w==='rain'?.67:.24;time.value+=(t-last)*(.69+1.36*k);last=t;wind.value=k}
}
