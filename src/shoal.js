import * as T from 'three'
import {pineapple,idol,dome} from './lagoon-houses.js'
import {group,ball,pole,cyl,hoop,bake} from './art.js'
import {beach} from './island.js'

const {sin,cos,PI}=Math
export function seabed(x,z){
 const wave=-.09+T.MathUtils.smoothstep(-beach(x,z),0,4.55)*(-8.37+.212*sin(x*.7+z*.19)+.112*cos(z*1.45)+.05*sin(z*3+x*1.4))
 // Set the door thresholds on a shallow terrace, blending back into the ripples.
 if(x> -40&&x< -32&&z> -3&&z<12){
  const u=Math.max(absEdge(x+36.5,1.91),absEdge(z-4.5,4.68))
  return T.MathUtils.lerp(-8.414,wave,T.MathUtils.smoothstep(u,0,1.8))
 }
 return wave
}
const absEdge=(p,r)=>Math.abs(p)-r
const row=[[-3.4,1.69,4.78],[0,1.5,4.18],[3.41,1.637,2.55]]
export function rock(x,z,y,gap=0){
 if(x< -34.7+gap&&x> -38.3-gap)for(const [s,r,h] of row)
  if(y< -8+h+.53&&(x+36.5)**2+(z-4.5+s)**2<(r+gap)**2)return true
 return false
}

export function inlet(scene,material){
 const base=group(scene,-36.5,-8.66,4.5)
 base.rotation.y=PI/2
 for(const [s,r] of row){
   const g=group(base,s)
   g.rotation.y=-.07*s
   // Clumps of bell sponges, stones and anemones at the tide line.
   for(let side of [-1,1]){
    const border=group(g,side*(s===0?.871:1.084),.242,s===0?.878:1.067)
    for(let j=0;j<9;j++){
      const a=2.4*j+s,x=.43*sin(a),z=.231*cos(a),r=.214+.104*sin(13.813*j)
      ball(border,[0x756664,0xb48160,0x697185][j%3],x,.036,z,r*1.32,r*.79,r,8)
    }
    for(let j=0;j<4;j++){
     const x=.174*sin(j*2.4),z=.174*cos(j*2.4),h=.27+.125*sin(4*j+s)
     const flower=group(border,x,.035,z)
     flower.rotation.z=-x*2.18;flower.rotation.x=z*1.72
     const color=[0xf39172,0xfa638a,0xc46bc3,0xff9047][j]
     cyl(flower,color,0,h*.5,0,.121,h,1.33,11)
     hoop(flower,0xffc5b7,0,h,0,.071,.019)
     cyl(flower,0x551335,0,h+.003,0,.112,.013)
    }
    const nest=group(border,side*.189,.041,.32)
    ball(nest,0xbf3b83,0,.032,0,.342,.183,.324)
    for(let j=0;j<15;j++){
      const a=j*2.4,sz=.115+.085*sin(9*j)
      const bud=ball(nest,j%2?0xff7a9c:0xf673d9,sz*sin(a),.17,sz*cos(a),.052,.269+sz*.56,.053,7)
      bud.rotation.z=-sin(a)*.74;bud.rotation.x=cos(a)*.74
    }
   }
   const pathStart=s<0?1.91:s>0?1.786:1.438
   for(let i=0;i<6;i++){
    const dist=pathStart+i*.481
    let x=s+sin(g.rotation.y)*dist,z=cos(g.rotation.y)*dist,Y=seabed(-36.5+z,4.5-x)+8.66
    ball(base,i%2?0xf6ca85:0xffe3a7,x,.004+Y,z,.765-.057*i,.118,.405,15)
   }
   if(s<0)pineapple(g)
   else if(!s)idol(g)
   else dome(g)
   for(let j=0;j<5;j++){
    const x=s+(.63+.18*sin(j*8.6))*(j%2?1:-1)+sin(g.rotation.y)*(r+j*.34),z=r+.23+j*.34,y=.08+seabed(-36.5+z,4.5-x)+8.66
    const shell=group(base,x,y,z)
    if(j%2)for(let k=-3;k<4;k++)ball(shell,0xffcaac,k*.04,.012,-.092,.066,.107,.263,7).rotation.y=-k*.22
    else for(let k=0;k<5;k++)pole(shell,0xff6349,[0,0,0],[.24*sin(k*1.257),0,.24*cos(k*1.257)],.108,.09)
   }
 }
 const mesh=bake(base,false);mesh.material=material
 return base
}
