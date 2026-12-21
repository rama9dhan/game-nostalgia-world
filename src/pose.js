// Foot contacts are distance-driven. Hip and knee angles solve the two-link
// leg in the sagittal plane. A separate timed gesture can run over any gait.
import { expression } from './sculpt.js'
import { Vector3, Quaternion, Euler, MathUtils as M } from 'three'
const { damp, clamp, smoothstep } = M
const tau = Math.PI * 2
const ease = (x, a, b) => smoothstep(x, a, b)
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Reusable scratch math objects — zero per-frame allocations in hot animation paths.
const down = new Vector3(0, -1, 0)
const _inv = new Quaternion()
const _q = new Quaternion()
const _r = new Quaternion()
const _qOrient = new Quaternion()
const _axis = new Vector3()
const _bend = new Vector3()
const _upper = new Vector3()
const _lower = new Vector3()
const _target = new Vector3()
const _euler = new Euler()

function solve(j, h, z, pitch) {
  const a = 0.323,
    b = 0.302
  const bend = Math.acos(clamp((h * h + z * z - a * a - b * b) / (2 * a * b), -0.9999, 0.9999))
  j.thigh.rotation.x = -Math.atan2(z, h) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend))
  j.knee.rotation.x = bend
  j.ankle.rotation.x = pitch - j.thigh.rotation.x - bend
}

// Solve the upper arm and forearm in chest space, then orient the palm independently.
function reachTo(j, torso, pelvis, target, orientation, weight) {
  const { s, arm, elbow, hand } = j
  _inv.copy(torso.quaternion).invert()
  _axis.copy(target).sub(pelvis.position).applyQuaternion(_inv).divide(torso.scale)
  _axis.y += 0.7
  _axis.sub(arm.position)
  const d = clamp(_axis.length(), 0.05, 0.43499)
  _axis.normalize()
  const along = (0.24 ** 2 - 0.195 ** 2 + d * d) / (2 * d)
  _bend.set(0.47 * s, -1, -0.32)
  _bend.addScaledVector(_axis, -_bend.dot(_axis)).normalize()
  _upper
    .copy(_bend)
    .multiplyScalar(Math.sqrt(Math.max(0, 0.24 ** 2 - along ** 2)))
    .addScaledVector(_axis, along)
  _lower.copy(_axis).multiplyScalar(d).sub(_upper)
  _q.setFromUnitVectors(down, _upper.normalize())
  _r.setFromUnitVectors(down, _lower.normalize())
  arm.quaternion.slerp(_q, weight)
  elbow.quaternion.slerp(_q.invert().multiply(_r), weight)
  _qOrient.setFromEuler(orientation)
  hand.quaternion.slerp(_r.invert().multiply(_inv).multiply(_qOrient), weight)
}

