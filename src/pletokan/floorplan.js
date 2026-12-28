// Metres. The long axis runs south (+Z) to north (the blackboard).
// Render instances, steering, camera and hits share this floor plan.
import {Vector3} from 'three'
export const size=[15,12.6,21], deck=4.65, radius=.82
export const boxes=[], props=[], spawns=[], cover=[]
export function box(x,y,z,w,h,d){
 boxes.push([x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2])
}
function prop(kind,x,y,z,w,h,d,angle=0){
 props.push({kind,x,y,z,w,h,d,angle})
 box(x,y+h/2,z,w,h,d)
}
for(const s of [-1,1]){
 prop('deck',13*s,deck-.33,0,4,.33,42)
 prop('deck',0,deck-.33,s*18.8,22,.33,4.4)
 for(const z of [-16.6,-8.6,0,8.6,16.6]){
  prop('column',11.22*s,0,z,.56,12.6,.56)
 }
 for(const z of [-12.6,-4.3,4.3,12.6])prop('railZ',11.08*s,deck,z,.14,1.08,7.65)
 for(const [a,b] of [[-10.95,-9.55],[-6.65,6.65],[9.55,10.95]])
  prop('rail',s*(a+b)/2,deck,16.61*s,b-a,1.08,.14)
 for(const x of [-8.1,8.1]){
  // Conservative sixteen-slice collision for each continuous ramp.
  for(let j=0;j<16;j++)box(x,deck*(j+.5)/16-.08,s*(8.6+(j+.5)*.5),2.8,.48,.5)
  props.push({kind:'ramp',x,y:deck/2,z:s*12.6,w:2.8,d:8,h:deck,angle:s})
 }
 for(let i=0;i<4;i++)spawns.push(new Vector3([-2.4,2.4,-5.65,5.65][i]*-s,radius+.001,-s*[13,13.6,14.8,14.8][i]))
 for(const [x,z,layers,scale] of [[-4.9,-6.1,2,1.85],[-2.98,-6.1,1,1.83],[-4.92,-4.16,1,1.84],[7.65,-2.72,2,1.65],[6.02,-2.72,1,1.47],[-1.1,9.1,1,1.52],[1.48,-2.6,1,1.38]]){
  for(let i=0;i<layers;i++)prop('crate',x*s,i*scale,z*s,scale,scale,scale)
  cover.push(new Vector3(x*s,1.28,z*s))
 }
 for(const [x,z] of [[5.42,-6.12],[4.62,-4.05],[-7.41,-2.68]]){
  const y=x<0?3.30:x<5?1.84:3.7
  prop('books',-x*s,y,z*s,.86,.64,.84)
 }
 prop('scaffold',s*6.95,0,s*4.45,3.3,3.15,3.04)
 prop('crate',s*6.92,3.15,s*4.45,1.35,1.35,1.35)
 for(const [x,y,z] of [[12.97,0,-5.3],[-5.2,0,10.2],[3.6,0,4.2],[4.64,0,-9],[13.15,deck,-11.3],[7.48,deck,19.46],[-3.8,deck,18.9]]){
  for(let i=0;i<2;i++){
   prop('desk',s*x+i*1.53*s,y,z*s,1.46,.9,.8)
   prop('chair',s*x+i*1.53*s,y,z*s+.77*s,.59,1.01,.61,s)
  }
  prop('books',s*x,y+.9,z*s,.81,.54,.62)
 }
 for(const [x,y,z] of [[13.28,deck,4],[-12.82,0,-13.1],[3.61,0,-10.39],[12.71,deck,-3.4]]){
  prop('crate',x*s,y,z*s,1.89,1.89,1.89)
  prop('books',x*s,y+1.89,z*s,.88,.65,.76)
 }
 for(const x of [-9.1,9.1])prop('shelf',x,deck,s*20.24,2.27,2.62,.79,s)
 prop('board',0,deck+.98,s*20.74,10.4,2.94,.24,s)
 for(const x of [-6.5,6.5])prop('fan',x,11.21,s*8.1,3.95,1.39,3.95)
}
// Include the enclosing masonry in queries so stray pellets and cameras stop.
box(0,-.5,0,35,1,46);box(0,13.1,0,35,1,46)
for(const s of [-1,1]){box(15.5*s,6,0,1,16,46);box(0,6,21.5*s,35,16,1)}

