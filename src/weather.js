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
 let ctx,source,gain,prev=0
 function wind(){
  if(ctx||!window.AudioContext)return
  ctx=new AudioContext()
  const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  source=ctx.createBufferSource();source.buffer=buf;source.loop=true
  gain=ctx.createGain();gain.gain.value=0
  const lp=ctx.createBiquadFilter();lp.frequency.value=2200
  source.connect(lp).connect(gain).connect(ctx.destination);source.start()
 }
 function thunder(){
  const lp=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+.34
  lp.frequency.value=140;g.gain.value=0
  g.gain.setValueAtTime(0,t).linearRampToValueAtTime(1.3*opt.master*opt.effects,t+.09).exponentialRampToValueAtTime(.001,t+2.4)
  source.connect(lp).connect(g).connect(ctx.destination)
  setTimeout(()=>{source.disconnect(lp);lp.disconnect();g.disconnect()},3100)
 }
 const road=scene.children.find(m=>m.userData.snow===1)
 return {
  mute(){if(gain)gain.gain.setTargetAtTime(0,ctx.currentTime,.06)},
  update(t,x,z,period){
   const storm=opt.weather==='storm',wet=storm||opt.weather==='rain',dim=opt.weather==='cloud'
   const a=storm?.86:dim?.74:wet?.46:0
   const phase=(t+1)%9
   const flash=storm&& !matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.exp(-phase*7):0
   rim.color.setHex(opt.season==='winter'?0xc0ddff:period==='evening'?0xff9844:0xffdfaa)
   rim.intensity=(period==='evening'?.89:period==='night'?.15:.43)*(1-a)+flash*1.6
   scene.fog.density*=1+a*1.45
   scene.fog.color.lerp(new T.Color(0x40546c),a)
   sky.sun.intensity*=1-a*.89
   scene.userData.skyTint?.multiplyScalar(1-a*.94+flash*.95)
   scene.userData.clouds?.set(a,t,flash)
   if(road){
    road.material.roughness=wet?.23:.94
    road.material.color.setHex(wet?0x99abc1:0xffffff)
   }
   streams.visible=splash.visible=wet
   if(wet)wind()
   if(gain)gain.gain.setTargetAtTime(wet?opt.master*opt.ambient*(storm?.36:.21):0,ctx.currentTime,.13)
   if(storm&&ctx&&phase<prev)thunder()
   prev=phase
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
