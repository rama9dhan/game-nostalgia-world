import { cradle } from './cradle.js'
import * as T from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { shadow } from './art.js'
import { playerAsset } from './playerAsset.js'
import { dress } from './playerWardrobe.js'
export { preloadPlayer } from './playerAsset.js'

const { clamp, damp, smoothstep } = T.MathUtils
const FADE_SECONDS = .18

function locomotion(model, clips) {
  const mixer = new T.AnimationMixer(model)
  const actions = ['Idle', 'Walking', 'Running'].map(name =>
    mixer.clipAction(T.AnimationClip.findByName(clips, name)))
  const [idle, walk, run] = actions
  const clip=clips.find(c=>/^jump$/i.test(c.name))
  const jump=clip?mixer.clipAction(clip):null
  if(jump){jump.setLoop(T.LoopOnce,1);jump.clampWhenFinished=true;actions.push(jump)}
  const from = [1, 0, 0, 0]
  let current = idle, elapsed = FADE_SECONDS
  idle.play()
  mixer.update(0)
  return {
    update(speed, dt, phase) {
      // Hysteresis avoids repeatedly changing gait near the joystick boundary.
      const next = jump&&phase!=null ? jump : speed < (current === idle ? .18 : .10) ? idle :
        speed > (current === run ? 3.12 : 3.48) ? run : walk
      if (current !== next) {
        // Crossfade from the actual mix, even when the previous fade is interrupted
        // by a quick tap of Shift or a reversal. The weights always sum to one.
        for (let i = 0; i < actions.length; i++) {
          const action = actions[i]
          from[i] = action.isRunning() ? action.getEffectiveWeight() : 0
        }
        if (!next.isRunning()) {
          next.reset()
          if (current !== jump && next!==jump && current !== idle && next !== idle) {
            next.time = current.time / current.getClip().duration * next.getClip().duration
          }
          next.play()
        }
        current = next
        elapsed = 0
      }
      if (elapsed < FADE_SECONDS) {
        elapsed = Math.min(FADE_SECONDS, elapsed + dt)
        const k = smoothstep(elapsed, 0, FADE_SECONDS)
        for (let i = 0; i < actions.length; i++) {
          const action = actions[i]
          if (!action.isRunning()) continue
          action.setEffectiveWeight(from[i] * (1 - k) + (action === current ? k : 0))
          if (k === 1 && action !== current) action.stop()
        }
      }
      walk.timeScale = clamp(speed / 1.65, .53, 1.72)
      run.timeScale = clamp(speed / 3.3, .86, 1.58)
      if(jump&&next===jump){
        jump.timeScale=0
        jump.time=clip.duration*Math.min(.997,phase)
      }
      mixer.update(dt)
      return current.getClip().name
    },
    dispose() {
      mixer.stopAllAction()
      mixer.uncacheRoot(model)
    },
  }
}

