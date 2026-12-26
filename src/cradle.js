import { Vector3, Quaternion, MathUtils as M } from 'three'

// The body keeps its authored gait. Resolve a triangle for each arm from the
// actual shoulder, elbow and wrist lengths of the current pose.
function limb(a, b, c) {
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
    return {sign:i?-1:1, footQ:new Quaternion(), shoulder:segments[0],foot:segments[5], pin:new Vector3(),
      arm:limb(...segments.slice(0,3)),leg:limb(...segments.slice(3))}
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
  let loaded=false,energy=0,phase=0,delay=0
  return {
    anchor,
    restore(){
      if (!loaded) return
      hips.position.copy(hipPos)
      for(const o of saved)o.quaternion.copy(original.get(o))
      saved.clear()
      loaded=false
    },
    update(state,dt,speed){
      const {grip=0,bend=0,settle=0}=state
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
        shoulders.y-.267-.119*bend+settle+.24*(delay-shoulders.y),
        shoulders.z+.204+.014*bend+.006*energy*Math.cos(phase))
      root.localToWorld(anchor)
      for (const side of arms) {
        const s=side.sign,n=s>0?'Left':'Right'
        save(bone(n+'Arm'));save(bone(n+'ForeArm'))
        target.set(s*.119,.079+(s>0?.012:0),-.012-s*.023).applyQuaternion(root.quaternion).add(anchor)
        pole.set(s*.51,-.86,-.64).applyQuaternion(root.quaternion)
        side.arm(target,pole,grip)
        // Rest-space axes fitted to the outer finger vertices on each hand.
        // Curl the hands toward one another underneath the ribcage and hips.
        const hand=bone(n+'Hand')
        save(hand)
        hand.parent.getWorldQuaternion(wristSpace).invert()
        fingers.set(-s*.094,.955,.282).normalize().applyQuaternion(hand.quaternion)
        palm.set(-s*.74,.24,.61).normalize().applyQuaternion(root.quaternion).applyQuaternion(wristSpace)
        turn.setFromUnitVectors(fingers,palm).multiply(hand.quaternion)
        hand.quaternion.slerp(turn,grip)
      }
    }
  }
}
