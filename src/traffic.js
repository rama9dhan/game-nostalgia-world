// Bounds include mirrors, front bumper, suspension roll and the swept outside
// corner in a drift. s is a track parameter, not metres. On the inside of
// the tightest bend a unit of s can be as short as 0.71 m.
export function traffic(racers,side){
 const clamp=(x,k)=>Math.max(-k,Math.min(x,k))
 function bounds(r){
  const c=Math.abs(Math.cos(r.angle)),s=Math.abs(Math.sin(r.angle))
  r.width=1.49*c+3.02*s
  r.length=(3.02*c+1.49*s)/.70
  r.limit=side-r.width-.34
 }
 function step(dt){
  let impact=0
  for(const r of racers){
   r.s+=r.v*dt;r.d+=r.dx*dt
   bounds(r)
   if(Math.abs(r.d)>r.limit){
    if(r===racers[0]&&r.dx*r.d>0)impact=1
    r.d=clamp(r.d,r.limit)
   }
  }
  // Resolve overlaps even during the impact sound cooldown and even between
  // opponents. Slide along a free edge or separate nose-to-tail in a squeeze.
  for(let k=0;k<28;k++){
   let error=0
   for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++){
    const a=racers[i],b=racers[j]
    const ds=a.s-b.s,dx=a.d-b.d
    const ox=a.width+b.width+.09-Math.abs(dx),os=a.length+b.length-Math.abs(ds)
    if(ox<=0||os<=0)continue
    error=Math.max(error,Math.min(ox,os))
    if(!i)impact=2
    const left=dx<=0?a:b,right=dx<=0?b:a
    if(ox<os*.72&&k<14&&left.limit+left.d+right.limit-right.d>=ox){
     const move=Math.min(left.limit+left.d,Math.max(ox*.5,ox-right.limit+right.d))
     left.d-=move;right.d+=ox-move
    }else{
     const front=ds>0?a:b,rear=ds>0?b:a
     front.s+=os*.5;rear.s-=os*.5
     rear.v=Math.min(rear.v,front.v)
    }
   }
   if(error<1e-5)break
  }
  return impact
 }
 return step
}
