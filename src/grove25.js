export const grove = [
    [-19.8,-2,.9],[-9.3,-2,.86],[-20.2,12.62,.73],
    [-19.6,21.85,1.1],[8.69,21,.76],[17.45,20.82,.69],
    [25.79,31.98,.88],[5.72,-1.15,.75],[18.78,1.34,.71],
    [29.13,1.3,.75],[24.93,.17,.69],
    [-6.02,-1.77,.76],[2.5,21.5,.96],[-4.55,20.04,.84],
  ]
export const autumnTones=[0xe21b16,0xffca0b,0xff6a08]
export function toneAt(x,z){
 let k=0,d=Infinity
 for(let i=0;i<grove.length;i++){
  const a=grove[i],q=(x-a[0])**2+(z-a[1])**2
  if(q<d){d=q;k=i}
 }
 return k%3
}

