// Signed distance in metres from the tide mark, shared by terrain, feet,
// hull shading, the foam fringe, and directional surf.
// Corner smoothing plus four asymmetric shelves. Keep the jetty landing clear.
function bay(d,w){const u=Math.max(0,1-d*d/(w*w));return u*u}
function west(x,z){return x+26.61-.39*Math.sin(.48*z)-.17*Math.cos(1.38*z)+2.7*bay(z-27,5.5)+1.85*bay(z+4,5.9)-.74*bay(z-10,3.6)}
function east(x,z){return 43.88-x+.74*Math.sin(.44*z)+.23*Math.sin(z*1.48)+3.25*bay(z-6,7.7)-1.1*bay(z-15,5)+1.62*bay(z-29,4.4)}
function north(x,z){return z+13.55+.61*Math.cos(.34*x)+.33*Math.sin(x*.91)+3.5*bay(x+10,9)+1.62*bay(x-16,6.8)-1.27*bay(x-6,6)}
function south(x,z){return 39.95-z+.76*Math.sin(x*.36)+.4*Math.cos(x)+2.75*bay(x+12,6.3)-.88*bay(x-4,4.8)+3.82*bay(x-24,8.8)}
export function shores(x,z){return [west(x,z),east(x,z),north(x,z),south(x,z)]}
export function beach(x,z){
 const a=Math.min(west(x,z),east(x,z)),b=Math.min(north(x,z),south(x,z))
 const r=13.7-3*ramp((x-14)/15)*ramp((z-15)/8)
 return Math.min(a,b)-Math.max(0,r-Math.abs(a-b))**2/(4*r)
}
function ramp(k){return k<=0?0:k>=1?1:k*k*(3-2*k)}
export function relief27(x,z){
 const west=ramp((x+24.8)/4.4),east=ramp((20.7-x)/4)
 const hill=ramp((z-2.96)/4.3)*ramp((21.2-z)/4.6)
 return west*east*(hill*.43+.11*bay(x+1,5.6)*bay(z-11,5.3))
       +.195*bay(x-10,16)*bay(z+8.5,3.5)+.17*bay(x+1,17)*bay(z-22.9,2.45)
}
export const islandGLSL=`
float cape27(float d,float w){float q=max(0.,1.-d*d/(w*w));return q*q;}
float beach(vec2 p){
 float a=min(p.x+26.61-.39*sin(.48*p.y)-.17*cos(1.38*p.y)+2.7*cape27(p.y-27.,5.5)+1.85*cape27(p.y+4.,5.9)-.74*cape27(p.y-10.,3.6),
 43.88-p.x+.74*sin(.44*p.y)+.23*sin(p.y*1.48)+3.25*cape27(p.y-6.,7.7)-1.1*cape27(p.y-15.,5.)+1.62*cape27(p.y-29.,4.4));
 float b=min(p.y+13.55+.61*cos(.34*p.x)+.33*sin(p.x*.91)+3.5*cape27(p.x+10.,9.)+1.62*cape27(p.x-16.,6.8)-1.27*cape27(p.x-6.,6.),
 39.95-p.y+.76*sin(p.x*.36)+.4*cos(p.x)+2.75*cape27(p.x+12.,6.3)-.88*cape27(p.x-4.,4.8)+3.82*cape27(p.x-24.,8.8));
 float r=13.7-3.*smoothstep(14.,29.,p.x)*smoothstep(15.,23.,p.y);
 float f=max(0.,r-abs(a-b));
 return min(a,b)-f*f/(4.*r);
}
// Shared run-up on water and sand, positive towards the open sea.
float wash25(vec2 q,float d,float t){
 float a=1.36*t+.54*sin(.59*q.y+.31*q.x)+.36*cos(.67*q.x-.22*q.y-.37*t);
 return d+.28+.51*sin(a)+.14*cos(a*2.03+.8)+.092*sin(4.2*q.x-3.6*q.y+.74*t)+.045*cos(9.72*q.y+7.32*q.x-1.5*t);
}`
export const islandRails=[]
for(const [axis,fixed,a,b,gaps] of [
 ['z',-7.2,-21.06,37.38,[-16,-7,7,20,31]],
 ['z',33.48,-21.06,37.38,[-16,-7,6.6,12,23,31.5,35]],
 ['x',37.38,-7.2,33.48,[-3.5,4.75,17.75,30.55]]
]){
 let start=a
 for(const end of [...gaps.map(x=>x-1.48),b]){
  islandRails.push(axis==='x'?[fixed,start,fixed,end]:[start,fixed,end,fixed])
  start=end+2.96
 }
}
export function shoreFence(x,z){
 return islandRails.some(([x1,z1,x2,z2])=>x>x1-.31&&x<x2+.31&&z>z1-.31&&z<z2+.31)
}
// A single footprint drives the visible platform, entrance, map, collision and fire.
export const balloonSite=Object.freeze({x:22.34,z:22.71,w:5.84,d:5.84})

