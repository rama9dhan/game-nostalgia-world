import {flee} from './fire.js'
import * as T from 'three'
import { pi, paint } from './art.js'
import { valid } from './motion.js'
import { kitten } from './cat-models.js'

export function companions(parent, street, onMeow, floorY) {
  const kittenRig = kitten(parent, 'cat-orange', 0)
  const cat = { id: 'cat', kind: 'cat', title: ['Kucing', 'Cat'], start: [1.45, 1.9], rig: kittenRig }
  const items = [cat]

  // Short independent home loops. Keep stable ids for V22 saves.
  const strayDefs = [
    {id:'stray-0',coat:'cat-calico',speed:.87,landmark:'Rumahku',pts:[[-4.48,3.75],[-2.91,4.01],[-2.37,5.16],[-4.51,5.28]]},
    {id:'stray-1',coat:'cat-tuxedo',speed:.93,landmark:'Warung Bu Sari',pts:[[12.12,3.61],[15.49,3.86],[16.12,4.94],[12.22,5.32]]},
    {id:'stray-2',coat:'cat-grey',speed:.84,landmark:'Pos Ronda',pts:[[-15.73,3.91],[-12.66,3.69],[-11.92,4.96],[-14.47,5.19]]},
    {id:'stray-3',coat:'cat-calico',speed:.95,landmark:'SD Nostalgia',pts:[[-13.7,16.44],[-11.55,16.68],[-10.94,17.95],[-14.68,18.21]]},
    {id:'stray-4',coat:'cat-silver',speed:.88,landmark:'Toko Mainan',pts:[[14.65,16.42],[16.55,16.63],[16.68,17.87],[13.26,17.51]]},
    {id:'stray-5',coat:'cat-tuxedo',speed:.91,landmark:'Pasar Malam',pts:[[-3.7,29.98],[-1.53,29.43],[1.33,30.17],[-1.19,30.88]]}
  ]
  const strays = strayDefs.map((d, idx) => {
    const rig = kitten(parent, d.coat, idx + 1)
    const [sx, sz] = d.pts[0]
    return {
      ...d,
      kind: 'pet',
      title: ['Elus kucing', 'Pet cat'],
      rig,
      x: sx,
      z: sz,
      yaw: 0,
      wp: 1,
      pause: (idx * 1.1) % 2.4,

      strayIndex: idx,
    }
  })

  const all = [cat, ...strays]
  const separation=2.51
  // Validate each candidate before committing a step, including restored or dropped cats.
  function clear(o,x,z){
    if(!street.free(x,z))return false
    for(const p of all){
      if(p===o||p===cat&&p.perched||p.active||!Number.isFinite(p.x))continue
      if((p.x-x)**2+(p.z-z)**2<separation*separation)return false
    }
    return true
  }
  function validHome(o,x,z){
    if(o===cat)return true
    return o.pts.some(([a,b])=>(a-x)**2+(b-z)**2<4)
  }
  function resettle(o,x,z){
    if(clear(o,x,z)){o.x=x;o.z=z;return true}
    for(let i=1;i<=320;i++){
      const angle=i*2.399963,r=.29*Math.sqrt(i)
      const a=x+r*Math.sin(angle),b=z+r*Math.cos(angle)
      if(clear(o,a,b)){o.x=a;o.z=b;return true}
    }
    return false
  }
  let planAt=0
  function plan(o,x,z,t){
   if(!street.free(x,z))return []
   if(t<o.failedUntil&&hypot(x-o.failedX,z-o.failedZ)<.6)return []
   const path=street.route(o.x,o.z,{x,z,parking:true})
   if(!path.length){o.failedX=x;o.failedZ=z;o.failedUntil=t+3.6}
   return path
  }
  function roam(o,tx,tz,dt,t){
    if(o.route?.length){
     const [a,b]=o.route[0]
     const rate=step(o,a,b,dt,o.speed||4.6)
     if(hypot(a-o.x,b-o.z)<.077)o.route.shift()
     else if(!rate)o.route=null
     return rate||.01
    }
    const rate=step(o,tx,tz,dt,o.speed||4.6)
    if(rate||hypot(o.x-tx,o.z-tz)<.18)return rate
    if(t<planAt)return .01
    planAt=t+.61
    o.route=plan(o,tx,tz,t)
    return o.route.length?.01:0
  }
  const { sin, cos, hypot, atan2 } = Math
  let petted, held, transfer, petTime = 0
  for (const o of all) {
    o.home = o.start || o.pts[0]
  }
  function restore(data) {
    held = transfer = null
    petTime = 0
    for(const o of all){o.x=o.z=NaN;o.active=false;o.shelter=null}
    for (const o of all) {
      const p = data?.[o.id]
      const use = valid(p) && validHome(o,p.x,p.z) && clear(o,p.x,p.z)
      o.x = use ? p.x : o.home[0]
      o.z = use ? p.z : o.home[1]
      o.yaw = use ? p.yaw : 0
      o.active = !held && !!p?.active
      if (o.active) held = o
      else resettle(o,o.x,o.z)
      o.route=null;o.failedUntil=0
   o.testX=o.x;o.testZ=o.z;o.checkAge=o.hop=0;o.turn=1
      o.from = null
      o.pause = use ? .6 : 0
      o.love = 0
      o.wasNear = false
      o.wp = o.pts && Number.isInteger(p?.wp) && o.pts[p.wp] ? p.wp : 1
    }
  }
  function save() {
    return Object.fromEntries(all.map(o => [o.id, {
      ...(o.shelter?.start||{x:o.x,z:o.z,yaw:o.yaw}), active:o===held, wp:o.wp,
    }]))
  }
  function petStray(o, x, z) {
    if (!all.includes(o) || held || transfer) return
    o.yaw = atan2(x - o.x, z - o.z)
    o.pause = 2.6
    o.love = 2.3
    petted=o
    const a=Math.atan2(o.x-x,o.z-z)
    const xx=x+.54*Math.sin(a),zz=z+.54*Math.cos(a)
    o.come=street.free(xx,zz)?{x:xx,z:zz}:null
    petTime = .95
    onMeow()
  }
  function place(o,x,z,yaw,r) {
    for (const a of [pi/2,-pi/2,0,pi,.75,-.75,2.35,-2.35]) {
      const u = x + sin(yaw + a)*r, v = z + cos(yaw + a)*r
      if (!clear(o,u,v) || !street.free((u+x)/2,(v+z)/2)) continue
      Object.assign(o,{ x:u,z:v,yaw:atan2(x-u,z-v) })
      return true
    }
    return false
  }
  function toggle(o,x,z,yaw) {
    if (!all.includes(o) || (held && held !== o)) return false
    if (transfer && transfer.o!==o) transfer.o.from=null
    if (held) {
      const u=x+.62*sin(yaw),v=z+.62*cos(yaw)
      if(clear(o,u,v))Object.assign(o,{x:u,z:v,yaw:yaw+pi})
      else if(!place(o,x,z,yaw,.59) && !place(o,x,z,yaw,.4) && !resettle(o,x,z))return false
    }
    transfer = {o, age:0, rising:!held, pos:o.rig.root.position.clone(), angle:o.rig.root.rotation.y}
    for(const other of all)other.from=null
    o.from = transfer
    o.active = !o.active
    held = o.active ? o : null
    if(!held)o.route=null
    o.pause = 1.9
    o.love = 1.65
    petTime = 0
    onMeow()
    return true
  }
  function poseBeside(x,z,az) {
    if (held) held.love = 2
    else {
      place(cat,x,z,az,.66)
      cat.yaw = az
      cat.pause = 4
      cat.love = 2
    }
    onMeow()
  }
  function step(o,tx,tz,dt,pace) {
    const dx = tx-o.x, dz = tz-o.z, d = hypot(dx,dz)
    if (d < .08||dt<=0) return 0
    const rate = Math.min(pace, d / dt)
    const u = o.x + dx/d*rate*dt, v = o.z + dz/d*rate*dt
    const a=o.x, b=o.z
  if(clear(o,u,v)){o.x=u;o.z=v}
  else{
    let moved=false
    const len=Math.min(rate*dt,.33),preferred=o.turn||1
    for(let j=0;j<6;j++){
      const sign=j%2?-preferred:preferred,angle=sign*(j<2?.610865:j<4?1.22173:1.72788)
      const rx=(dx*cos(angle)-dz*sin(angle))/d,rz=(dz*cos(angle)+dx*sin(angle))/d
      if(!clear(o,a+rx*len,b+rz*len)||!street.free(a+rx*(len+.1),b+rz*(len+.1)))continue
      o.x=a+rx*len;o.z=b+rz*len;o.turn=sign;moved=true;break
    }
    if(!moved){if(clear(o,u,b))o.x=u;if(clear(o,o.x,v))o.z=v}
  }
    if (hypot(a-o.x,b-o.z)<.0001) return 0
    o.yaw = atan2(o.x-a,o.z-b)
    return rate
  }
  const ease=T.MathUtils.smoothstep
  function state(dt) {
    petTime=Math.max(0,petTime-dt)
    let bend=0,grip=held?1:0,settle=0
    if(transfer){
      const f=transfer
      f.age=Math.min(.92,f.age+dt)
      const u=f.rising ? f.age : .92-f.age
      // Crouch, take the weight, lift in an arc, then settle.
      bend=ease(u,.015,.32)*(1-ease(u,.36,.82))
      grip=ease(u,.075,.31)
      settle=.021*Math.sin(Math.PI*ease(u,.62,.92))
      if(f.age>=.92){f.o.from=transfer=null}
    }else if(petTime>0)bend=.86*Math.sin(Math.PI*petTime/.95)
    if(petTime>0&&petted?.come){
      const u=T.MathUtils.damp(petted.x,petted.come.x,17,dt),v=T.MathUtils.damp(petted.z,petted.come.z,17,dt)
      if(clear(petted,u,v)){petted.x=u;petted.z=v}
    }
    return { cat:!!held, grip, bend, settle, pet:petTime,
      pat:petTime>0&&petted?patPoint.set(petted.x,.283+floorY(petted.x,petted.z),petted.z):null }
  }
  const arc=new T.Vector3(),patPoint=new T.Vector3()
  function update(t,hero,dt,clean,anchor,perched=false) {
    const {x,z}=hero.position, yaw=hero.rotation.y
    for (const o of all) {
      if(o.frozen||perched&&o===cat)continue
      const root = o.rig.root
      const ox=o.x,oz=o.z
      const dist = hypot(o.x-x,o.z-z)
      const pursuing=o===cat&&!o.from&&!o.active
      const fast=pursuing&&(dist>2.5||hero.userData.riding||hero.userData.board||hero.userData.speed>3.25)
      if(pursuing&&dist>1.62)o.pause=0
      o.pause = Math.max(0,o.pause-dt)
      let pace = 0
      if (o.active) {
        o.x=x; o.z=z; o.yaw=yaw
        root.position.copy(anchor)
      } else {
        let repel=null,nearest=3.24
        if(!o.from&&!o.shelter&&o!==cat&&!(petTime>0&&o===petted))for(const other of all){
          if(other===o||other===cat||other.active)continue
          const r=hypot(o.x-other.x,o.z-other.z)
          if(r<nearest){nearest=r;repel=other}
        }
        if(o.shelter){
          pace=flee(o,dt)
          if(!clear(o,o.x,o.z)){o.x=ox;o.z=oz;pace=0}
        }
        else if(repel){
          pace=step(o,2*o.x-repel.x,2*o.z-repel.z,dt,Math.min(3.93,1.4+5*(3.24-nearest)))
          o.route=null
        }
        else if (o===cat) {
    o.checkAge=(o.checkAge||0)+dt
    if(o.checkAge>=2||dist<8){
      if(o.checkAge>=2&&dist>8&&!o.from&&hypot(o.x-o.testX,o.z-o.testZ)<.25){
        o.failedUntil=0;o.route=plan(o,x,z,t)
        if(!o.route?.length||o.recovering){
          const angle=atan2(z-o.z,x-o.x)
          let escaped=false
          for(let j=0;j<17&&!escaped;j++){
            const turn=angle+Math.ceil(j*.5)*(j%2?-1:1)*.36
            const u=o.x+1.07*cos(turn),v=o.z+1.07*sin(turn)
            if(clear(o,u,v)&&street.free((o.x+u)*.5,(o.z+v)*.5)){
              o.hop=.38;o.hx=o.x-u;o.hz=o.z-v;o.x=u;o.z=v;escaped=true
            }
          }
          if(!escaped)place(o,x,z,yaw,1.54)
          o.route=null;o.stuck=0
        }
        o.recovering=true
      }else o.recovering=false
      o.testX=o.x;o.testZ=o.z;o.checkAge=0
    }
          if (!o.from && !street.free(o.x,o.z)) {
            place(o,x,z,yaw,1.04)
          } else if((dist>4.2||o.route?.length||o.stuck>.21)&&!o.from){
            if(o.stuck>.21&&t>(o.plan||0)){
             o.route=plan(o,x,z,t);o.plan=t+1.1;planAt=t+.7;o.stuck=0
            }
            if(o.route?.length&&t>(o.repath||0)){o.route=null;o.repath=t+1.5}
            o.speed=Math.min(11,Math.max(1.24,dist*1.75))
            if(dist<1.12){o.route=null;o.stuck=0}
            else pace=roam(o,x,z,dt,t)
          } else if(hero.userData.riding||hero.userData.board){
            const u=sin(yaw),v=cos(yaw)
            const side=(o.x-x)*v-(o.z-z)*u>=0?1:-1
            pace=step(o,x-1.32*u+.69*side*v,z-1.32*v-.69*side*u,dt,Math.min(6.2,2.55*dist))
          } else if (!o.pause && dist>1.22) {
            pace=step(o,x-.73*sin(yaw)+.42*cos(yaw),z-.73*cos(yaw)-.42*sin(yaw),dt,Math.min(6.4,dist*(fast?2.34:1.06)))
          } else if (!o.pause) o.yaw=atan2(x-o.x,z-o.z)
        } else if (!o.pause) {
          const [tx,tz]=o.pts[o.wp]
          pace=roam(o,tx,tz,dt,t)
          if (!pace || hypot(tx-o.x,tz-o.z)<.16) {
            o.wp=(o.wp+1)%o.pts.length
            o.pause=.63+.39*(o.wp%5);o.route=null
          }
        }
        const ground=floorY(o.x,o.z)
        const adjusted=Math.abs(ground-root.position.y)>.09||o.from?ground:T.MathUtils.damp(root.position.y,ground,39,dt)
        root.position.set(o.x,Math.max(ground,adjusted),o.z)
    if(o.hop>0){o.hop=Math.max(0,o.hop-dt);const u=o.hop/.38;root.position.x+=o.hx*u;root.position.z+=o.hz*u;root.position.y+=.245*sin(pi*u)}
      }
      if (!o.wasNear && dist<1.25 && !o.active) {
        o.wasNear=true; o.love=1.4
        if (o!==cat) onMeow()
      } else if (dist>3) o.wasNear=false
      let contact=o.active
      root.scale.set(1,1,1)
      root.rotation.z=0
      if (o.from) {
        const f=o.from,u=f.rising?f.age:.92-f.age
        const fraction=ease(u,.10,.36)
        const floor=f.rising?f.pos:root.position
        arc.copy(floor).lerp(anchor,fraction)
        arc.y+=.077*Math.sin(pi*fraction)
        root.position.copy(arc)
        const squash=.061*Math.sin(pi*ease(u,.018,.175))-.036*Math.sin(pi*ease(u,.175,.35))
        root.scale.set(1+squash*.5,1-squash,1+squash*.5)
        contact=u>.21
        const start=f.rising?f.angle:o.yaw
        const da=yaw-start
        root.rotation.y=start+atan2(sin(da),cos(da))*ease(u,.04,.33)
      }
      if (contact) root.rotation.z=.027*sin(3.4*t)+.012*sin(t*11)
      const angle=o.yaw-(hero.userData.selfie&&o.active?.43:0)-root.rotation.y
      if(!o.from)root.rotation.y+=atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*17))
      o.rig.shade.visible=!o.active && !o.from
      o.love=Math.max(0,o.love-dt)
      const actual=dt>0?hypot(o.x-ox,o.z-oz)/dt:0
      o.stuck=pursuing&&dist>1.53&&actual<.1?(o.stuck||0)+dt:0
    o.rate=pace>0&&actual<16?actual:0
      o.rig.animate(dt,o.rate>.081&&!o.from,contact,o.rate,true,o.love,fast||actual>2.41||!!o.shelter)
    }
  }
  return {items,strays,cat,all,save,restore,update,toggle,petStray,poseBeside,
    get held(){ return held },
    state,
    get petting(){return petTime>.06},
    get busy(){return transfer && transfer.age<.7},
    dispose(){
      for(const o of all){o.rig.dispose()}
    },
  }
}
