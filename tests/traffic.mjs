import assert from 'node:assert/strict'
import {traffic} from '../src/traffic.js'
const racers=Array.from({length:4},(_,i)=>({d:(i-1.5)*3.32,s:i*2.7,v:0,dx:0,angle:0}))
const step=traffic(racers,8.25)
let impacts=0,min=1
for(let j=0;j<36000;j++){
 for(const [i,r] of racers.entries()){
  const a=Math.cos(j*.009+i*1.8)
  r.angle=a*(i?.024:.52)
  r.v=28+15*Math.sin(j*.005+i)-.72*(r.s-racers[0].s)
  r.dx=16*a+4*Math.sin(j*.0006)
 }
 if(step(.01))impacts++
 const at=({s,d,angle})=>{
  const slope=.693*Math.cos(.021*s)+.532*Math.cos(.038*s)
  const theta=Math.atan2(slope,-1)
  const yaw=theta+angle
  return [33*Math.sin(.021*s)+14*Math.sin(.038*s)-d*Math.cos(theta),-s+d*Math.sin(theta),Math.cos(yaw),Math.sin(yaw)]
 }
 const projected=([,,c,s],u,v)=>1.37*Math.abs(c*u-s*v)+2.91*Math.abs(s*u+c*v)
 for(let i=0;i<racers.length;i++){
  assert(Math.abs(racers[i].d)<=racers[i].limit+.0001)
  const a=at(racers[i])
  for(let n=i+1;n<racers.length;n++){
   const b=at(racers[n])
   const gap=(u,v)=>Math.abs((a[0]-b[0])*u+(a[1]-b[1])*v)-projected(a,u,v)-projected(b,u,v)
   min=Math.min(min,Math.max(gap(a[2],-a[3]),gap(a[3],a[2]),gap(b[2],-b[3]),gap(b[3],b[2])))
  }
 }
}
console.log({impacts,min})
assert(impacts>100&&min>0)