// Slab test on the whole segment. Parameters are world position and unit vector.
export function cast(p,v,length,r=0){
 let hit=length
 const u=1/(v.x||1e-10),t=1/(v.y||1e-10),w=1/(v.z||1e-10)
 for(const b of boxes){
  let a=(b[0]-r-p.x)*u,c=(b[3]+r-p.x)*u
  let lo=Math.max(0,Math.min(a,c)),hi=Math.min(hit,Math.max(a,c))
  if(lo>hi)continue
  a=(b[1]-r-p.y)*t;c=(b[4]+r-p.y)*t
  lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c))
  if(lo>hi)continue
  a=(b[2]-r-p.z)*w;c=(b[5]+r-p.z)*w
  lo=Math.max(lo,Math.min(a,c))
  if(lo<=Math.min(hi,Math.max(a,c)))hit=lo
 }
 return hit
}
const direction=new Vector3()
export function clear(a,b,r=.02){
 const d=direction.subVectors(b,a).length()
 return d<1e-6||cast(a,direction.multiplyScalar(1/d),d,r)>=d-.00001
}
export function inside(p,r=radius){
 return boxes.some(b=>p.x>b[0]-r&&p.x<b[3]+r&&p.y>b[1]-r&&p.y<b[4]+r&&p.z>b[2]-r&&p.z<b[5]+r)
}
// Continuous per-axis sweeps with a contact margin. Carry tangential velocity.
export function slide(p,v,dt,r=radius){
 const margin=r+.001
 for(let k=0;k<3;k++){
  const axis='xyz'[k],j=(k+1)%3,l=(k+2)%3
  const delta=v[axis]*dt
  if(!delta)continue
  const a=p.getComponent(j),c=p.getComponent(l),start=p[axis]
  let end=start+delta
  for(const b of boxes){
   if(a<=b[j]-r||a>=b[j+3]+r||c<=b[l]-r||c>=b[l+3]+r)continue
   if(delta>0&&start<=b[k]-r&&end>b[k]-margin)end=b[k]-margin
   if(delta<0&&start>=b[k+3]+r&&end<b[k+3]+margin)end=b[k+3]+margin
  }
  if(Math.abs(end-start-delta)>1e-6)v[axis]=0
  p[axis]=end
 }
}


// The four inclined ramps share the collision steps used by the projectile
// solver. Step up only a single riser, never a desk, wall or low ceiling.
const ahead=new Vector3()
export function groundMotion(a,dt){
 const {p,v}=a
 a.jumpBuffer=Math.max(0,(a.jumpBuffer||0)-dt)
 if(a.jumpBuffer&&a.grace>0){
  v.y=8.6;a.grace=0;a.jumpBuffer=0;a.grounded=false
 }
 const nx=p.x+v.x*dt,nz=p.z+v.z*dt
 if(a.grounded&&Math.abs(Math.abs(nx)-8.1)<1.45&&Math.abs(nz)>7.7&&Math.abs(nz)<17.6){
  let top=p.y
  for(const b of boxes){
   if(b[4]+radius>p.y+.34||b[4]+radius<=p.y)continue
   if(nx>b[0]-radius&&nx<b[3]+radius&&nz>b[2]-radius&&nz<b[5]+radius)top=Math.max(top,b[4]+radius+.001)
  }
  if(top>p.y&&!inside(ahead.set(nx,top,nz))&&!inside(ahead.set(p.x,top,p.z))){
   // Clear the step horizontally before the Y sweep can pull us below its lip.
   p.y=top
   const rise=v.y
   v.y=0;slide(p,v,dt)
   v.y=rise
   a.grounded=true;a.grace=.09
   return
  }
 }
 v.y=Math.max(-21,v.y-21.6*dt)
 const down=v.y<0
 slide(p,v,dt)
 a.grounded=down&&v.y===0
 a.grace=a.grounded?.09:Math.max(0,a.grace-dt)
}