// Convert pose offsets from the actor's front (+Z) into each joint's local
// space. The imported armature has mirrored shoulder and leg axes.
function gestures(model) {
  const joints = {}
  const delta = new T.Quaternion(), angles = new T.Euler()
  model.updateMatrixWorld(true)
  model.traverse(o => {
    if (!o.isBone) return
    const name = o.name.replace(/^mixamorig/, '')
    const basis = o.parent.getWorldQuaternion(new T.Quaternion())
    joints[name] = { bone: o, basis, inv: basis.clone().invert(), saved: o.quaternion.clone() }
  })
  const head=joints.Head
  // The base is fitted to the actual crown of the bind mesh. Store its
  // tangent frame in bone space so head tilts move the whole toy together.
  head.crown=head.bone.worldToLocal(new T.Vector3(0,1.365,.013))
  head.crownBasis=head.bone.getWorldQuaternion(new T.Quaternion()).invert()
  head.eyes=head.bone.worldToLocal(new T.Vector3(0,1.151,.086))
  const edited = []
  function tilt(name, x, y, z) {
    const joint = joints[name]
    if(!joint)return
    if(!edited.includes(joint)){joint.saved.copy(joint.bone.quaternion);edited.push(joint)}
    delta.setFromEuler(angles.set(x, y, z))
    delta.premultiply(joint.inv).multiply(joint.basis)
    joint.bone.quaternion.premultiply(delta)
  }
  let life=0,sway=0,look=0,spring=0,lastPace=0
  let hello = 2, sit = 0, gaze = 0, hold = 0
  return {
    joints,
    greet() { if (hello > .8) hello = 0 },
    restore() {
      // The mixer may reuse unchanged channels, so clear each additive gesture.
      for (const j of edited) j.bone.quaternion.copy(j.saved)
      edited.length = 0
    },
    apply(state, dt) {
      hello += dt
      life+=dt
      const pace=state.speed||0
      const resting=!state.cycle&&!state.torch&&!state.sit&&!state.skate&&!state.water&&!state.vault&&!state.grip&&!state.phone
      const beat=Math.sin(life*2.27+.21*Math.sin(.73*life))
      const shift=Math.sin(1.36*life)*Math.cos(.55*life)
      sway=damp(sway,resting?1-smoothstep(pace,.22,2):0,6,dt)
      look=damp(look,state.mood==='curious'?.105:state.selfie?-.062:state.grip?.059:0,5.4,dt)
      spring=(spring+(pace-lastPace)*.012)*Math.exp(-8*dt)
      lastPace=pace
      if(!state.water&&!state.skate&&!state.sit){
       if(sway>.002){
        tilt('Spine2',-.013*sway*beat,.017*sway*shift,-.029*sway*shift)
        tilt('RightArm',.036*sway*shift,0,.022*sway*beat)
        tilt('LeftForeArm',-.045*sway*(1+Math.sin(life*1.75)),0,.017*sway*shift)
       }
       tilt('Spine',sway*.017*beat+spring,sway*.031*shift,sway*.024*shift)
       tilt('Neck',.55*look-.55*spring,.087*sway*Math.sin(.82*life+.8),-.018*sway*shift)
       tilt('Head',.41*look+.014*Math.sin(life*2.42),.03*Math.sin(1.11*life),.031*Math.sin(1.26*life+.73))
      }
      gaze = damp(gaze, (state.lookAt || 0) * .28, 6, dt)
      sit = damp(sit, state.sit ? 1 : 0, 14, dt)
      hold = damp(hold, state.item ? 1 : 0, 12, dt)
      const wave = smoothstep(hello, 0, .25) * (1 - smoothstep(hello, .75, 1.1))
      if (Math.abs(gaze) > .001 || wave) tilt('Head', -.04 * wave, gaze, -.065 * wave)
      if (!state.pet && wave) tilt('Spine', (state.stoop || 0) * .52, .125 * wave, 0)
      if (hold > .002) {
        for (const side of ['Left', 'Right']) {
          tilt(side + 'Arm', -.69 * hold, 0, 0)
          tilt(side + 'ForeArm', -1.12 * hold, 0, 0)
        }
      } else if (state.pet > 0) {
        const pat = Math.sin(Math.PI*state.pet/.95)
        tilt('Spine',.19*pat,0,0)
        tilt('RightArm',-.87*pat+.12*Math.sin(19*state.pet)*pat,0,0)
        tilt('RightForeArm',-.48*pat,0,0)
      } else if (wave) {
        tilt('LeftArm', -.36 * wave, 0, 1.56 * wave)
        tilt('LeftForeArm', -.18 * wave, 0, (1.23 + .34 * Math.sin(hello * 17)) * wave)
        tilt('LeftHand', 0, 1.28 * wave, .23 * Math.sin(hello * 17) * wave)
      }
      if(state.skate){
        const f=state.skate, push=state.kickOff
        tilt('Spine',(.17+.19*push)*f,-.23*f,.058*state.carve)
        tilt('Neck',-.12*f,-.19*f,0)
        for(const side of ['Left','Right']){
          const k=side==='Left'?1:-1
          tilt(side+'Arm',(-.045+k*.28*push)*f,0,k*(.105+.115*push+.05*Math.sin(state.carve))*f)
          tilt(side+'ForeArm',-.19*f,0,k*.055*f)
        }
      }
      if(state.vault){
        const f=state.vault
        tilt('Spine',.43*f,-.27*f,.24*f)
        tilt('Head',-.27*f,.24*f,0)
        tilt('RightUpLeg',-.68*f,0,.26*f)
        tilt('LeftLeg',.57*f,0,0)
        tilt('LeftArm',-.39*f,0,-.31*f)
      }
      if(state.flight){
        const {weight:f,lean,bank,press,lag}=state.flight
        const beat=Math.sin(life*2.62)
        tilt('Hips',.18*f+.9*lean,bank*.17,-bank)
        tilt('Spine',.06*f+.27*press-.05*beat*f,0,-bank*.19)
        tilt('Neck',-.12*f-.39*lean-.19*press,0,bank*.46)
        tilt('Head',-.048*f-.24*lean+.047*beat*f,0,bank*.11)
        for(const [side,s] of [['Left',1],['Right',-1]]){
          const wave=Math.sin(life*2.62+s*.92)
          tilt(side+'UpLeg',-.64*press+f*(-.32+.16*wave+.106*s)+.32*lag,0,s*.16*f)
          tilt(side+'Leg',1.19*press+f*(.81+.26*Math.sin(life*2.62+s*.92-.66)-s*.23)-.23*lag,0,0)
          tilt(side+'Foot',-.42*press+(.3+.2*Math.sin(life*2.62-1.74+s))*f,0,.072*s*f)
          tilt(side+'Arm',.53*press+.19*f+.63*lag,.1*s*f,s*(.56*f+.18*wave*f+.46*lean)+.44*bank)
          tilt(side+'ForeArm',-.3*f-.143*wave*f,0,s*.16*f)
          tilt(side+'Hand',.24*lag,0,s*.13*Math.sin(life*2.62+s-.8)*f)
        }
      }
      if(state.dive){
        const {swimming:e,stroke:p,dive}=state
        const drive=.57+.43*e,spread=.5+.5*Math.cos(p-.44)
        tilt('Hips',.48+.81*e+dive.pitch,.065*Math.sin(p),-dive.bank)
        tilt('Spine',.097-.045*Math.cos(p),.06*Math.sin(p),-.051*Math.sin(p))
        tilt('Neck',-.24-.44*e,0,dive.bank*.55)
        tilt('Head',-.137-.18*e,.133*Math.sin(p*.5),0)
        for(const [side,s] of [['Left',1],['Right',-1]]){
          const kick=s*Math.sin(p*2.32),sweep=.5+.5*Math.sin(p)
          tilt(side+'Shoulder',-.17*sweep,0,.18*s*spread)
          tilt(side+'Arm',-.6-drive*(.43+1.64*sweep),.29*s*(1-sweep),s*(.42+.94*spread))
          tilt(side+'ForeArm',-.44-.79*(1-sweep),0,-.55*s*spread)
          tilt(side+'Hand',-.4*Math.sin(p-.55),0,s*.22)
          tilt(side+'UpLeg',-.23+.23*e+.35*kick*drive,0,s*.12)
          tilt(side+'Leg',.54-.29*e-.215*s*Math.sin(p*2.32-.87),0,0)
          tilt(side+'Foot',.44+.179*s*Math.sin(p*2.32-1.1),0,0)
        }
      }else if(state.water){
        const f=state.depth,p=state.stroke
        const swim=state.water==='swim',boat=state.water==='boat'
        const effort=state.swimming,breath=state.inhale
        if(swim){
          const roll=Math.sin(p-.54)*effort*f
          tilt('Hips',(.067+.792*effort)*f,.14*roll,-.113*roll)
          tilt('Spine',(.13+.123*effort)*f,.32*roll,-.083*roll)
          tilt('Neck',(-.17-.42*effort)*f,-.23*roll+.35*breath,.095*roll)
          tilt('Head',(-.095-.16*effort-.12*breath)*f,.33*breath,.08*breath)
        }else{
          tilt('Spine',.2,boat?0:-.51,boat?-.32*state.lean:state.lean)
          tilt('Neck',-.13,boat?0:-.44,0)
        }
        for(const s of [-1,1]){
          const side=s>0?'Left':'Right',beat=s*Math.sin(p)
          if(swim){
            const phase=p+(s>0?0:Math.PI)
            const sweep=phase+.22*Math.sin(phase-.41)-.065*Math.sin(phase*2-.52),stroke=Math.sin(sweep),recover=Math.cos(sweep)
            const catchUp=T.MathUtils.smoothstep(recover,-.24,.95)*effort,scull=1-effort
            const kick=s*Math.sin(p*2-.17)*(.48+.52*effort)
            tilt(side+'Shoulder',-.12*f*stroke*effort,.09*f*recover*effort,s*.17*f*catchUp)
            tilt(side+'Arm',f*(-.83-.54*effort-(.22+1.21*effort)*stroke),-.34*f*recover,s*f*(.61+.34*scull+(.27+.81*effort)*recover))
            tilt(side+'ForeArm',-f*(.41+.26*scull+.67*catchUp+.28*Math.sin(sweep-.92)),0,-s*.23*f*recover)
            tilt(side+'Hand',-.19*f*Math.sin(phase-1.25),0,.097*beat*f)
            tilt(side+'UpLeg',f*(-.33+.24*effort+.31*kick),0,s*f*(.13-.05*effort))
            tilt(side+'Leg',f*(.48-.19*effort-.22*s*Math.sin(p*2-.84)*(.55+.45*effort)),0,0)
            tilt(side+'Foot',f*(.28+.16*s*Math.sin(p*2-1.15)),0,0)
          }else{
            tilt(side+'Arm',boat?-1.12:-.46,0,s*(boat?.21:1.11+.079*beat))
            tilt(side+'ForeArm',boat?-.58:-.36,0,0)
            tilt(side+'UpLeg',boat?-1.21:-.44,0,s*(boat?.43:.34))
            tilt(side+'Leg',boat?1.53:.74,0,0)
          }
        }
      }
      if(state.torch&&joints.RightShoulder)tilt('RightShoulder',-.075,.27,-.14)
      if(!state.clipJump&&(state.air||state.press||state.jumpPhase!=null)){
        const p=state.jumpPhase,air=state.air||0,press=state.press||0
        const lead=p==null?0:Math.sin(Math.PI*smoothstep(p,.12,.85))
        const spring=p==null?0:Math.sin(Math.PI*smoothstep(p,.14,.41))
        const follow=p==null?0:Math.sin(Math.PI*smoothstep(p,.74,1))
        tilt('Spine',.26*press-.09*spring+.11*follow,lead*.075,0)
        tilt('Head',-.10*press-.08*spring,.04*lead,0)
        for(const side of ['Left','Right']){
          const s=side==='Left'?1:-1,flex=air*.47+press*.46
          tilt(side+'UpLeg',-flex-.31*lead*s,0,0)
          tilt(side+'Leg',flex*1.64-.16*lead*s,0,0)
          tilt(side+'Foot',.32*air-.25*press,0,0)
          if(!state.grip&&!state.skate&&!state.torch){
           tilt(side+'Arm',.57*press-.73*air-.4*spring+.16*follow,0,s*(.47*air+.11*press))
           tilt(side+'ForeArm',-.31*lead-.15*follow,0,0)
          }
        }
      }
      if (sit > .002) {
        for (const side of ['Left','Right']) {
          tilt(side+'UpLeg', (state.groundSit?-1.65:-1.41)*sit, 0, 0)
          tilt(side+'Leg', (state.groundSit?.16:1.42)*sit, 0, 0)
        }
      } else if (state.kick) {
        const u=state.kickPhase
        const prep=smoothstep(u,0,.268)*(1-smoothstep(u,.27,.44))
        const contact=smoothstep(u,.265,.474)*(1-smoothstep(u,.49,.968))
        const drag=smoothstep(u,.13,.32)*(1-smoothstep(u,.325,.452))
        const balance=Math.sin(Math.PI*u)
        tilt('LeftUpLeg',.63*prep-1.24*contact,0,.067*balance)
        tilt('LeftLeg',.91*drag+.16*contact,0,0)
        tilt('LeftFoot',.34*prep-.15*contact,0,0)
        tilt('Spine',.22*prep-.148*contact,.43*(prep-contact),-.144*balance)
        tilt('Neck',-.12*prep,-.24*(prep-contact),.085*balance)
        tilt('RightArm',.48*(prep-contact),0,-.91*balance)
        tilt('LeftArm',-.58*(prep-contact),0,.58*balance)
        tilt('RightForeArm',-.61*balance,0,0)
      }
    },
  }
}

