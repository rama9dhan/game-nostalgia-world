import * as T from 'three'
import {pineapple,idol,dome} from './lagoon-houses.js'
import {group,ball,pole,cyl,hoop,bake} from './art.js'
import {beach} from './island.js'

const {sin,cos,PI}=Math
export function seabed(x,z){
 const wave=-.094+T.MathUtils.smoothstep(-beach(x,z),0,6.65)*(-8.366+.212*sin(x*.7+z*.19)+.112*cos(z*1.45)+.05*sin(z*3+x*1.4))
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
 if(x< -33.65+gap&&x> -38.55-gap)for(const [s,r,h] of row){
  const dx=x+36.5,dz=z-4.5+s,a=-.07*s
  const front=dx*cos(a)-dz*sin(a),side=Math.abs(dz*cos(a)+dx*sin(a))
  if(y< -8+h+.53&&dx*dx+dz*dz<(r+gap)**2)return true
  if(front>0&&side<.87+gap&&front<2.43+gap&&y< -7.22)return true
  if(front>0&&side<.74+gap&&front<1.94+gap&&y< -6.09)return true
 }
 return false
}
// Distance from the three buildings and their projecting porches.
// Fish fade at the boundary instead of disappearing on the collision plane.
export function reefClearance(x,z,y){
 const dx=x+36.5
 if(Math.abs(dx)>4.6||z< -3||z>12)return 2
 let gap=2
 for(let i=0;i<row.length;i++){
   const place=row[i],s=place[0],dz=z-4.5+s,a=-.07*s
   const front=dx*cos(a)-dz*sin(a),side=Math.abs(dz*cos(a)+dx*sin(a))
   gap=Math.min(gap,
      Math.max(y+7.47-place[2],Math.sqrt(dx*dx+dz*dz)-place[1]),
      Math.max(-front,front-2.43,side-.87,y+7.22),
      Math.max(-front,front-1.94,side-.74,y+6.09))
 }
 return Math.max(0,gap)
}

export function inlet(scene,material,blooms=[]){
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
    const yaw=PI/2-.07*s,dx=border.position.x,dz=border.position.z+.136
    const c=cos(yaw),q=sin(yaw)
    const x=-36.5+dx*c+dz*q,z=4.5-s-dx*q+dz*c
    blooms.push([x,seabed(x,z)-.042,z,.758+.077*cos(s*2+side),yaw+.52*side,
      side===1?0xffedac:s===0?0xabfcff:0xffcaee,'homes'])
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
