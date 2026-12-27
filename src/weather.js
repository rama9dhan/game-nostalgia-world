import * as T from 'three'
export function weather(scene,actors,sky,opt){
 const rim=new T.DirectionalLight(0xffdd96,.45)
 rim.position.set(3,4,-6);scene.add(rim)
 const rain=new T.BufferGeometry(),p=new Float32Array(1100*6),attr=new T.BufferAttribute(p,3)
 rain.setAttribute('position',attr)
 const streams=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xd6ecff,transparent:true,opacity:.48,depthWrite:false}))
 const splash=new T.InstancedMesh(new T.RingGeometry(.85,1,9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xdbf7ff,transparent:true,opacity:.52,depthWrite:false}),135)
 splash.frustumCulled=streams.frustumCulled=false
 actors.add(streams,splash)
 const matrix=new T.Matrix4(),seed=Array.from({length:p.length/2},()=>Math.random())
 const road=scene.children.find(m=>m.userData.snow===1)
 return {
  update(t,x,z,period){
   const storm=opt.weather==='storm',wet=storm||opt.weather==='rain',dim=opt.weather==='cloud'
   const a=storm?.86:dim?.74:wet?.46:0
   const phase=(t+1)%9
   const flash=storm&& !matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.exp(-phase*7):0
   const {night,dusk}=scene.userData
   rim.color.setHex(opt.season==='winter'?0xc0ddff:0xffe2b9).lerp(new T.Color(0xffa35d),dusk).lerp(new T.Color(0x83cfff),night)
   rim.intensity=(.34+.43*dusk-.42*night)*(1-a)+flash*1.6
   scene.fog.density*=1+a*1.45
   scene.fog.color.lerp(new T.Color(0x40546c),a)
   sky.sun.intensity*=1-a*.89
   scene.userData.skyTint?.multiplyScalar(1-a*.94+flash*.95)
   scene.userData.clouds?.set(a,t,flash)
   if(road){
    road.material.roughness=wet||opt.wet?.43:.94
    road.material.color.setHex(wet||opt.wet?0xabb2bb:0xffffff)
   }
   streams.visible=splash.visible=wet
   if(!wet)return a
   const count=storm?1100:470
   rain.setDrawRange(0,count*2)
   for(let i=0;i<count;i++){
    const j=i*6,h=(seed[i]*11+110000-t*(storm?19:11))%11
    const px=x+seed[1100+i]*24-12-h*(storm?.37:.08),pz=z+seed[2200+i]*24-12
    p[j]=px;p[j+1]=h;p[j+2]=pz;p[j+3]=px+(storm?.28:.036);p[j+4]=h-(storm?.77:.41);p[j+5]=pz
    if(i<135){
     const r=((t*2.4+seed[i])%1)*.15
     splash.setMatrixAt(i,matrix.makeScale(r,1,r).setPosition(x+seed[1100+i]*14-7,.029,z+seed[2200+i]*14-7))
    }
   }
   attr.needsUpdate=splash.instanceMatrix.needsUpdate=true
   return a
  }
 }
}
