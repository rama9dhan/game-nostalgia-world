import {beach,shoreFence} from './island.js'
import * as T from 'three'
import {group,box,pole,cyl,bake,ball,shadow} from './art.js'
import {mesh,slab} from './village.js'

export const gates=[4.75,17.75,30.15]
export const rails=[[-7.2,2.98],[6.52,15.91],[19.59,28.47],[31.83,33.48]]
export const seats=[[-24,6.98],[-24.55,11.45],[-24.12,25.6]]
export const tideLine=z=>-26.61+.39*Math.sin(.48*z)+.17*Math.cos(z*1.38)
export function terrainY(x,z){
 const pier=Math.abs(z-17.75)<1.49&&x< -25.27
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
 // Symmetric jointed seabird silhouettes, with bending outer flight feathers.
 const birds=Array.from({length:9},(_,i)=>{
  const body=group(actors)
  ball(body,0xfdf9ef,0,0,0,.135,.128,.398)
  ball(body,0xffffff,0,.041,.17,.11,.097,.135)
  pole(body,0xe68032,[0,.04,.2],[0,.035,.31],.055,.08)
  const wings=[-1,1].map(side=>{
   const wing=group(body)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([0,0,.063,.25*side,.088,.078,.57*side,-.02,-.132,.28*side,.043,-.102,0,-.014,-.112],3))
   geo.setIndex([0,1,3,1,2,3,3,4,0]);geo.computeVertexNormals()
   mesh(wing,geo,new T.MeshStandardMaterial({color:0xe7edf1,side:2}),0,0,0)
   return wing
  })
  return {body,wings}
 })
 bake(timber)
 return t=>birds.forEach(({body,wings},i)=>{
  const a=t*(.17+i*.008)+i*3.6,r=5+i%4*1.35
  body.position.set(-32-i*1.87+r*Math.sin(a),4+.64*(i%5)+.46*Math.sin(2*a),4+i*3.1+r*Math.cos(a))
  body.rotation.set(.1*Math.cos(a),a+Math.PI/2,.2)
  wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.11+.45*Math.sin(t*7+i)*Math.pow(.5+.5*Math.cos(t*1.1+i),3)))
 })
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
