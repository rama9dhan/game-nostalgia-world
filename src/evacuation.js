// One reverse flood for all animals. Units are 25 cm. No work is scheduled
// during a paused preview and the resulting field is reusable across fires.
export function coastPaths(street){
 const width=320,n=width*240,parent=new Int32Array(n).fill(-1),queue=new Int32Array(n)
 let head=0,tail=0
 const id=(x,z)=>Math.round((z+16)*4)*width+Math.round((x+30)*4)
 const neighbors=k=>{
   const a=[],gx=k%width
   if(gx>0)a.push(k-1)
   if(gx<width-1)a.push(k+1)
   if(k>=width)a.push(k-width)
   if(k<n-width)a.push(k+width)
   return a
 }
 const x=i=>(i%width)*.25-30,z=i=>Math.floor(i/width)*.25-16
 for(const v of [3.75,5,9,14,17,21,23,27,29,30]){
  const k=id(-22.5,v)
  if(street.free(x(k),z(k)))parent[k]=queue[tail++]=k
 }
 return {
  step(){
   if(head===tail)return
   const end=performance.now()+1.15
   do{
    const k=queue[head++]
    for(const next of neighbors(k)){
     if(parent[next]!==-1)continue
     if(!street.free(x(next),z(next))){parent[next]=-2;continue}
     parent[next]=k
     queue[tail++]=next
    }
   }while(head<tail&&performance.now()<end)
  },
  get ready(){return head===tail},
  path(u,v){
   if(!Number.isFinite(u)||!Number.isFinite(v)||u< -30||u>=49.875||v< -16||v>=43.875)return []
   let k=id(u,v)
   if(parent[k]<0){
    const found=neighbors(k).find(j=>parent[j]>=0)
    if(found===undefined)return []
    k=found
   }
   const points=[]
   for(;;){
    points.push([x(k),z(k)])
    if(k===parent[k])break
    k=parent[k]
   }
   return points
  }
 }
}
