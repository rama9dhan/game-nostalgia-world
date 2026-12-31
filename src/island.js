// Signed distance in metres from the tide mark, shared by terrain, feet,
// hull shading, the foam fringe, and directional surf.
export function shores(x,z){
 return [x+26.61-.39*Math.sin(.48*z)-.17*Math.cos(1.38*z),
  43.88-x+.74*Math.sin(.44*z)+.23*Math.sin(z*1.48),
  z+13.55+.61*Math.cos(.34*x)+.33*Math.sin(x*.91),
  39.95-z+.76*Math.sin(x*.36)+.4*Math.cos(x)]
}
export function beach(x,z){
 const a=Math.min(x+26.61-.39*Math.sin(.48*z)-.17*Math.cos(1.38*z),43.88-x+.74*Math.sin(.44*z)+.23*Math.sin(z*1.48))
 const b=Math.min(z+13.55+.61*Math.cos(.34*x)+.33*Math.sin(x*.91),39.95-z+.76*Math.sin(x*.36)+.4*Math.cos(x))
 return Math.min(a,b)-Math.max(0,8-Math.abs(a-b))**2/32
}
export const islandGLSL=`
float beach(vec2 p){
 float a=min(p.x+26.61-.39*sin(.48*p.y)-.17*cos(1.38*p.y),
  43.88-p.x+.74*sin(.44*p.y)+.23*sin(p.y*1.48));
 float b=min(p.y+13.55+.61*cos(.34*p.x)+.33*sin(p.x*.91),
  39.95-p.y+.76*sin(p.x*.36)+.4*cos(p.x));
 float f=max(0.,8.-abs(a-b));
 return min(a,b)-f*f/32.;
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

