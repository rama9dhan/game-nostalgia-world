import {Vector3 as V,MathUtils as M} from 'three'
import {groundMotion,cast,clear,inside,cover,spawns,radius} from './floorplan.js'

export const names=['KAMU','BIMA','RARA','GALIH','DITO','SINTA','BAGUS','NANDA']
export const arsenal=[
 {id:'karet_gun',name:'Tembakan Kayu Karet Gelang',short:'Karet Gelang',ammo:24,delay:.107,reload:1.12,speed:50,damage:14},
 {id:'pletokan_bambu',name:'Pletokan Bambu Tempur',short:'Pletokan Bambu',ammo:18,delay:.49,reload:1.34,speed:43,damage:20}
]
export const skills=['Lontaran Karet Turbo','Perisai Penggaris Mika','Badai Pusaran Kertas & Karet']
export const cooldown=[3.6,10,23],duration=210,winAt=15
export const forward=(yaw,pitch=0)=>new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
export const right=yaw=>new V(Math.cos(yaw),0,Math.sin(yaw))
const angle=(x)=>Math.atan2(Math.sin(x),Math.cos(x))
const unit=new V(),tmp=new V()
function steer(p,to){
 const d=to.clone().sub(p)
 return d.length()<.36?d.set(0,0,0):d.normalize()
}
// Pick the exposed side of a cover object opposite an opponent. If a direct
// route is blocked, pass above the stack or around a pillar via an open lane.
function route(a,to){
 if(clear(a.p,to,radius))return to
 let best=null,cost=Infinity
 const p=a.p
 for(const x of [p.x,0,-8,8,-12.8,12.8])for(const z of [p.z,to.z,0,-13,13])for(const y of [p.y,8.15,2.5]){
  const q=new V(x,y,z)
  if(q.distanceToSquared(p)<.7||!clear(p,q,radius))continue
  const c=q.distanceTo(p)+q.distanceTo(to)*1.25+(clear(q,to,radius)?0:10)
  if(c<cost){cost=c;best=q}
 }
 return best||new V(0,8,0)
}
export function barrierHit(w,p,dir,length){
 const side=dir.dot(w.n)
 if(side>=-.0001)return Infinity
 const t=tmp.subVectors(w.p,p).dot(w.n)/side
 if(t<0||t>length)return Infinity
 tmp.copy(p).addScaledVector(dir,t).sub(w.p)
 return Math.abs(tmp.dot(w.r))<2.85&&Math.abs(tmp.dot(w.up))<1.68?t:Infinity
}
export class Duel{
 constructor(kind,emit=()=>{},random=Math.random){
  this.emit=emit;this.random=random;this.score=[0,0];this.time=0;this.end=false
  this.pickups=[-1,1].map(s=>({p:new V(12.98*s,5.97,9*s),wait:0}))
  this.shots=[];this.walls=[];this.storms=[]
  this.units=names.map((name,i)=>{
   const a={i,name,team:i>>2,kind:i?i%2:kind,p:new V(),v:new V(),wish:new V(),kills:0,deaths:0,damage:0,blocks:0,landed:0,fired:0}
   this.spawn(a,true)
   return a
  })
  this.me=this.units[0]
 }
 spawn(a,start=false){
  if(a.i===0&&this.nextKind!=null)a.kind=this.nextKind
  const f=this.random
  let best=spawns[a.i],score=-1
  if(!start)for(const p of spawns.slice(a.team*4,a.team*4+4)){
   const d=Math.min(...this.units.filter(b=>b!==a&&!b.dead).map(b=>b.p.distanceTo(p)*(a.team===b.team?3:1)))
   if(d>score){score=d;best=p}
  }
  a.p.copy(best);a.v.setScalar(0);a.wish.setScalar(0)
  Object.assign(a,{hurtAt:-Infinity,hp:100,ammo:arsenal[a.kind].ammo,dead:0,inv:start?.45:1.65,yaw:a.team?Math.PI:0,pitch:0,
   grace:.09,grounded:true,jumpBuffer:0,dash:0,delay:0,reload:0,burst:0,recoil:0,glow:0,roll:0,think:0,patrol:0,dodge:0,duck:0,
   enemy:null,goal:null,dashDir:new V(),evade:new V(),cd:a.i?[1+f()*5,3+f()*13,12+f()*24]:[0,0,0]})
  if(!start)this.emit('spawn',a)
 }
 reload(a){
  if(a.dead||a.reload||a.ammo===arsenal[a.kind].ammo)return
  a.burst=0;a.reload=arsenal[a.kind].reload;this.emit('reload',a)
 }
 skill(a,i){
  if(a.dead||this.end||a.cd[i]>0||i<0||i>2)return false
  const n=forward(a.yaw,a.pitch),r=right(a.yaw)
  const available=cast(a.p,n,2.4,.16)
  if(i===0){
   a.dash=.214
   a.dashDir.copy(a.wish.lengthSq()>.03?a.wish:n).normalize()
  }else if(i===1){
   if(available<.62)return false
   const p=a.p.clone().addScaledVector(n,Math.min(2.12,available-.1))
   this.walls.push({p,n,r,up:r.clone().cross(n),owner:a,life:4.35,flash:0,spark:new V()})
  }else{
   const dir=forward(a.yaw)
   this.storms.push({p:a.p.clone(),owner:a,dir,life:5.5,age:0,stopped:false})
  }
  a.cd[i]=cooldown[i]*(a.i?1.45:1)
  this.emit(['dash','shield','vortex'][i],a)
  return true
 }
 fire(a,d){
  if(this.end||a.dead||a.reload||a.delay>0||!a.ammo)return
  const g=arsenal[a.kind]
  if(a.kind&&!a.burst)a.burst=3
  a.delay=a.kind&&--a.burst>0?.092:g.delay
  a.ammo--;a.fired++;a.recoil=1
  const spread=a.i?.025:.003
  const v=d.clone().add(new V(this.random()-.5,this.random()-.5,this.random()-.5).multiplyScalar(spread)).normalize()
  const p=a.p.clone().addScaledVector(v,.54)
  this.shots.push({p,v,owner:a,kind:a.kind,life:1.42,mult:a.i?.45:1,reflected:false,color:a.fired%4})
  this.emit('fire',a)
  if(!a.ammo)this.reload(a)
 }
 hit(a,by,amount,how){
  if(a.inv>0||a.dead||this.end)return
  const damage=Math.min(a.hp,amount)
  a.hurtAt=this.time;a.hp-=damage;by.damage+=damage;a.glow=.18
  this.emit('hit',a,by,damage,how)
  if(a.hp>0)return
  by.kills++;a.deaths++;a.dead=3.25;this.score[by.team]++
  this.emit('out',a,by,how)
  if(this.score[by.team]>=winAt)this.end=true
 }
 bullets(dt){
  for(let i=this.shots.length-1;i>=0;i--){
   const b=this.shots[i],d=b.v,g=arsenal[b.kind]
   const length=g.speed*dt
   let limit=cast(b.p,d,length,.046),hit=null
   for(const a of this.units){
    if(a.team===b.owner.team||a.dead)continue
    const t=M.clamp(tmp.subVectors(a.p,b.p).dot(d),0,limit)
    const dist=tmp.addScaledVector(d,-t).lengthSq()
    if(dist<.69**2){
     limit=Math.max(0,t-Math.sqrt(.69**2-dist));hit=a
    }
   }
   let wall=null
   for(const w of this.walls){
    if(w.owner.team===b.owner.team)continue
    const t=barrierHit(w,b.p,d,limit)
    if(t<=limit){wall=w;limit=t}
   }
   b.p.addScaledVector(d,limit);b.life-=dt
   if(wall){
    wall.flash=.36;wall.owner.blocks++;wall.spark.copy(b.p).sub(wall.p)
    this.emit('block',b.p,wall.owner)
    if(!b.reflected){
     b.reflected=true;b.owner=wall.owner;b.mult*=.58
     d.reflect(wall.n);b.p.addScaledVector(d,.05)
     continue
    }
   }else if(hit){
    if(b.owner===this.me)this.me.landed++
    this.hit(hit,b.owner,Math.round(g.damage*b.mult),b.reflected?'shield':g.id)
   }
   if(wall||hit||limit<length||b.life<=0){
    this.shots.splice(i,1)
    if(b.life>0&&!wall)this.emit('impact',b.p,!!hit,g.id)
   }
  }
 }
 fields(dt){
  for(const w of this.walls){w.life-=dt;w.flash=Math.max(0,w.flash-dt)}
  for(const s of this.storms){
   s.age+=dt;s.life-=dt
   if(!s.stopped){
    const len=dt*(s.age<1.55?9.6:3.4)
    const step=cast(s.p,s.dir,len,.82)
    s.p.addScaledVector(s.dir,step)
    if(step<len)s.stopped=true
   }
   for(const a of this.units){
    if(a.team===s.owner.team||a.dead)continue
    const pull=tmp.subVectors(s.p,a.p)
    const d=Math.hypot(pull.x,pull.z)
    if(d>4.65||Math.abs(pull.y)>4.5||!clear(s.p,a.p))continue
    const force=(1-d/5.2)
    const x=pull.x,z=pull.z
    pull.set(x-.77*z,Math.max(.55,1.95+pull.y*.66),z+.77*x).normalize()
    a.v.addScaledVector(pull,dt*force*108)
    this.hit(a,s.owner,dt*(10+force*22),'vortex')
   }
  }
  this.storms=this.storms.filter(s=>s.life>0)
  this.walls=this.walls.filter(s=>s.life>0)
 }
 bot(a,dt){
  const rand=this.random
  a.think-=dt;a.patrol-=dt
  if(a.think<=0){
   a.think=.2+rand()*.13
   let low=Infinity
   for(const b of this.units){
    if(b.dead||a.team===b.team)continue
    const d=b.p.distanceTo(a.p)+(clear(a.p,b.p)?0:16)+(b===a.enemy?-3:0)+b.hp*.028
    if(d<low){low=d;a.enemy=b}
   }
   if(!a.enemy||a.enemy.dead)return
   const b=a.enemy,see=clear(a.p,b.p),dist=b.p.distanceTo(a.p)
   if(a.patrol<=0||!a.goal||a.goal.distanceToSquared(a.p)<1){
    a.patrol=1.55+rand()*1.36
    const seekCover=(a.hp<43||a.reload>0)&&rand()<.7
    if(seekCover){
     const block=cover.reduce((p,c)=>a.p.distanceToSquared(c)<a.p.distanceToSquared(p)?c:p)
     a.goal=block.clone().addScaledVector(steer(b.p,block).setY(0).normalize(),2.7)
    }else{
     const side=rand()>.5?1:-1
     const dest=steer(b.p,a.p).multiplyScalar(6+rand()*5)
     a.goal=new V(b.p.x+dest.x+side*dest.z*.77,rand()<.54?1.5+rand()*2.45:6.55+rand()*3.6,b.p.z+dest.z-side*dest.x*.77)
    }
    a.goal.clamp(new V(-13,1,-19),new V(13,10.5,19))
    if(inside(a.goal))a.goal.y=8.4
   }
   if(a.hp<49){
    const med=this.pickups.find(o=>!o.wait&&a.p.distanceTo(o.p)<13)
    if(med)a.goal=med.p
   }
   const side=a.p.x<0?-1:1, end=a.p.z<0?-1:1
   const climb=a.p.y<5.46&&(a.hp<49||a.i%3===0||b.p.y>5.4)
   const atRamp=Math.abs(a.p.x-side*8.1)<.56&&Math.abs(a.p.z)>7
   const point=climb?(atRamp?new V(side*8.1,a.p.y,end*18.4):new V(side*8.1,a.p.y,end*7.3)):
    a.p.y>5.4&&a.hp<49?new V(side*12.8,a.p.y,Math.abs(a.p.x)<11.9?end*18.2:side*9):
    route(a,new V(a.goal.x,a.p.y,a.goal.z))
   a.wish.copy(steer(a.p,point)).setY(0).normalize()
   if(!a.dodge){
    for(const shot of this.shots){
     if(shot.owner.team===a.team)continue
     const ray=tmp.subVectors(a.p,shot.p),d=ray.dot(shot.v)
     if(d>.1&&d<15&&ray.addScaledVector(shot.v,-d).length()<1.1){
      a.evade.copy(right(a.yaw)).multiplyScalar(rand()<.5?1:-1).setY(rand()-.4);a.dodge=.43
      if(!a.cd[0]&&rand()<.28){a.wish.copy(a.evade);this.skill(a,0)}
      break
     }
    }
   }
   if(see&&dist<14&&a.glow>0&&!a.cd[1])this.skill(a,1)
   if(see&&dist<17&&!a.cd[2]&&rand()<.22)this.skill(a,2)
   if(!see&&a.ammo<6)this.reload(a)
  }
  const b=a.enemy
  if(!b||b.dead)return
  const aim=tmp.subVectors(b.p,a.p)
  const distance=aim.length()
  aim.addScaledVector(b.v,distance*.014).normalize()
  const yaw=Math.atan2(aim.x,-aim.z),pitch=Math.asin(aim.y)
  a.yaw+=M.clamp(angle(yaw-a.yaw),-dt*3.6,dt*3.6)
  a.pitch=M.damp(a.pitch,pitch,8,dt)
  if(distance<30&&Math.abs(angle(yaw-a.yaw))<.16&&Math.abs(pitch-a.pitch)<.13&&clear(a.p,b.p)){
   if(!a.delay&&!a.reload&&(a.burst||rand()<dt*3.19)){
    aim.x+=Math.sin(this.time*4+a.i)*.077;aim.y+=Math.cos(this.time*2+a.i)*.061
    this.fire(a,aim.normalize())
    if(!a.burst)a.delay+=rand()*.31
   }
  }
 }
 step(dt,c){
  if(this.end)return
  this.time+=dt
  for(const med of this.pickups)med.wait=Math.max(0,med.wait-dt)
  for(const a of this.units){
   if(a.dead){
    a.dead=Math.max(0,a.dead-dt)
    if(!a.dead)this.spawn(a)
    continue
   }
   for(const k of ['glow','dash','dodge','inv','delay'])a[k]=Math.max(0,a[k]-dt)
   if(a.hp<100){
    if(this.time-a.hurtAt>=5)a.hp=Math.min(100,a.hp+dt*6)
    for(const med of this.pickups)if(!med.wait&&a.p.distanceToSquared(med.p)<1.62&&clear(a.p,med.p)){
     const gain=Math.min(35,100-a.hp)
     med.wait=20;a.hp+=gain;this.emit('heal',a,gain)
     break
    }
   }
   a.cd.forEach((v,i)=>a.cd[i]=Math.max(0,v-dt))
   a.recoil*=Math.exp(-dt*16)
   if(a.reload){
    a.reload=Math.max(0,a.reload-dt)
    if(!a.reload)a.ammo=arsenal[a.kind].ammo
   }
   if(a.i)this.bot(a,dt)
   else{
    a.yaw=c.yaw;a.pitch=c.pitch
    a.wish.copy(forward(a.yaw)).multiplyScalar(c.forward).addScaledVector(right(a.yaw),c.side).setY(0).clampLength(0,1)
    if(c.jump)a.jumpBuffer=.14
    for(const i of c.skills)this.skill(a,i)
    if(c.reload)this.reload(a)
    if(c.fire||a.burst||c.auto&&c.lock)this.fire(a,c.aim||forward(a.yaw,a.pitch))
   }
   const vy=a.v.y
   const wish=a.dash?a.dashDir:a.dodge?a.evade:a.wish
   unit.copy(wish).setY(0).clampLength(0,1).multiplyScalar(a.dash?28:a.i?5.3:c.sprint?10.2:7.5)
   a.v.lerp(unit,a.dash?1:1-Math.exp(-dt*(a.grounded?14:5))).y=vy
   if(a.i&&a.grounded&&wish.lengthSq()>.3&&a.v.lengthSq()<1.1)a.jumpBuffer=.12
   a.roll=M.damp(a.roll,M.clamp(-right(a.yaw).dot(a.v)*.056,-.62,.62),9,dt)
  }
  c.jump=false;c.skills.length=0;c.reload=false
  this.fields(dt)
  for(const a of this.units)if(!a.dead){
   for(const b of this.units)if(a!==b&&!b.dead&&a.p.distanceToSquared(b.p)<2.45){
    const delta=tmp.subVectors(a.p,b.p)
    a.v.addScaledVector(delta.normalize(),dt*36)
   }
   groundMotion(a,dt)
  }
  this.bullets(dt)
  if(this.time>=duration)this.end=true
 }
}
