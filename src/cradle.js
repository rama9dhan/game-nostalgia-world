import { centre,gripRadius } from './grasp.js'
import {slab} from './village.js'
import {Group,MeshBasicMaterial} from 'three'
import { Vector3, Quaternion, MathUtils as M } from 'three'

// The body keeps its authored gait. Resolve a triangle for each arm from the
// actual shoulder, elbow and wrist lengths of the current pose.
function limb(a, b, c,saveShoulder) {
  const collar=new Vector3(),oldAxis=new Vector3(),newAxis=new Vector3()
  const start=new Vector3(), elbow=new Vector3(), end=new Vector3()
  const reach=new Vector3(), hinge=new Vector3(), along=new Vector3()
  const from=new Vector3(), to=new Vector3(), local=new Quaternion(), q=new Quaternion()
  function aim(joint,oldDir,newDir,weight) {
    joint.parent.getWorldQuaternion(local).invert()
    oldDir.applyQuaternion(local).normalize()
    newDir.applyQuaternion(local).normalize()
    q.setFromUnitVectors(oldDir,newDir).multiply(joint.quaternion)
    joint.quaternion.slerp(q,weight)
    joint.updateWorldMatrix(false,false)
  }
  return (target,pole,weight)=>{
    a.getWorldPosition(start)
    b.getWorldPosition(elbow)
    c.getWorldPosition(end)
    const u=start.distanceTo(elbow),v=elbow.distanceTo(end)
    // Let the clavicle reach forward before the elbow locks at full extension.
    if(saveShoulder&&weight===1&&start.distanceTo(target)>u+v-.014){
      const socket=a.parent
      socket.getWorldPosition(collar)
      oldAxis.subVectors(start,collar)
      newAxis.subVectors(target,collar)
      const A=oldAxis.length(),B=newAxis.length()
      const theta=oldAxis.angleTo(newAxis)
      const goal=Math.acos(M.clamp((A*A+B*B-(u+v-.014)**2)/(2*A*B),-1,1))
      if(theta>goal+.0001){
        saveShoulder(socket)
        aim(socket,oldAxis,newAxis,Math.min(.48,theta-goal)/theta)
        a.getWorldPosition(start);b.getWorldPosition(elbow);c.getWorldPosition(end)
      }
    }
    reach.subVectors(target,start)
    const d=M.clamp(reach.length(),Math.abs(u-v)+.001,u+v-.001)
    reach.normalize()
    const h=(d*d+u*u-v*v)/(2*d)
    along.copy(pole).addScaledVector(reach,-pole.dot(reach)).normalize()
    hinge.copy(reach).multiplyScalar(h).addScaledVector(along,Math.sqrt(Math.max(0,u*u-h*h)))
    aim(a,from.subVectors(elbow,start),to.copy(hinge),weight)
    b.getWorldPosition(elbow)
    c.getWorldPosition(end)
    aim(b,from.subVectors(end,elbow),to.subVectors(target,elbow),weight)
  }
}

