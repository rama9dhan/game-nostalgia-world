export const grove = [
    [-20.39,.12,.87],[-9.44,-3.69,.80],[-20.2,12.62,.73],
    [-19.6,21.85,1.1],[8.69,21,.76],[17.45,20.82,.69],
    [25.79,31.98,.88],[5.72,-1.15,.75],[18.91,-1.21,.71],
 [29.13,-1.29,.75],[23.4,-8.04,.69],
    [-6.02,-1.77,.76],[3.51,22.07,.89],[-5.26,22.29,.81],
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

