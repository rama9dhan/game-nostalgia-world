import * as T from 'three'
import { group, box, paint as texture, hoop, ball, pole, bake, shadow } from './art.js'

const {sin,cos,atan2,hypot,abs,PI}=Math
const {clamp,damp}=T.MathUtils
const R=.269, half=.438, crankY=.274, throwRadius=.106
const paint=0x098d88, dark=0x1b2934, gold=0xffb738, steel=0xd2dcda, cream=0xffefc8, leather=0x8c402b
function ring(parent,color,y,z,r,width){
 const m=hoop(parent,color,0,y,z,r,width,true)
 m.rotation.y=PI/2
 return m
}
function wheel(parent,z){
 const g=group(parent,0,R,z)
 ring(g,dark,0,0,R-.026,.026)
 ring(g,cream,0,0,R-.035,.025)
 ring(g,steel,0,0,R-.06,.009)
 pole(g,dark,[-.045,0,0],[.045,0,0],.043)
 for(let i=0;i<18;i++){
  const a=i*PI/9
  pole(g,steel,[i%2?.018:-.018,0,0],[0,.21*cos(a),.21*sin(a)],.004)
  if(i%9===0)box(g,gold,0,.165*cos(a),0,.017,.025,.056,.35)
 }
 bake(g)
 return g
}
export function bicycle(parent,floorY,free){
 const frame=group(parent),body=group(frame),fork=group(frame,0,0,.316)
 frame.userData.environment=true
 const drive=group(frame,0,crankY,-.034),pedals=[],grips=[]
 const rear=wheel(frame,-half),front=wheel(fork,half-.316)
 const axle=[0,crankY,-.034],seat=[0,.592,-.15],stem=[0,.589,.316]
 frame.visible=false
 // Enamel frame, contrasting head tube, leather saddle and brass bell.
 pole(body,paint,axle,seat,.044)
 pole(body,paint,axle,[0,.491,.316],.052)
 pole(body,paint,[0,.381,-.076],[0,.543,.316],.036)
 pole(body,gold,[0,.56,.316],stem,.053)
 pole(body,cream,[0,.548,.316],[0,.5,.316],.048)
 pole(body,steel,seat,[0,.65,-.163],.029)
 ball(body,dark,0,.626,-.166,.165,.046,.215)
 ball(body,leather,0,.637,-.17,.177,.048,.22,18)
 ball(body,leather,0,.638,-.091,.081,.038,.127)
 box(body,0xd53930,0,.59,-.213,.068,.034,.02,.22)
 for(const s of [1,-1]){
  const hub=[.041*s,R,-half]
  pole(body,paint,hub,[s*.025,crankY,-.035],.021)
  pole(body,paint,hub,[s*.015,.54,-.14],.021)
  pole(fork,paint,[s*.044,R,half-.316],[0,.517,0],.028)
  pole(fork,steel,[0,.82,-.01],[s*.148,.902,-.085],.022)
  pole(fork,leather,[s*.132,.914,-.123],[s*.251,.914,-.123],.034)
  pole(fork,gold,[s*.132,.914,-.123],[s*.143,.914,-.123],.037)
  pole(fork,steel,[s*.148,.902,-.085],[s*.148,.914,-.123],.023)
  grips.push(group(fork,s*.199,.914,-.123))
  pole(body,dark,[-.056,R+s*.039,-half],[-.056,crankY+s*.079,-.034],.009)
  pole(drive,steel,[s*.072,0,0],[s*.083,s*throwRadius,0],.019)
  pole(drive,dark,[s*.08,s*throwRadius,0],[s*.154,s*throwRadius,0],.018)
  const pedal=group(drive,s*.153,s*throwRadius,0)
  box(pedal,dark,0,0,0,.11,.022,.086,.18)
  for(const u of [1,-1])box(pedal,gold,0,0,u*.043,.074,.013,.004)
  bake(pedal)
  pedals.push(group(pedal,0,.011,0))
 }
 pole(drive,steel,[-.084,0,0],[.084,0,0],.036)
 ring(drive,steel,0,0,.076,.009).position.x=-.054
 for(let j=0;j<4;j++)pole(drive,steel,[-.054,0,0],[-.054,.078*sin(j*PI/2),.078*cos(j*PI/2)],.012)
 ring(body,dark,R,-half,.037,.01).position.x=-.054
 pole(fork,steel,[0,.587,0],[0,.825,-.01],.031)
 pole(fork,dark,[0,.688,0],[0,.688,.092],.079)
 pole(fork,cream,[0,.688,.091],[0,.688,.105],.066)
 ball(fork,gold,.115,.924,-.079,.056,.041,.056)
 for(const g of [drive,body,fork])bake(g)
 return chassis(parent,floorY,free,{frame,fork,pedals,grips,rear,front,drive,R,half,motor:false})
}
export function chassis(parent,floorY,free,{frame,fork,pedals,grips,rear,front,drive,R,half,motor}){
 // Material-only lamp and soft light pool keep the number of scene lights constant.
 const lampTex=texture(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#fff2b9ff');g.addColorStop(.4,'#ffda8685');g.addColorStop(1,'#ffc65700')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const glow=new T.Sprite(new T.SpriteMaterial({map:lampTex,blending:T.AdditiveBlending,depthWrite:false}))
 glow.position.set(0,motor?.964:.688,motor?-.008:.112);glow.scale.setScalar(.29);fork.add(glow)
 const pool=new T.Mesh(new T.PlaneGeometry(1.48,2.36),new T.MeshBasicMaterial({
  map:lampTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false
 }))
 pool.visible=false;parent.add(pool)
 const shade=shadow(parent,0,0,.61,1.43,.01)
 shade.visible=false
 const bike={
  id:motor?"vespa":"bike",motor,frame,fork,pedals,grips,mounted:false,speed:0,brake:false,crankAngle:0,roll:0,steer:0,bank:0,
  driven:0,travel:0,bells:0,powering:false,errors:[0,0,0,0],seatError:0,
  rest:0,ground:new T.Vector3(),
  park({x,z,yaw}){
   bike.set(false)
   frame.visible=shade.visible=true
   bike.bank=bike.id==='bajaj'?0:-.089
   bike.place(x,z,yaw)
  },
  seat:motor?new T.Vector3(0,.777,-.136):new T.Vector3(0,.739,-.16),
  set(on){
   bike.mounted=frame.visible=shade.visible=on
   bike.speed=bike.steer=bike.bank=0
   bike.brake=bike.powering=false
   pool.visible=false
   if(on){bike.crankAngle=bike.roll=bike.travel=bike.driven=0}
  },
  drive(x,z,yaw,dx,dz,dt){
   const effort=hypot(dx,dz)
   const da=effort?atan2(dx,dz)-yaw:0
   const turn=atan2(sin(da),cos(da))
   const angular=clamp(turn*6,-3.6,3.6)
   const heading=yaw+angular*dt
   bike.steer=damp(bike.steer,clamp(angular*.115,-.35,.35),11,dt)
   bike.bank=damp(bike.bank,-angular*(bike.id==='bajaj'?.006:.047)*Math.min(1,bike.speed/3),7,dt)
   bike.powering=!bike.brake&&effort>.001&&abs(turn)<1.17
   const target=bike.powering?Math.min(motor?8.3:5.85,effort*(motor?2.26:1.59))*Math.max(.4,cos(turn)):0
   const decel=bike.brake?12.5:effort?6.3:1.74
   bike.speed+=clamp(target-bike.speed,-decel*dt,4.6*dt)
   const u=sin(heading),v=cos(heading),step=bike.speed*dt
   let a=x+u*step,b=z+v*step
   const r=bike.id==='bajaj'?.91:motor?.53:.465
   function clear(h,k){
    if(!free(h,k)||!free(h+u*r,k+v*r)||!free(h-u*r,k-v*r))return false
    if(bike.id==='bajaj')for(const f of [-1,0,1])for(const l of [-.49,.49])if(!free(h+u*r*f+v*l,k+v*r*f-u*l))return false
    return true
   }
   if(!clear(a,b)){
    // Slide along an obstacle. If the rear wheel was parked against it,
    // allow a slow roll away while the bars pivot.
    if(clear(a,z))b=z
    else if(clear(x,b))a=x
    else if(effort&&!bike.brake&&!clear(x,z)){
     const n=Math.min(1.56,effort)*dt/effort
     a=x+dx*n;b=z+dz*n
     if(!free(a,b)||!free(a+dx*.16/effort,b+dz*.16/effort)){a=x;b=z}
    }else {a=x;b=z}
    bike.speed=Math.min(bike.speed,hypot(a-x,b-z)/dt)
   }
   const distance=hypot(a-x,b-z,floorY(a,b)-floorY(x,z))
   bike.travel+=distance
   bike.roll+=distance/R
   if(bike.powering){bike.driven+=distance;bike.crankAngle+=distance/R}
   return [a,b,heading]
  },
  settle(dt){
   if(motor)return
   const a=bike.rest=damp(bike.rest,bike.speed<.09?1:0,10,dt)
   bike.seat.set( .036*a,.739-.118*a,-.16+.159*a)
   bike.bank=bike.bank*(1-a)-.052*a
  },
  place(x,z,yaw,night=0){
   fork.rotation.y=bike.steer
   rear.rotation.x=front.rotation.x=bike.roll
   if(!motor)drive.rotation.x=bike.crankAngle
   // Counter-rotate each pedal so the platform stays level in the frame.
   if(!motor)for(const top of pedals)top.parent.rotation.x=-bike.crankAngle
   const dx=sin(yaw)*half,dz=cos(yaw)*half
   const back=floorY(x-dx,z-dz), ahead=floorY(x+dx,z+dz)
   const pitch=-atan2(ahead-back,half*2)
   frame.rotation.set(pitch,yaw,bike.bank,'YXZ')
   frame.position.set(x,(ahead+back)/2,z)
   // Sample both tyre arcs, including the steered front wheel, on the walkable mesh.
   let lift=-Infinity
   frame.updateMatrixWorld(true)
   for(const wheel of [rear,front]){
    center.setFromMatrixPosition(wheel.matrixWorld)
    const a=yaw+(wheel===front?bike.steer:0)
    for(let i=-4;i<=4;i++){
     const d=i*.048
     const h=floorY(center.x+d*sin(a),center.z+d*cos(a))
     lift=Math.max(lift,h+Math.sqrt(R*R-d*d)-center.y)
    }
   }
   frame.position.y+=lift+.002
   bike.ground.set(x+.175*cos(yaw)+.051*sin(yaw),0,z-.175*sin(yaw)+.051*cos(yaw))
   bike.ground.y=floorY(bike.ground.x,bike.ground.z)+.003
   shade.position.set(x,floorY(x,z)+.012,z)
   shade.rotation.set(pitch-PI/2,yaw,0,'YXZ')
   const lamp=T.MathUtils.smoothstep(night,.13,.88)
   pool.visible=glow.visible=lamp>.01
   if(pool.visible){
    const a=yaw+bike.steer,u=sin(a),v=cos(a)
    const x1=x+1.52*u,z1=z+1.52*v
    const slope=atan2(floorY(x1+.55*u,z1+.55*v)-floorY(x1-.55*u,z1-.55*v),1.1)
    pool.position.set(x1,floorY(x1,z1)+.029,z1)
    pool.rotation.set(-PI/2-slope,a,0,'YXZ')
    pool.material.opacity=lamp*.46;glow.material.opacity=lamp*.86
   }
   frame.updateMatrixWorld(true)
  },
  stats(){
   return {id:bike.id,rest:bike.rest,ground:bike.ground.y,speed:bike.speed,power:bike.powering,brake:bike.brake,steer:bike.steer,bank:bike.bank,lamp:pool.visible,
    spin:bike.hubs?.map(w=>w.rotation.x),crank:bike.crankAngle,roll:bike.roll,travel:bike.travel,driven:bike.driven,radius:R,bells:bike.bells,
    error:[...bike.errors],seat:bike.seatError,height:frame.position.y,pitch:frame.rotation.x,
    wheels:[rear,front].map(w=>{center.setFromMatrixPosition(w.matrixWorld);return center.y-R-floorY(center.x,center.z)})}
  }
 }
 const center=new T.Vector3()
 return bike
}
