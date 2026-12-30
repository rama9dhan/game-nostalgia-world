// Same serrated lobes and petiole in the canopy, wind and fallen leaf meshes.
const half=[[0,-1],[.134,-.732],[.244,-.84],[.209,-.596],[.33,-.649],[.243,-.248],[.322,-.274],[.555,-.59],[.578,-.422],[.784,-.53],[.704,-.329],[.938,-.38],[.848,-.17],[1,-.19],[.866,-.038],[.515,.12],[.776,.097],[.706,.206],[.91,.29],[.727,.345],[.81,.46],[.58,.433],[.617,.585],[.35,.482],[.036,.42],[.046,.877]]
export const mapleEdge=half.concat(half.slice(1).reverse().map(([x,y])=>[-x,y]))
export function blade(c,x,y,r){
 mapleEdge.forEach(([a,b],i)=>i?c.lineTo(x+r*a,y+r*b):c.moveTo(x+r*a,y+r*b))
}
export function veins(c,r){
 for(const sign of [-1,1])for(const [x,y] of [[.692,.333],[.784,-.224],[.218,-.61]]){
   c.moveTo(0,r*.352);c.lineTo(x*sign*r,y*r)
 }
}
