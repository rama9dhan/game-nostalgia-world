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
  const from = [1, 0, 0]
  let current = idle, elapsed = FADE_SECONDS
  idle.play()
  mixer.update(0)
  return {
    update(speed, dt) {
      // Hysteresis avoids repeatedly changing gait near the joystick boundary.
      const next = speed < (current === idle ? .18 : .10) ? idle :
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
          if (current !== idle && next !== idle) {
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
  const edited = []
  function tilt(name, x, y, z) {
    const joint = joints[name]
    if(!edited.includes(joint)){joint.saved.copy(joint.bone.quaternion);edited.push(joint)}
    delta.setFromEuler(angles.set(x, y, z))
    delta.premultiply(joint.inv).multiply(joint.basis)
    joint.bone.quaternion.premultiply(delta)
  }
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
      gaze = damp(gaze, (state.lookAt || 0) * .28, 6, dt)
      sit = damp(sit, state.sit || state.bike ? 1 : 0, 14, dt)
      hold = damp(hold, state.item || state.bike ? 1 : 0, 12, dt)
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
        tilt('Spine',.094*f,0,.062*state.carve)
        for(const side of ['Left','Right']){
          const k=side==='Left'?1:-1
          tilt(side+'Arm',-.18*f,0,k*(1.04+.19*Math.sin(state.carve))*f)
          tilt(side+'UpLeg',(-.38-k*.31+(k<0?.48*push:0))*f,0,-k*.176*f)
          tilt(side+'Leg',(.48+.2*k)*f,0,0)
          tilt(side+'Foot',-.09*f,k*1.05*f,0)
        }
      }else if(state.motion){
        const f=state.pulse
        for(const side of ['Left','Right']){
          const k=side==='Left'?1:-1
          tilt(side+'Arm',-.18*f,0,k*f*(state.motion==='cheer'?2.28:1.34))
          tilt(side+'ForeArm',-.29*f,0,k*f*.32)
        }
        tilt('Spine',-.16*f,.13*f,0)
        tilt('Head',-.18*f,0,0)
      }
      if(state.air||state.press){
        const flex=state.air*.47+state.press*.33
        for(const side of ['Left','Right']){
         tilt(side+'UpLeg',-flex,0,0);tilt(side+'Leg',flex*1.57,0,0)
         if(!state.grip&&!state.skate)tilt(side+'Arm',-.47*state.air,0,(side==='Left'?1:-1)*flex)
        }
      }
      if (sit > .002) {
        const crank = state.bike ? .34 * Math.sin(state.crank || 0) : 0
        tilt('LeftUpLeg', ((state.groundSit?-1.65:-1.41) + crank) * sit, 0, 0)
        tilt('RightUpLeg', ((state.groundSit?-1.65:-1.41) - crank) * sit, 0, 0)
        tilt('LeftLeg', ((state.groundSit?.16:1.42) - crank) * sit, 0, 0)
        tilt('RightLeg', ((state.groundSit?.16:1.42) + crank) * sit, 0, 0)
      } else if (state.kick) {
        tilt('LeftUpLeg', -1.04 * state.kick, 0, 0)
        tilt('LeftLeg', .19 * state.kick, 0, 0)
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
  const contact = shadow(root, 0, 0, .74, .49, .019)
  const costume = dress(model, config)
  const pose = gestures(model)
  const support = cradle(root,pose.joints)
  const gait = locomotion(model, asset.animations)
  return {
    root,contact,
    joints: pose.joints,
    anchor: support.anchor,
    greet: pose.greet,
    animate(_t, dt, speed, yaw, state = {}) {
      if (Number.isFinite(yaw)) {
        const turn = yaw - root.rotation.y
        root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-17 * dt))
      }
      root.userData.riding = !!state.bike
      const pace = state.skate || state.sit || state.bike || !Number.isFinite(speed) ? 0 : speed
      support.restore()
      pose.restore()
      root.userData.gait = gait.update(pace, dt)
      pose.apply(state, dt)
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
