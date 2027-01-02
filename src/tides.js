import {wake} from './glow-wake.js'
import {tr} from './island-language.js'
import {dolphins} from './dolphins.js'
import * as T from 'three'
import {beach,islandRails} from './island.js'
import {rails} from './shore.js'
import {jet} from './adventures/speedboat/hull.js'
import {swell} from './adventures/speedboat/ocean.js'
import {mesh} from './village.js'
const {sin,cos,hypot,abs,PI}=Math
const barriers=[...islandRails,...rails.map(([a,b])=>[-21.06,a,-21.06,b])]
export function railJump(x,z,free,probe=false){
 for(const [a,b,c,d] of barriers){
  const across=a===c
  if(across?z<b+.18||z>d-.18:x<a+.18||x>c-.18)continue
  const offset=across?a-x:b-z
  if(abs(offset)>1.17)continue
  const sign=Math.sign(offset),x1=across?a+sign*.86:x,z1=across?z:b+sign*.86
  if(![.58,.79,1].every(f=>free(across?a+sign*.86*f:x,across?z:b+sign*.86*f)))continue
  if(probe)return true
  const hand=new T.Vector3(across?a:x-sign*.154,a===-21.06?.948:.755,across?z+sign*.154:b)
  return {x,z,x1,z1,hand,yaw:Math.atan2(x1-x,z1-z),u:0}
 }
}
function deck(){
 const outline=new T.Shape()
 outline.moveTo(0,1.08);outline.bezierCurveTo(.37,.84,.382,-.44,.19,-.96)
 outline.quadraticCurveTo(0,-.85,-.19,-.96);outline.bezierCurveTo(-.382,-.44,-.37,.84,0,1.08)
 const geo=new T.ExtrudeGeometry(outline,{depth:.046,bevelSize:.018,bevelThickness:.021,bevelSegments:3})
 geo.rotateX(Math.PI/2)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.12*p.getZ(i)**4)
 geo.computeVertexNormals()
 const g=new T.Group()
 const mat=color=>new T.MeshPhysicalMaterial({color,roughness:.24,clearcoat:.86})
 mesh(g,geo,mat(0xff7942),0,.032,0)
 for(const s of [-1,1])mesh(g,geo,mat(0xffefbb),s*.078,.035,0).scale.set(.114,1,1)
 for(const z of [-.27,.29]){
  const pad=mesh(g,new T.CylinderGeometry(.17,.17,.012,24),mat(0x066471),0,.064,z)
  pad.scale.z=1.24
 }
 return g
}
const pier=(x,z,r=0)=>x< -25.27+r&&x> -34-r&&abs(z-17.75)<1.52+r
const waterY=(x,z,t)=>-.108+swell(x,z,t,.068)+.022*sin(2.35*x-t*1.36+.32*sin(z*.61))
// A short ballistic crown and travelling wave fronts, shared by all water entries.
function descent(parent){
  const group=new T.Group(),tmp=new T.Object3D()
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({
    color:0xaff8ff,emissive:0x457e8b,roughness:.13,transparent:true,opacity:.88,depthWrite:false
  }),78)
  beads.frustumCulled=false
  const rings=[]
  for(let i=0;i<3;i++){
    const m=new T.Mesh(new T.RingGeometry(.954,1,72),new T.MeshBasicMaterial({color:0xc7feff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
    m.rotation.x=-PI*.5
    group.add(m);rings.push(m)
  }
  group.add(beads);group.visible=false;parent.add(group)
  let start=-8
  return {
    land(t,x,z){start=t;group.position.set(x,waterY(x,z,t),z);group.visible=true},
    step(t){
      if(!group.visible)return
      const d=t-start
      if(d>=1.74){group.visible=false;return}
      group.position.y=waterY(group.position.x,group.position.z,t)+.023
      beads.visible=d<.94
      if(beads.visible){
        let n=0
        for(let i=0;i<78;i++){
          const a=i*2.39996,v=2.34+2.25*sin(23.32*i)**2,tau=d-i%6*.016
          if(tau<0)continue
          const y=tau*(v-5.2*tau)
          if(y<0)continue
          const r=.19+tau*(.8+1.4*cos(i*17.4)**2),size=(.017+.033*sin(i*7)**2)*(1-.6*tau)
          tmp.position.set(r*sin(a),y,r*cos(a));tmp.scale.set(size,size*(1.2+.37*abs(v-10.4*tau)),size)
          tmp.rotation.set(.45*cos(a),0,-.45*sin(a))
          tmp.updateMatrix();beads.setMatrixAt(n++,tmp.matrix)
        }
        beads.count=n;beads.instanceMatrix.needsUpdate=true
      }
      for(let i=0;i<3;i++){
        const q=(d-.156*i)/1.42,m=rings[i]
        m.visible=q>=0&&q<1
        if(m.visible){
          const r=.27+q*(3.55-q)
          m.scale.set(r,r*.973,1)
          m.material.opacity=.68*(1-q)**2
        }
      }
    }
  }
}
export function shoreline(parent){
  const entry=descent(parent)
 const pulse=wake(parent,waterY)
 const pod=dolphins(parent,waterY)
 const boat=jet(parent,0x098c98),surf=deck()
 parent.add(surf);boat.scale.setScalar(.8)
 const spots=[
  {id:'surf',kind:'sea',get label(){return tr('Naik papan selancar','Ride surfboard')},model:surf,x:-28.41,z:11.58,yaw:-PI/2},
  {id:'boat',kind:'sea',get label(){return tr('Speedboat keliling pulau','Ride around the island')},model:boat,x:-30.27,z:14.37,yaw:PI}
 ]
 const obj=new T.Object3D()
 const red=new T.MeshStandardMaterial({color:0xdf3734,roughness:.4})
 const white=new T.MeshStandardMaterial({color:0xfff8e6,roughness:.31})
 const floats=new T.InstancedMesh(new T.CylinderGeometry(.132,.199,.49,14,1),red,28)
 const bands=new T.InstancedMesh(new T.CylinderGeometry(.153,.177,.146,14),white,28)
 const tips=new T.InstancedMesh(new T.SphereGeometry(.11,12,8),white,28)
 parent.add(bands,tips)
 const foam=new T.InstancedMesh(new T.RingGeometry(.64,1,11,1,.1,3.09),new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false,color:0xf0ffff,side:2}),38)
 for(let i=0;i<28;i++){
  let lo=0,hi=84
  const u=sin(i*PI/14),v=cos(i*PI/14)
  for(let j=0;j<15;j++){
   const r=(lo+hi)*.5
   if(beach(8+r*u,13+r*v)>-20.)lo=r
   else hi=r
  }
  obj.position.set(8+lo*u,.016,13+lo*v);obj.updateMatrix();floats.setMatrixAt(i,obj.matrix)
  obj.position.y+=.025;obj.updateMatrix();bands.setMatrixAt(i,obj.matrix)
  obj.position.y+=.23;obj.updateMatrix();tips.setMatrixAt(i,obj.matrix)
 }
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.019,0),new T.MeshBasicMaterial({color:0xd4fcff,transparent:true,opacity:.76,depthWrite:false}),64)
 spray.frustumCulled=false
 parent.add(spray,floats,foam);foam.frustumCulled=false
 const pool=Array.from({length:38},()=>({age:99}))
 let cursor=0,spent=0
 const sea={
  stroke:0,effort:0,riding:null,lastSplash:0,depth:0,lastLand:null,speed:0,
  get active(){return this.depth>0||!!this.riding},
  near(x,z){
   if(this.riding)return this.riding
   return spots.find(o=>hypot(x-o.x,z-o.z)<(o.id==='boat'?2.95:2.47))
  },
  use(o,x,z,yaw){
   if(!this.riding){
    if(!this.active)this.lastLand={x,z,yaw}
    this.riding=o
    return [o.x,o.z,o.yaw]
   }
   let landing
   if(o.id==='boat'&&x< -26.2&&x> -33.3&&abs(z-17.75)<3.46&&this.clear(x,17.52))landing=[x,17.52]
   search:for(let j=0;!landing&&j<13;j++)for(let i=0;i<24;i++){
    const angle=yaw+Math.PI*.5+Math.PI*((i%2)+Math.floor(i/2)/12)
    const r=.75+.214*j,a=x+r*sin(angle),b=z+r*cos(angle)
    if(this.open(a,b)&&beach(a,b)<-.2){landing=[a,b];break search}
   }
   if(!landing)return [x,z,yaw]
   this.riding=null;this.speed=0
   return [...landing,yaw]
  },
  clear(x,z){
   return spots.every(o=>{
    const boat=o.id==='boat',u=x-o.x,v=z-o.z,c=cos(o.yaw),s=sin(o.yaw),len=boat?1.09:.71
    return hypot(u*c-v*s,Math.max(0,abs(u*s+v*c)-len))>(boat?.886:.541)
   })
  },
  open(x,z){
   if(!this.clear(x,z))return false
   const d=beach(x,z)
   return !pier(x,z,.14)&&d<-.026&&d>=-19.84
  },
  drive(x,z,yaw,dx,dz,dt){
   const r=this.riding,boat=r.id==='boat',input=hypot(dx,dz)
   const target=input?Math.atan2(dx,dz):yaw
   const da=Math.atan2(sin(target-yaw),cos(target-yaw))
   const a=yaw+da*(1-Math.exp(-dt*(boat?5:9)))
   const speed=Math.min(boat?9:6,input*(boat?2.45:1.67))*Math.max(0,cos(da))
   this.speed=T.MathUtils.damp(this.speed,speed,5,dt)
   const valid=(h,k,az)=>{
    const w=boat?.61:.29,l=boat?1.47:.89
    for(const f of [-l,0,l]){
     const u=h+sin(az)*f,v=k+cos(az)*f,d=beach(u,v)
     const other=spots[boat?0:1]
     const ox=u-other.x,oz=v-other.z
     const along=T.MathUtils.clamp(ox*sin(other.yaw)+oz*cos(other.yaw),boat?-.65:-1.12,boat?.65:1.12)
     if(hypot(ox-along*sin(other.yaw),oz-along*cos(other.yaw))<.84)return false
     if(pier(u,v,f===0?w:w*.45)||d>-.24-w*.56||d< -19.94)return false
    }
    return true
   }
   const q=this.speed*dt,h=x+sin(a)*q,k=z+cos(a)*q
   if(valid(h,k,a)){x=h;z=k;yaw=a}
   else{
    // A blocked bow can reverse out along the hull before turning.
    const back=Math.min(input,2.3)*dt
    if(valid(x,z,a))yaw=a
    else if(valid(x+sin(target)*back,z+cos(target)*back,yaw)){x+=sin(target)*back;z+=cos(target)*back}
    else if(valid(x-sin(yaw)*back,z-cos(yaw)*back,yaw)){x-=sin(yaw)*back;z-=cos(yaw)*back}
    else if(valid(x+sin(yaw)*back,z+cos(yaw)*back,yaw)){x+=sin(yaw)*back;z+=cos(yaw)*back}
    if(valid(x,z,target)&&abs(da)>1.86)yaw=target
    this.speed*=.68
   }
   Object.assign(r,{x,z,yaw,lean:T.MathUtils.clamp(-da*.22,-.2,.2)})
   return [x,z,yaw]
  },
    splash:entry.land,
    leap(x,z,yaw,probe=false){
      const dock=pier(x,z),d=beach(x,z)
      if(!dock && (d<-.018||d>2.7))return false
      // Follow the outward shore normal. At the pier choose a free side away from hulls.
      const nx=beach(x-.1,z)-beach(x+.1,z),nz=beach(x,z-.1)-beach(x,z+.1)
      const angle=dock?(x< -32.1||x> -27.78?-PI*.5:cos(yaw)>0?0:PI):Math.atan2(nx,nz)
      for(let i=0;i<5;i++){
        const a=angle+(i===0?0:i===1?.4:i===2?-.4:i===3?PI:-PI*.5)
        const distance=dock?Math.max(3.63,1.92+d):d+3.24
        const x1=x+distance*sin(a),z1=z+distance*cos(a)
        if(!this.open(x1,z1)||this.depthAt(x1,z1)<.96||!this.clear((x+x1)/2,(z+z1)/2))continue
        return probe||{x,z,x1,z1,yaw:a,u:0,sea:true}
      }
      return false
    },
  depthAt(x,z){return pier(x,z)?0:T.MathUtils.smoothstep(-beach(x,z),.022,1.39)},
  animate(x,z,yaw,t,dt,speed,state,player){
   const r=this.riding,d=this.depth=this.depthAt(x,z)
   if(!r)this.speed=0
   if(!r&&!d){this.effort=0;this.lastLand={x,z,yaw};return yaw}
   player.contact.visible=false
   const boat=r?.id==='boat'
   state.water=r?.id||'swim';this.effort=T.MathUtils.damp(this.effort,T.MathUtils.smoothstep(speed,.09,1.62),3.75,dt)
   // Integrate the stroke instead of multiplying the global clock by speed.
   this.stroke=(this.stroke+dt*(1.86+this.effort*2.78))%(Math.PI*4)
   state.stroke=this.stroke;state.swimming=this.effort
   state.inhale=T.MathUtils.smoothstep(Math.sin(this.stroke*.5-.64),.5,1)*this.effort
   state.depth=d;state.lean=r?.lean||0
   const base=waterY(x,z,t)
   if(r){
    player.root.position.y=base+(boat?-.089:.079)
    if(boat){
     r.model.position.set(x,base-.094,z)
     r.model.rotation.set(.026*sin(1.93*t),yaw,.038*cos(2.36*t)+(r.lean||0),'YXZ')
     state.handle=r.model.userData.handle
     state.handle.rotation.z=state.lean*1.2
     state.hull=r.model
     player.root.position.set(0,.005,-.251).applyQuaternion(r.model.quaternion).add(r.model.position)
    }
   }else player.root.position.y=T.MathUtils.lerp(player.root.position.y,base-.931+.026*sin(this.stroke*2-.25)+.012*sin(this.stroke-.36)+.162*this.effort+.041*state.inhale,d)
   state.waterLevel=base-player.root.position.y
      if(r)spent+=dt*(.21+speed)
      if(r&&spent>.17){
    spent=0
    for(const side of [-1,1]){
          const u=(boat?.53:.193)*side,v=boat?1.36:.68
     Object.assign(pool[cursor++%pool.length],{age:0,x:x+cos(yaw)*u-sin(yaw)*v,z:z-sin(yaw)*u-cos(yaw)*v,yaw,side})
    }
   }
   return yaw+(r&&!boat?1.15:0)
  },
  dolphins:pod.stats,pulse,
  draw(t,dt,cam,x,z,sound,fly){
      entry.step(t)
   pod.update(t,cam,x,z,sound)
   for(const o of spots){
    const {x,z,model}=o
    model.position.set(x,waterY(x,z,t)-(o.id==='boat'?.094:0),z)
    model.rotation.set(.026*sin(1.93*t),o.yaw,.038*cos(2.36*t)+(o===this.riding?o.lean||0:0),'YXZ')
   }
   obj.rotation.x=-PI/2
   let count=0
   for(const p of pool){
    p.age+=dt
      if(!this.riding||p.age>.88)continue
    const k=p.age/.88,a=p.x+cos(p.yaw)*k*p.side*.48,b=p.z-sin(p.yaw)*k*p.side*.48
    obj.position.set(a,waterY(a,b,t)+.042,b)
    obj.rotation.z=p.yaw+p.side*1.44+p.age*.32
    obj.scale.setScalar(Math.sin(k*PI)**.53*(.12+.18*k))
    obj.updateMatrix();foam.setMatrixAt(count++,obj.matrix)
   }
   foam.count=count;foam.instanceMatrix.needsUpdate=!!count
   spray.count=0
   const r=this.riding
    if(this.active&&r){
       const {x,z,yaw}=r
       const power=Math.min(1,this.speed/5)
    const rows=r?64:18
    for(let i=0;i<rows&&power>.025;i++){
     const side=i%2?1:-1,h=(t*(2.01+(i%7)*.06)+i*.618)%1
     const u=side*((r?.id==='boat'?.48:.21)+power*h*(.4+.2*Math.sin(i)))
     const v=r?.id==='boat'?.89-1.5*h:r?-.2-h*.64:.11+.31*Math.sin(t*4+i)
     obj.position.set(x+u*cos(yaw)+v*sin(yaw),-.096+power*4*h*(1-h)*(.34+.26*sin(i*9)),z-u*sin(yaw)+v*cos(yaw))
     obj.scale.setScalar((.58+power*.57)*(1-h));obj.updateMatrix()
     spray.setMatrixAt(spray.count++,obj.matrix)
    }
    spray.instanceMatrix.needsUpdate=true
   }
  }
 }
 return sea
}
