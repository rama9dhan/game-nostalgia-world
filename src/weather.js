import * as T from 'three'
export function weather(scene,actors,sky,opt,floorY){
 // Cache a vertical depth sample once per roof cell. Keep the splash positions stable for a complete ripple.
 const roofs=[],cast=new T.Raycaster(),hits=[],rayOrigin=new T.Vector3(),down=new T.Vector3(0,-1,0)
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{if(o.isMesh&&o.userData.snow===3&&!o.isInstancedMesh)roofs.push(o)})
 const grid=new Float32Array(400*260).fill(-99)
 function impact(x,z){
   const base=Math.max(-.062,floorY(x,z))
   if(x< -34||x>=44||z< -12||z>=39)return base
   const k=Math.floor((x+34)*5)+400*Math.floor((z+12)*5)
   if(grid[k]===-99){
     cast.set(rayOrigin.set(x,14,z),down);hits.length=0
     cast.intersectObjects(roofs,false,hits)
     grid[k]=hits.length?hits[0].point.y:-10
   }
   return Math.max(base,grid[k])
 }
 const rim=new T.DirectionalLight(0xffdd96,.45)
 rim.position.set(3,4,-6);scene.add(rim)
 const rain=new T.BufferGeometry(),p=new Float32Array(1100*6),attr=new T.BufferAttribute(p,3)
 rain.setAttribute('position',attr)
 const streams=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xd6ecff,transparent:true,opacity:.48,depthWrite:false}))
 const splash=new T.InstancedMesh(new T.RingGeometry(.85,1,9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xdbf7ff,transparent:true,opacity:.52,depthWrite:false}),135)
 splash.frustumCulled=streams.frustumCulled=false
 actors.add(streams,splash)
 const matrix=new T.Matrix4(),seed=Array.from({length:p.length/2},()=>Math.random())
 // One reusable pair of instanced meshes for the discharge core and the blue halo.
 const v=new T.Vector3(),q=new T.Vector3(),seg=new T.Object3D(),up=new T.Vector3(0,1,0)
 const shaft=new T.CylinderGeometry(.48,.33,1,5,1,true)
 const arc=new T.InstancedMesh(shaft,new T.MeshBasicMaterial({color:0xedffff,transparent:true,depthWrite:false,fog:false}),96)
 const glow=new T.InstancedMesh(shaft,new T.MeshBasicMaterial({color:0x78aaff,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}),96)
 scene.add(arc,glow)
 arc.frustumCulled=glow.frustumCulled=false
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const stats={strikes:0},warm=new T.Color(0xff9a58),blue=new T.Color(0x88d3ff),fog=new T.Color(0x33435b)
 let next=0,strike=-10,sound=Infinity
 function fork(x,y,z,dx,n,w){
   for(let i=0;i<n;i++){
    const a=x+dx+2.86*(Math.random()-.5),b=y-1.28-Math.random(),c=z+Math.random()*2-1
    v.set(x,y,z);q.set(a,b,c);seg.position.copy(v).lerp(q,.5)
    v.sub(q);seg.scale.set(w,v.length()+.068,w);seg.quaternion.setFromUnitVectors(up,v.normalize())
    seg.updateMatrix();arc.setMatrixAt(arc.count++,seg.matrix)
    seg.scale.x=seg.scale.z=w*4.8;seg.updateMatrix();glow.setMatrixAt(glow.count++,seg.matrix)
    if(n>16&&i%5===3)fork(a,b,c,(i%2?1:-1)*1.56,6,.043)
    x=a;y=b;z=c;w*=.974
   }
 }
 const road=scene.children.find(m=>m.userData.snow===1)
 return {
  stats,update(t,x,z,cam,effect){
   const storm=opt.weather==='storm',wet=storm||opt.weather==='rain',dim=opt.weather==='cloud'
   const a=storm?.975:dim?.945:wet?.535:0
   const eye=cam.position
   if(!storm){next=0;strike=-10;sound=Infinity}
   else if(!next)next=t+2.34
   else if(t>=next){
     strike=t;next=t+5.7+Math.random()*7;sound=t+.4+Math.random()*.56
     cam.getWorldDirection(v)
     const az=Math.atan2(v.x,v.z)+.68*(Math.random()-.5)
     arc.count=glow.count=0
     fork(eye.x+36*Math.sin(az),Math.max(42,eye.y+26),eye.z+36*Math.cos(az),.12,32,.186)
     arc.instanceMatrix.needsUpdate=glow.instanceMatrix.needsUpdate=true
     stats.strikes++
   }
   if(t>=sound){effect?.('thunder');sound=Infinity}
   const phase=t-strike
   const flash=quiet.matches?0:Math.exp(-phase*8)+.43*Math.exp(-Math.abs(phase-.184)*27)
   arc.visible=glow.visible=flash>.028
   arc.material.opacity=Math.min(1,flash*3.6);glow.material.opacity=flash*.36
   stats.flash=flash;stats.rain=wet;stats.altitude=eye.y
   const {night,dusk}=scene.userData
   rim.color.setHex(opt.season==='winter'?0xc0ddff:0xffe2b9).lerp(warm,dusk).lerp(blue,night)
   rim.intensity=(.46+.63*dusk-.36*night)*(1-a)+flash*1.6
   scene.fog.density*=1+a*1.45
   scene.fog.color.lerp(fog,a)
   sky.sun.intensity*=1-a*(dim?1.034:.956)+flash*.63
   sky.hemi.intensity*=1-a*(dim?.76:.58)+flash*.76
   scene.environmentIntensity*=1-a*.64
   stats.fill=sky.hemi.intensity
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
    const j=i*6,h=T.MathUtils.euclideanModulo(seed[i]*15-t*(storm?19:11),15)-7.5
    const px=eye.x+seed[1100+i]*18-9-h*(storm?.37:.08),pz=eye.z+seed[2200+i]*18-9
    p[j]=px;p[j+1]=h+eye.y;p[j+2]=pz;p[j+3]=px+(storm?.28:.036);p[j+4]=eye.y+h-(storm?.77:.41);p[j+5]=pz
    if(i<135){
     const r=((t*2.4+seed[i])%1)*.15
     const sx=x+seed[1100+i]*14-7,sz=z+seed[2200+i]*14-7
     splash.setMatrixAt(i,matrix.makeScale(r,1,r).setPosition(sx,impact(sx,sz)+.023,sz))
    }
   }
   attr.needsUpdate=splash.instanceMatrix.needsUpdate=true
   return a
  }
 }
}