export function playerActor(parent, config) {
  const asset = playerAsset()
  const root = new T.Group()
  root.name = 'Player'
  parent.add(root)
  const model = clone(asset.scene)
  root.add(model)
  model.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false})
  const contact = shadow(root, 0, 0, .74, .49, .019)
  const costume = dress(model, config)
  const pose = gestures(model)
  const support = cradle(root,pose.joints)
  const gait = locomotion(model, asset.animations)
  return {
    root,contact,
    joints: pose.joints,view:costume.view,
    anchor: support.anchor,
    greet: pose.greet,
    animate(_t, dt, speed, yaw, state = {}) {
      if(root.userData.riding&&!state.cycle||root.userData.inBoat&&!state.hull)root.rotation.set(0,yaw,0,'YXZ')
      root.userData.inBoat=!!state.hull
      if(state.hull)root.quaternion.copy(state.hull.quaternion)
      else if (!state.cycle&&Number.isFinite(yaw)) {
        const turn = yaw - root.rotation.y
        root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-17 * dt))
      }
      root.userData.riding = !!state.cycle
      root.userData.board=!!state.skate
      root.userData.speed=speed
      const pace = state.flight||state.depth>.36 || state.water==='boat'||state.water==='surf'||state.cycle || state.skate || state.sit || state.bike || !Number.isFinite(speed) ? 0 : speed
      support.restore()
      pose.restore()
      root.userData.gait = gait.update(pace,dt,state.jumpPhase)
      state.clipJump=root.userData.gait.toLowerCase()==='jump'
      if(!state.cycle) pose.apply(state, dt)
      support.update(state,dt,pace)
      costume.react(_t,state,pace,dt)
      costume.light(state.night || 0)
    },
    dispose() {
      gait.dispose()
      contact.geometry.dispose()
      costume.dispose()
      model.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose() })
    },
  }
}