export function cradle(root,joints) {
  const bone=k=>joints[k].bone
  const hips=bone('Hips'), anchor=new Vector3(), shoulders=new Vector3(), point=new Vector3()
  const target=new Vector3(),pole=new Vector3(),axis=new Vector3(1,0,0)
  const saved=new Set(), hipPos=new Vector3(), delta=new Quaternion()
  const original=new Map(Object.values(joints).map(({bone})=>[bone,new Quaternion()]))
  const fingers=new Vector3(), palm=new Vector3(), wristSpace=new Quaternion(), turn=new Quaternion()
  const arms=['Left','Right'].map((name,i)=>{
    const segments=['Arm','ForeArm','Hand','UpLeg','Leg','Foot'].map(s=>bone(name+s))
    // The shoe sole sits 82 mm below the ankle in the authored neutral mesh.
    const s=i?-1:1
    const sole=new Vector3(.005*s,-.082,.059)
    const hand=segments[2]
    const grip=new Vector3()
    const handRest=new Quaternion().setFromAxisAngle(axis,Math.PI/2+.095)
    const shoeRest=segments[5].getWorldQuaternion(new Quaternion())
    return {segments,hand,sole,grip,handRest,shoeRest,sign:s, footQ:new Quaternion(), shoulder:segments[0],foot:segments[5], pin:new Vector3(),
      arm:limb(...segments.slice(0,3),save),leg:limb(...segments.slice(3))}
  })
  function save(o){
    if (!saved.has(o)) {saved.add(o); original.get(o).copy(o.quaternion)}
  }
  function pitch(o,a){
    save(o)
    const dir=point.copy(axis).applyQuaternion(root.quaternion)
    dir.applyQuaternion(o.parent.getWorldQuaternion(delta).invert())
    o.quaternion.premultiply(delta.setFromAxisAngle(dir,a))
  }
  const endpoint=new Vector3(),offset=new Vector3(),orientation=new Quaternion(),basis=new Quaternion()
  const measured=new Vector3(),check=new Vector3()
  function placeLimb(chain,last,contact,pin,bendDir,q,errors,index){
    if(pin.isVector3)endpoint.copy(pin)
    else pin.getWorldPosition(endpoint)
    target.copy(endpoint).sub(contact)
    chain(target,bendDir,1)
    last.quaternion.copy(last.parent.getWorldQuaternion(delta).invert().multiply(q))
    last.getWorldPosition(measured)
    errors[index]=measured.add(contact).distanceTo(endpoint)
  }
  const across=new Vector3(0,0,1),scale=new Vector3(),handScale=new Vector3()
  const contact=[null,null]
  root.userData.handContact=contact
  const fitted=[0,0],angles=new Quaternion()
  // Fit in the actual world transform, including the independently scaled
  // boat and racing driver. Only radius changes require a new hand mesh.
  function align(side,handle,point,r,rotation,tilt,errors,index){
    const hand=side.hand
    hand.getWorldScale(handScale)
    handle.getWorldScale(scale)
    const radius=Math.round(r*scale.x/handScale.x*100000)/100000
    fitted[side.sign>0?0:1]=radius
    handle.getWorldQuaternion(orientation)
    if(rotation)orientation.multiply(angles.setFromAxisAngle(across,rotation))
    if(tilt!=null)orientation.multiply(angles.setFromAxisAngle(axis,tilt))
    else orientation.multiply(side.handRest)
    offset.copy(centre(side.grip,Math.abs(radius))).multiply(handScale).applyQuaternion(orientation)
    placeLimb(side.arm,hand,offset,point,pole,orientation,errors,index)
    contact[side.sign>0?0:1]=errors[index]
  }
  function pedal(bike){
    const {frame,fork,seat,grips,pedals,bank,crankAngle,speed,errors}=bike
    root.quaternion.copy(frame.quaternion)
    root.updateMatrixWorld(true)
    frame.getWorldQuaternion(basis)
    frame.localToWorld(point.copy(seat))
    const exit=bike.exit||0,cabExit=bike.id==='bajaj',release=cabExit?M.smoothstep(exit,.04,.37):M.smoothstep(exit,.55,.92)
    if(exit){
      const land=bike.landing,shift=cabExit?exit:M.smoothstep(exit,.31,.93)
      point.x=M.lerp(point.x,land.x,shift)
      point.z=M.lerp(point.z,land.z,shift)
    if(cabExit){
      // Pass forward of the closed passenger door, then settle on the seat.
      const aisle=.207*Math.sin(Math.PI*shift)
      point.x+=aisle*Math.sin(frame.rotation.y);point.z+=aisle*Math.cos(frame.rotation.y)
    }
      point.y+=(cabExit?.012:.069)*Math.sin(Math.PI*shift)-.155*shift
    }
    root.position.add(target.copy(point).sub(hips.getWorldPosition(measured)))
    root.updateMatrixWorld(true)
    bike.seatError=hips.getWorldPosition(check).distanceTo(point)
    const weight=bike.powering&&!bike.motor?Math.min(1,speed*.32):0
    // Lean into the reach of the outside grip. The seat remains the fixed pivot.
    const tuck=(bike.id==='bajaj'?.338:bike.motor?.389+1.82*bike.steer*bike.steer:0)*(1-release)
    pitch(bone('Spine'),bike.motor?tuck:.46-.358*bike.rest+.034*weight+.012*Math.sin(crankAngle*2)*weight)
    pitch(bone('Neck'),bike.motor?-.79*tuck:-.31+.21*bike.rest)
    pitch(bone('Head'),-.054)
    const back=bone('Spine2')
    save(back)
    back.rotateZ(bank*.23+.025*weight*Math.sin(crankAngle))
    for(let i=0;i<2;i++){
      const side=arms[i],s=side.sign
      for(const joint of side.segments)save(joint)
      orientation.copy(basis).multiply(side.shoeRest)
      offset.copy(side.sole).applyQuaternion(basis)
      pole.set(.185*s,0,1).applyQuaternion(basis)
      let pin=pedals[i]
      if(exit){
        const land=bike.landing,alpha=cabExit?M.smoothstep(exit,i?.2:.09,i?.88:.79):i?M.smoothstep(exit,.29,.76):M.smoothstep(exit,.01,.31)
        const span=i?-.098:.104,yaw=frame.rotation.y
        pin=pedals[i].getWorldPosition(side.pin)
        check.set(land.x+span*Math.cos(yaw),frame.position.y+.012,land.z-span*Math.sin(yaw))
if(!i&&!cabExit){
          const k=M.smoothstep(exit,.37,.84)
          check.x=M.lerp(frame.position.x+.339*Math.cos(yaw),check.x,k)
          check.z=M.lerp(frame.position.z-.339*Math.sin(yaw),check.z,k)
        }
        pin.lerp(check,alpha)
if(i||cabExit){
          const arc=Math.sin(alpha*Math.PI)
          pin.x+=(cabExit?.107:.21)*arc*Math.sin(yaw);pin.z+=(cabExit?.107:.21)*arc*Math.cos(yaw);pin.y+=(cabExit?.105:.251)*arc
        }
      }else if(!i&&bike.rest>0){
        const r=bike.rest
        pin=pedals[i].getWorldPosition(side.pin).lerp(bike.ground,r)
        pin.y+=.055*Math.sin(Math.PI*r)
        check.set(.075*Math.sin(Math.PI*r),0,0).applyQuaternion(basis)
        pin.add(check)
        turn.setFromAxisAngle(up,frame.rotation.y)
        turn.slerp(basis,1-r)
        orientation.copy(turn).multiply(side.shoeRest)
        offset.copy(side.sole).applyQuaternion(turn)
      }
      placeLimb(side.leg,side.foot,offset,pin,pole,orientation,errors,i)
      pole.set(.95*s,-.83,-.54).applyQuaternion(basis)
      if(release>0){
        grips[i].getWorldPosition(target)
        root.localToWorld(check.set(s*.204,.625,.071))
        side.arm(target.lerp(check,release),pole,1)
      }else align(side,fork,grips[i],bike.id==='bajaj'?gripRadius.bajaj:bike.motor?gripRadius.vespa:gripRadius.bike,0,null,errors,i+2)
    }
  }
  const up=new Vector3(0,1,0)
  function skate(board){
    const {deck,phase:p,push,errors}=board
    // Contact phase is the middle of the stride. Recover above the rear truck.
    const press=M.smoothstep(p,.023,.25)*(1-M.smoothstep(p,.66,.99))*push
    const transfer=M.smoothstep(press,0,.59)
    const down=M.smoothstep(press,.52,1)
    const preload=Math.sin(Math.PI*M.smoothstep(p,0,.21))*push
    const settle=Math.sin(Math.PI*M.smoothstep(p,.72,1))*push
    const sweep=M.smoothstep(p,.21,.7)
    const stride=.17-.39*sweep
    deck.getWorldQuaternion(basis)
    root.quaternion.copy(basis).multiply(turn.setFromAxisAngle(up,.84-.47*press))
    root.updateMatrixWorld(true)
    // Body rises by 55 mm at rest. Foot pins stay independent, in the deck frame.
    const gripY=board.top+.0013
    deck.localToWorld(point.set(.004+.061*transfer,.698-.167*press-.034*preload-.014*settle-.012*Math.abs(board.turn||0),.026+.016*press))
    root.position.add(target.copy(point).sub(hips.getWorldPosition(measured)))
    root.updateMatrixWorld(true)
    for(const [i,side] of arms.entries()){
      for(let j=3;j<6;j++)save(side.segments[j])
      const foot=side.pin
      if(i)foot.set(-.016,gripY,.152)
      else{
        // Lift and clear the rail laterally before lowering the pushing foot.
        foot.set(.013+.232*transfer,gripY-(gripY-.009)*down+.048*Math.sin(Math.PI*press),M.lerp(-.152,stride,down))
        if(p>.7)foot.y+=.061*push*Math.sin(Math.PI*(p-.7)/.3)
      }
      deck.localToWorld(foot)
      if(!i&&down)foot.y=M.lerp(foot.y,Math.max(foot.y,deck.position.y+.004),down)
      turn.copy(basis).multiply(delta.setFromAxisAngle(up,i?.46:1.16-1.12*transfer))
      offset.set(.005*side.sign,-.082,.021).applyQuaternion(turn)
      orientation.copy(turn).multiply(side.shoeRest)
      pole.set(i?.17:.61,0,1).applyQuaternion(basis)
      placeLimb(side.leg,side.foot,offset,foot,pole,orientation,errors,i)
    }
    for(const side of arms){
      const arm=side.segments[0],fore=side.segments[1]
      save(arm);save(fore)
      arm.rotateZ(side.sign*(.09+.22*press))
      arm.rotateX(side.sign*.24*press)
      fore.rotateX(-.09-.15*press)
    }
    board.contact=press
  }
  const verticalGrip=new Quaternion(),yawGrip=new Quaternion()
  function launchPose(f){
    // Keep both ankle pins in the actor frame while the pelvis drops.
    const u=f.press*(1-f.weight)
    for(const side of arms){
      side.foot.getWorldPosition(side.pin)
      side.foot.getWorldQuaternion(side.footQ)
    }
    hips.position.y-=.096*u
    hips.position.z-=.042*u
    for(const side of arms){
      for(let j=3;j<6;j++)save(side.segments[j])
      side.leg(side.pin,pole.set(.16*side.sign,0,1).applyQuaternion(root.quaternion),1)
      side.foot.quaternion.copy(side.foot.parent.getWorldQuaternion(delta).invert().multiply(side.footQ))
    }
  }
  function straddle(f){
    const shaft=f.broom,u=f.straddle
    shaft.getWorldQuaternion(basis)
    root.quaternion.copy(basis)
    root.updateMatrixWorld(true)
    shaft.localToWorld(point.set(0,.191,.001))
    hips.getWorldPosition(measured)
    root.position.add(target.copy(point).sub(measured).multiplyScalar(u))
    root.updateMatrixWorld(true)
    f.seatError=hips.getWorldPosition(check).distanceTo(point)
    pitch(hips,.342*u)
    const lean=u*(.596+.115*f.lean)
    pitch(bone('Spine'),lean)
    pitch(bone('Neck'),-.68*(lean+.342*u)-f.pitch*.34)
    pitch(bone('Head'),-.17*lean)
    for(let i=0;i<2;i++){
      const side=arms[i],s=side.sign
      for(const j of side.segments)save(j)
      // Ankles trail behind the bent knees. Keep both shins clear of the pole.
      side.foot.getWorldPosition(measured)
      shaft.localToWorld(side.pin.set(.143*s,-.281+.046*f.lag,-.043-.126*f.lag+.021*s))
      side.pin.lerp(measured,1-u)
      pole.set(s*.71,-.13,1).applyQuaternion(basis)
      side.leg(side.pin,pole,1)
      orientation.copy(basis).multiply(turn.setFromAxisAngle(axis,(.59+.31*f.lag)*u)).multiply(side.shoeRest)
      side.foot.quaternion.copy(side.foot.parent.getWorldQuaternion(delta).invert().multiply(orientation))
      // Turn the grip axis onto local Z. The spacing leaves room for both thumbs.
      const z=i?.281:.182
      shaft.localToWorld(side.pin.set(0,0,z))
      pole.set(s*.85,-.63,-.47).applyQuaternion(basis)
      const r=.024
      side.hand.getWorldScale(handScale)
      const radius=Math.round(r/handScale.x*1e5)/1e5
      yawGrip.setFromAxisAngle(up,s*Math.PI/2)
      verticalGrip.setFromAxisAngle(axis,Math.PI*.91)
      orientation.copy(basis).multiply(yawGrip).multiply(verticalGrip)
      offset.copy(centre(side.grip,radius)).multiply(handScale).applyQuaternion(orientation)
      if(u<.999){
        const reach=M.smoothstep(u,.19,.98)
        side.arm(target.copy(side.pin).sub(offset),pole,reach)
        turn.copy(side.hand.parent.getWorldQuaternion(delta)).invert().multiply(orientation)
        side.hand.quaternion.slerp(turn,reach)
        if(u>.94)fitted[i]=radius
      }else{
        fitted[i]=radius
        placeLimb(side.arm,side.hand,offset,side.pin,pole,orientation,f.errors,i)
        contact[i]=f.errors[i]
      }
    }
  }
  const device=new Group()
  root.add(device)
  slab(device,0x153c47,0,0,0,.15,.079,.012,.006)
  slab(device,new MeshBasicMaterial({color:0x90deed}),0,0,-.006,.141,.069,.002)
  slab(device,0x142226,.018,.018,.007,.026,.026,.004)
  slab(device,0x6299a5,.018,.018,.010,.013,.013,.002)
  device.visible=false
  const boatError=[0,0]
  // The toy powers use only the right arm. The opposite side stays on the
  // authored idle/walk/run clip, independent of the two-hand carry solver.
  const sight=new Vector3(),direction=new Vector3()
  let tracking=false
  function pointHand(goal,weight,dt,above=false){
    const side=arms[1],hand=side.hand
    save(side.shoulder);save(side.segments[1]);save(hand)
    side.shoulder.getWorldPosition(shoulders)
    delta.copy(root.quaternion).invert()
    sight.subVectors(goal,shoulders).applyQuaternion(delta)
    // A nearby target may be beside or behind the player. Keep the elbow
    // outside the ribs, with forward reach inside the measured 303 mm arm.
    const az=M.clamp(Math.atan2(sight.x,Math.max(.16,sight.z)),-.85,.59)
    const elevation=M.clamp(Math.atan2(sight.y,Math.max(.32,Math.hypot(sight.x,sight.z))),above?-.74:-1.28,.56)
    sight.set(Math.sin(az)*Math.cos(elevation),Math.sin(elevation),Math.cos(az)*Math.cos(elevation))
    if(!tracking)direction.copy(sight)
    else direction.lerp(sight,1-Math.exp(-22*dt)).normalize()
    tracking=true
    target.copy(direction).multiplyScalar(.272)
target.x-=above?.105:.02
    target.applyQuaternion(root.quaternion).add(shoulders)
    pole.set(-.55,-.97,-.16).applyQuaternion(root.quaternion)
    side.arm(target,pole,weight)
    hand.parent.getWorldQuaternion(wristSpace).invert()
    // Local +Z is the palm normal. Open fingers point up relative to the shot.
    orientation.copy(root.quaternion).multiply(turn.setFromAxisAngle(up,Math.atan2(direction.x,direction.z)))
    orientation.multiply(turn.setFromAxisAngle(axis,.1745-Math.asin(M.clamp(direction.y,-1,1))))
    hand.quaternion.slerp(orientation.premultiply(wristSpace),weight)
    if(weight>.12) fitted[1]=.5
  }
  let phone=0
  let loaded=false,energy=0,phase=0,delay=0
  return {
    anchor,
    reset(){this.restore();tracking=false;device.visible=false;phone=energy=phase=delay=0;fitted.fill(0);contact.fill(null)},
    restore(){
      if (!loaded) return
      hips.position.copy(hipPos)
      for(const o of saved)o.quaternion.copy(original.get(o))
      saved.clear()
      loaded=false
    },
    update(state,dt,speed){
      state.fitted=fitted;fitted.fill(0);contact.fill(null)
      if(!state.torch)tracking=false
      if(state.flight){
        const f=state.flight
        loaded=true;hipPos.copy(hips.position);device.visible=false;phone=0
        if(f.broom)straddle(f)
        else if(f.press>.00001&&f.weight<1)launchPose(f)
      if(state.torch&&state.torchTarget){
       fitted[1]=0;contact[1]=null
       pointHand(state.torchTarget,state.torch,dt,true)
      }
        return
      }
      if(state.water==='swim'&&!state.phone&&state.depth>.2){
        loaded=true;hipPos.copy(hips.position);device.visible=false;phone=0
        // A trailing underwater pull, a bent high elbow on recovery, then
        // a reach ahead of the shoulder. At rest both hands sweep outwards.
        const f=state.swimming,weight=M.smoothstep(state.depth,.2,.82)
        for(const side of arms){
          const s=side.sign
          for(let j=0;j<3;j++)save(side.segments[j])
          const p=-state.stroke+(s>0?0:Math.PI)
          const a=p+.14*Math.sin(2*p),sweep=Math.sin(a),reach=Math.cos(a)
          const over=Math.max(0,sweep)
          side.shoulder.getWorldPosition(target)
          root.worldToLocal(target)
          target.x+=s*M.lerp(.214+.075*reach,.064+.175*over,f)
          target.y=M.lerp(state.waterLevel-.046+.047*sweep,state.waterLevel+.265*sweep-.011,f)
          target.z+=M.lerp(.141+.14*sweep,.394*reach,f)
          root.localToWorld(target)
          pole.set(s*(.77+.25*over),M.lerp(-.62,.06+over,f),-.38)
          pole.applyQuaternion(root.quaternion)
          side.arm(target,pole,weight)
        }
        return
      }
      if(state.wheel||state.drive&&state.handle||state.plantWeight>.001||state.water==='boat'){
        phone=0;device.visible=false;loaded=true;hipPos.copy(hips.position)
        for(const side of arms){
          if(state.plant&&side.sign>0)continue
          const s=side.sign
          for(let j=0;j<3;j++)save(side.segments[j])
          if(state.handle){
           const h=state.handle
           const cab=state.bajaj
           h.localToWorld(state.wheel?side.pin.set(.184*s,.833,.118):cab?side.pin.set(.226*s,0,0):side.pin.set(.249*s,.015,-.02))
           pole.set(s*.61,-.65,-.36).applyQuaternion(root.quaternion)
           if(state.wheel)align(side,h,side.pin,gripRadius.wheel,0,null,boatError,s>0?0:1)
           else if(cab)align(side,h,side.pin,gripRadius.bajaj,0,null,boatError,s>0?0:1)
           else align(side,h,side.pin,gripRadius.boat,-s*Math.PI/2,Math.PI/2,boatError,s>0?0:1)
           continue
          }
          if(state.plant)target.copy(state.plant)
          else root.localToWorld(target.set(.23*s,.926,.34))
          pole.set(s*.61,-.65,-.36).applyQuaternion(root.quaternion)
          side.arm(target,pole,state.plant?state.plantWeight:1)
        }
        return
      }
      if(state.board){
        device.visible=false;phone=0;loaded=true;hipPos.copy(hips.position)
        skate(state.board)
        return
      }
      if(state.cycle){
        phone=0;device.visible=false;loaded=true
        hipPos.copy(hips.position)
        pedal(state.cycle)
        return
      }
    if(state.receiver){
      loaded=true;hipPos.copy(hips.position);device.visible=false;phone=0
      const arm=arms[1],r=state.receiver,k=state.pickupPhone
      save(arm.hand);save(arm.shoulder);save(arm.segments[1])
      pole.set(-.53,-1,-.12).applyQuaternion(root.quaternion)
      r.localToWorld(arm.pin.set(0,-.023,0))
      // Match the fingers to the physical diameter before bringing the receiver to the ear.
      if(k>.77){
        align(arm,r,arm.pin,.024/.773,Math.PI/2,Math.PI,boatError,1)
      }else arm.arm(arm.pin,pole,M.smoothstep(k,0,.46))
      return
    }
      phone=M.damp(phone,state.phone?1:0,8,dt)
      device.visible=phone>.02&&!state.selfie
      if(state.torch&&state.torchTarget){
        device.visible=false;phone=0;loaded=true;hipPos.copy(hips.position)
        pointHand(state.torchTarget,state.torch,dt)
        return
      }
      const {bend=0,settle=0}=state
      const grip=Math.max(state.grip||0,phone,state.drive?1:0,state.pet?M.smoothstep(bend,.04,.61):0)
      if (grip<.001 && bend<.001) {energy=0;return}
      loaded=true
      hipPos.copy(hips.position)
      energy=M.damp(energy,Math.min(1,speed/5.2),9,dt)
      phase+=dt*(3+energy*14)
      if (bend>.001) {
        for (const side of arms)side.foot.getWorldPosition(side.pin)
        hips.position.y-=.244*bend
        hips.position.z-=.062*bend
        pitch(bone('Spine'),.79*bend)
        pitch(bone('Neck'),-.49*bend)
        for(const side of arms){
          const n=side.sign>0?'Left':'Right'
          save(bone(n+'UpLeg'));save(bone(n+'Leg'))
          const foot=side.foot, orientation=foot.getWorldQuaternion(side.footQ)
          save(foot)
          side.leg(side.pin,pole.set(side.sign*.27,0,1).applyQuaternion(root.quaternion),1)
          foot.quaternion.copy(foot.parent.getWorldQuaternion(delta).invert().multiply(orientation))
        }
      }
      if(state.wild==='hen')pitch(bone('Spine'),.104*grip)
      pitch(bone('Head'),.14*grip+.065*Math.cos(phase*.48)*grip)
      if (grip<.001)return
      arms[0].shoulder.getWorldPosition(shoulders)
      shoulders.lerp(arms[1].shoulder.getWorldPosition(point),.5)
      root.worldToLocal(shoulders)
      // Let the bundle trail the hips slightly. Most vertical travel comes
      // straight from the shoulders and is shared by both wrists and the cat.
      delay=M.damp(delay,shoulders.y,17,dt)
      if(delay<.4)delay=shoulders.y
      anchor.set(shoulders.x*.55+.009*energy*Math.sin(phase),
        shoulders.y-.081-.148*bend+settle+.24*(delay-shoulders.y),
        shoulders.z+.236+.014*bend+.006*energy*Math.cos(phase))
if(state.wild==='crab')anchor.set(shoulders.x*.5,shoulders.y-.215-.115*bend,shoulders.z+.23)
      if(state.wild==='hen')anchor.set(shoulders.x*.35,shoulders.y-.213+.16*(delay-shoulders.y)-.117*bend,shoulders.z+.229+.005*Math.cos(phase)*energy)
      if(state.wild==='bird')anchor.set(-.194,.935,.294)
      if(state.catCam)anchor.set(.153,shoulders.y-.093+.004*Math.sin(phase),shoulders.z+.294)
      if(device.visible){
       device.position.set(-.14*(1-phone),.55+.366*phone,.119+.166*phone+.055*Math.sin(phone*Math.PI))
       device.rotation.set(-.13,.21*(1-phone),-.54*(1-phone))
       if(!state.catCam)anchor.copy(device.position)
      }
      root.localToWorld(anchor)
      for (const side of arms) {
        const s=side.sign,n=s>0?'Left':'Right'
        save(bone(n+'Arm'));save(bone(n+'ForeArm'))
        if((state.selfie&&!state.catCam||state.pet||state.wild==='bird')&&s>0)continue
      const carryCat=state.grip>.035&&!state.item&&!state.wild&&!state.phone&&!state.catCam&&!state.drive&&!state.pat
const cupped=carryCat||state.wild==='crab'
target.set(s*.124,-.099+(s>0?.011:0),.019-s*.008)
if(carryCat)target.set(s*(s>0?.133:.111),s>0?-.071:-.112,s>0?.018:-.019)
if(state.wild==='crab')target.set(s*.094,-.009,.018)
        if(state.wild==='hen')target.set(s*.112,.069,.016)
        if(state.wild==='bird')target.set(.034,-.044,-.073)
        if(device.visible)target.set(s*.107,-.033,-.046)
        target.applyQuaternion(root.quaternion).add(anchor)
        if(state.catCam&&s>0)root.localToWorld(target.set(.178,shoulders.y-.252,.331))
        if(state.selfie&&s<0)root.localToWorld(target.set(-.178,shoulders.y-.418,-.053))
        else if(state.catCam&&s<0)root.localToWorld(target.set(-.161,.95,.309))
        if(state.drive){
          target.set(s*.219,.926,.316+s*.047*state.drive.turn)
          root.localToWorld(target)
        }
        if(state.pat){
          target.set(-.025,.051+.008*Math.cos(state.pet*20),-.155+.039*Math.sin(state.pet*19))
            .applyQuaternion(root.quaternion).add(state.pat)
        }
        pole.set(s*(cupped?.69:.51),cupped?-.67:-.86,cupped?-1.03:-.64).applyQuaternion(root.quaternion)
        if(device.visible&&(!state.catCam||s<0)){
          save(side.hand)
          device.localToWorld(side.pin.set(.075*s,0,0))
          align(side,device,side.pin,-.006,-s*Math.PI/2,Math.PI/2,boatError,s>0?0:1)
          continue
        }
        side.arm(target,pole,grip)
        // Rest-space axes fitted to the outer finger vertices on each hand.
        // Curl the hands toward one another underneath the ribcage and hips.
        const hand=bone(n+'Hand')
        save(hand)
        hand.parent.getWorldQuaternion(wristSpace).invert()
if(cupped){
       orientation.copy(root.quaternion).multiply(delta.setFromAxisAngle(up,s*(Math.PI*.5+.15)))
       orientation.multiply(turn.setFromAxisAngle(axis,-Math.PI*.5+(carryCat&&s>0?.61:.22)))
       hand.quaternion.slerp(orientation.premultiply(wristSpace),grip)
       fitted[s>0?0:1]=.4
       continue
      }
        fingers.set(-s*.094,.955,.282).normalize().applyQuaternion(hand.quaternion)
        palm.set(-s*.98,.074,.36)
        if(state.selfie&&s<0)palm.set(-.036,-1,-.102)
        if(state.wild==='hen')palm.set(-s*.94,-.185,.62)
        if(device.visible)palm.set(-s*.64,.24,.68)
        if(state.catCam&&s>0)palm.set(-.93,.04,.32)
        if(state.drive||state.pat||state.wild==='bird')palm.set(.09,state.pat?-.39:.16,1)
        palm.normalize().applyQuaternion(root.quaternion).applyQuaternion(wristSpace)
        turn.setFromUnitVectors(fingers,palm).multiply(hand.quaternion)
        hand.quaternion.slerp(turn,grip)
      }
    }
  }
}