export function motionRig({ root, pelvis, torso, head, eyes, joints, shade, bag, look, hood, defaultMood = 'neutral', skirt }) {
  let mount = 0,
    hold = 0,
    sit = 0,
    brake = 0,
    phase = 0,
    pace = 0,
    gesture = 10,
    start = 10,
    lastSpeed = 0,
    lean = 0,
    stopLean = 0,
    bagSwing = 0,
    bob = 0
  // Per-character deterministic variation so NPCs never breathe or idle in lockstep
  const seed = Math.abs(look || 0)
  const breathRate = 2.15 + ((seed * 0.37) % 0.65)
  const breathAmp = 0.85 + ((seed * 0.23) % 0.35)
  const idlePhase = seed * 1.93
  return {
    root,
    joints,
    greet() {
      if (gesture > 1.2) gesture = 0
    },
    animate(t, dt, speed, yaw, state = {}) {
      const turn = angle(yaw - root.rotation.y)
      root.rotation.y += turn * (1 - Math.exp(-14 * dt))
      if (speed > 0.15 && lastSpeed <= 0.15) start = 0
      start += dt
      gesture += dt
      const decel = clamp((lastSpeed - speed) * 6, 0, 1)
      brake = damp(brake, decel, 9, dt)
      stopLean = damp(stopLean, clamp((speed - lastSpeed) * 1.4, -0.14, 0.12), 8, dt)
      lastSpeed = speed
      const bike = state.bike,
        carry = !!state.cat && !bike
      root.userData.riding = !!bike
      mount = damp(mount, bike ? 1 : 0, 7, dt)
      const stepOver = Math.sin(mount * Math.PI)
      hold = damp(hold, carry || state.item ? 1 : 0, 12, dt)
      sit = damp(sit, state.sit ? 1 : 0, 9, dt)
      const stoop = state.stoop || 0
      const v = bike ? 0 : Math.min(5.2, speed) / root.scale.x
      pace = damp(pace, v, 13, dt)
      const effort = ease(pace, 0, 1.55),
        run = ease(pace, 2.75, 4.95)
      const length = 1.01 + 0.32 * effort + 1.02 * run
      phase = (phase + (dt * v) / length) % 1
      const contact = 0.565 - 0.215 * run
      const reach = length * contact * 0.5 * effort
      const a = phase * tau
      const swing = Math.cos(a + 0.12) * effort
      const breath = Math.sin(t * breathRate + idlePhase) * breathAmp
      const prepare = (1 - ease(start, 0.055, 0.18)) * ease(start, 0, 0.045)
      const windup = ease(gesture, 0, 0.13) * (1 - ease(gesture, 0.13, 0.29))
      const hello = ease(gesture, 0.12, 0.43) * (1 - ease(gesture, 1.14, 1.53))
      const wave = Math.sin((gesture - 0.41) * 14)
      const weight = Math.sin(a) * effort
      lean = damp(lean, clamp(turn, -0.68, 0.68), 7, dt)
      const idleFactor = (1 - effort) * (1 - mount)
      const shift = 0.026 * Math.sin(t * 1.48 + idlePhase) * idleFactor
      const breathe = 0.0045 * breath
      // Ambient NPC activity accents (vendor counter-work, relaxed chat, sky-watching)
      const act = state.activity
      const vendorMotion = act === 'vendor' ? Math.sin(t * 2.1 + idlePhase) * idleFactor : 0
      const chatMotion = act === 'chat' ? Math.max(0, Math.sin(t * 0.95 + idlePhase)) * idleFactor : 0
      const watchLift = act === 'watch' ? (0.09 + 0.04 * Math.sin(t * 0.8 + idlePhase)) * idleFactor : 0
      // Pedaling hip/torso rhythm when cycling
      const crank = state.crank || 0
      const bikeSway = Math.sin(crank) * 0.045 * mount
      // Weight transfer, impact and recoil use a little volume-preserving stretch.
      const squash = 0.024 * prepare + 0.012 * windup + 0.016 * effort * Math.cos(2 * a - 0.58)
      torso.scale.set(1 + squash * 0.5, 1 - squash + breathe, 1 + squash * 0.5)
      const seat = 0.691 + 0.112 * mount - 0.245 * stoop - 0.078 * sit - 0.027 * prepare - 0.012 * windup
      const height = seat - effort * (0.028 + 0.038 * Math.cos(2 * a - 0.62)) + run * 0.034
      pelvis.position.set(
        (0.038 * weight + shift) * (1 - mount) + bikeSway * 0.35,
        height,
        -0.112 * mount - 0.09 * stoop,
      )
      torso.rotation.set(
        M.lerp(
          0.035 + 0.158 * run + 0.055 * effort + 0.09 * prepare - 0.06 * hold + 0.59 * stoop + stopLean,
          0.29 + 0.095 * brake + 0.016 * Math.cos(crank),
          mount,
        ),
        -0.16 * swing + 0.045 * breath + 0.083 * hello + 0.06 * vendorMotion + bikeSway * 0.7,
        -0.044 * weight - (0.075 + 0.08 * mount) * lean + 0.056 * hello + shift * 1.15 - bikeSway * 0.5,
      )
      head.rotation.x =
        -0.071 +
        0.025 * breath -
        0.13 * run -
        0.06 * effort +
        0.044 * windup -
        0.092 * hello * Math.sin(gesture * 7) -
        (0.22 * mount + 0.27 * stoop) -
        watchLift
      head.rotation.y = 0.145 * swing + 0.21 * Math.sin(t * 1.07 + idlePhase) * (1 - effort) + lean * 0.55
      head.rotation.z = 0.047 * breath - 0.083 * hello + 0.042 * weight + 0.035 * chatMotion
      const mood =
        state.mood ||
        (gesture < 0.19
          ? 'surprised'
          : hello > 0.05
            ? 'happy'
            : gesture < 2
              ? 'shy'
              : bike || run > 0.5
                ? 'focus'
                : carry
                  ? 'happy'
                  : state.item
                    ? 'curious'
                    : defaultMood)
      const gaze = clamp(state.lookAt ?? Math.sin(t * 1.13 + idlePhase) * 0.45, -1, 1)
      head.rotation.y += gaze * 0.27
      head.rotation.x += hold * 0.16
      expression(eyes, t, dt, mood, state.talk, look, gaze)
      eyes.hair.rotation.x = damp(eyes.hair.rotation.x, 0.042 * swing + 0.037 * hello + 0.02 * breath, 8, dt)
      shade.scale.y = 1 + effort * 0.53
      if (hood) {
        hood.rotation.x = damp(
          hood.rotation.x,
          0.082 * effort * Math.cos(2 * a - 0.82) + 0.11 * prepare + 0.027 * breath,
          11,
          dt,
        )
        hood.rotation.z = damp(hood.rotation.z, -0.1 * swing + 0.15 * lean, 7, dt)
      }
      if (skirt) {
        skirt.rotation.x = damp(skirt.rotation.x, 0.055 * effort + 0.08 * run + 0.14 * sit, 10, dt)
        skirt.rotation.z = damp(skirt.rotation.z, -0.048 * swing + 0.04 * lean, 9, dt)
      }
      if (bag) {
        // Follow-through. The bag lags behind the rib cage and settles after a stop.
        bagSwing = damp(bagSwing, -0.37 * swing + 0.27 * lean, 7, dt)
        bob = damp(bob, 0.042 * effort * Math.abs(Math.sin(a)) + 0.018 * windup, 12, dt)
        bag.rotation.set(-0.09 + bagSwing, 0.64 + bagSwing * 0.6, 0.082 + bagSwing * 0.39)
        bag.position.y = 0.691 + bob
        bag.position.z = -0.14 - bob * 0.94
      }
      for (const j of joints) {
        const { s, arm, elbow, hand, thigh } = j
        const f = (phase + (s < 0 ? 0.5 : 0)) % 1
        const waveSide = s === 1 && !bike && !carry
        const raised = waveSide ? hello : 0
        const stride = Math.cos(a - 0.23) * effort * s
        const ambArm =
          s === 1
            ? (vendorMotion * 0.18 + chatMotion * 0.22 * Math.sin(t * 3.1 + idlePhase)) * (1 - raised)
            : vendorMotion * -0.1
        arm.rotation.set(
          0.151 + stride * (0.54 + run * 0.3) + 0.034 * breath - 0.18 * windup - Math.abs(ambArm) * 0.85,
          0.08 * s + 0.16 * lean + ambArm * 0.35,
          s * (0.18 + 0.031 * breath + 0.037 * effort) + raised * (1.49 + 0.118 * wave) + (s === 1 ? Math.abs(ambArm) * 0.25 : 0),
        )
        elbow.rotation.set(
          -0.34 - 0.14 * stride - 0.75 * run - 0.54 * raised - Math.abs(ambArm) * 0.95,
          0,
          raised * (1.14 + 0.33 * wave),
        )
        hand.rotation.set(
          0.093 * breath - 0.16 * stride + ambArm * 0.4,
          -0.15 * s + raised * 1.02,
          raised * 0.29 * Math.sin((gesture - 0.46) * 14),
        )
        thigh.position.x = s * (0.096 + 0.043 * mount)
        thigh.rotation.z = s * stepOver * (s === 1 ? 0.81 : 0.2)
        j.fingers.rotation.z = -s * (0.19 + 0.21 * run + 0.96 * mount + 0.41 * hold - 0.25 * raised)
        const u = crank + (s < 0 ? Math.PI : 0)
        if (mount > 0.001) {
          _target.set(s * 0.171, 1.115, 0.275)
          _euler.set(-1.57, -s * 1.57, 0)
          reachTo(j, torso, pelvis, _target, _euler, mount)
        }
        if (hold > 0.001) {
          const pet = state.pet && s === 1 ? state.pet : 0
          _target.set(
            s * (0.149 - 0.06 * pet),
            0.875 - 0.43 * stoop + 0.19 * pet,
            0.208 + 0.12 * stoop + 0.065 * pet,
          )
          _euler.set(-1.51, 0.64 * s, -0.16 * s)
          reachTo(j, torso, pelvis, _target, _euler, hold)
        }
        if (sit > 0.001) {
          _target.set(s * 0.133, 0.767, 0.16)
          _euler.set(-1.78, -1.3 * s, 0)
          reachTo(j, torso, pelvis, _target, _euler, sit)
        }
        const fly = Math.max(0, (f - contact) / (1 - contact))
        const arc = Math.sin(Math.PI * fly)
        const z = f < contact ? reach * (1 - (2 * f) / contact) : reach * (2 * ease(fly, 0, 1) - 1)
        const lift = effort * (0.124 + run * 0.141) * arc * (1.16 - 0.37 * fly)
        // Improved heel-to-toe foot pitch progression across stance and swing
        const stanceRoll = f < contact ? (f / contact - 0.5) * 0.22 : 0
        const pitch = effort * (arc * (0.76 - 1.17 * fly) + 0.24 * run * arc + stanceRoll)
        const pedalY = 0.434 + 0.125 * Math.cos(u)
        const pedalZ = -0.029 + 0.125 * Math.sin(u)
        solve(
          j,
          height - M.lerp(0.079 + lift + 0.201 * sit, pedalY, mount) - (s === 1 ? 0.166 : 0) * stepOver,
          M.lerp(z + 0.116 * stoop + 0.319 * sit, pedalZ, mount) - pelvis.position.z,
          pitch * (1 - mount) + 0.19 * sit,
        )
        if (state.kick && s === 1) {
          j.thigh.rotation.x -= state.kick * 1.09
          j.knee.rotation.x *= 1 - state.kick
        }
      }
    },
  }
}
