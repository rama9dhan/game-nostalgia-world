// Foot contacts are distance-driven. Hip and knee angles solve the two-link
// leg in the sagittal plane. A separate timed gesture can run over any gait.
import { expression } from './sculpt.js'
import { Vector3, Quaternion, Euler, MathUtils as M } from 'three'
const { damp, clamp, smoothstep } = M
const tau = Math.PI * 2
const ease = (x, a, b) => smoothstep(x, a, b)
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
function solve(j, h, z, pitch) {
  const a = 0.323,
    b = 0.302
  const bend = Math.acos(clamp((h * h + z * z - a * a - b * b) / (2 * a * b), -0.9999, 0.9999))
  j.thigh.rotation.x = -Math.atan2(z, h) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend))
  j.knee.rotation.x = bend
  j.ankle.rotation.x = pitch - j.thigh.rotation.x - bend
}
// Solve the upper arm and forearm in chest space, then orient the palm independently.
const down = new Vector3(0, -1, 0)
function reachTo(j, torso, pelvis, target, orientation, weight) {
  const { s, arm, elbow, hand } = j
  const inv = torso.quaternion.clone().invert()
  const axis = target.sub(pelvis.position).applyQuaternion(inv).divide(torso.scale)
  axis.y += 0.7
  axis.sub(arm.position)
  const d = clamp(axis.length(), 0.05, 0.43499)
  axis.normalize()
  const along = (0.24 ** 2 - 0.195 ** 2 + d * d) / (2 * d)
  const bend = new Vector3(0.47 * s, -1, -0.32)
  bend.addScaledVector(axis, -bend.dot(axis)).normalize()
  const upper = bend
    .multiplyScalar(Math.sqrt(Math.max(0, 0.24 ** 2 - along ** 2)))
    .addScaledVector(axis, along)
  const lower = axis.multiplyScalar(d).sub(upper)
  const q = new Quaternion().setFromUnitVectors(down, upper.normalize())
  const r = new Quaternion().setFromUnitVectors(down, lower.normalize())
  arm.quaternion.slerp(q, weight)
  elbow.quaternion.slerp(q.invert().multiply(r), weight)
  hand.quaternion.slerp(r.invert().multiply(inv).multiply(new Quaternion().setFromEuler(orientation)), weight)
}
export function motionRig({ root, pelvis, torso, head, eyes, joints, shade, bag, look, hood }) {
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
    bagSwing = 0,
    bob = 0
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
      brake = damp(brake, clamp((lastSpeed - speed) * 6, 0, 1), 9, dt)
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
      const breath = Math.sin(t * 2.46 + look * 0.83)
      const prepare = (1 - ease(start, 0.055, 0.18)) * ease(start, 0, 0.045)
      const windup = ease(gesture, 0, 0.13) * (1 - ease(gesture, 0.13, 0.29))
      const hello = ease(gesture, 0.12, 0.43) * (1 - ease(gesture, 1.14, 1.53))
      const wave = Math.sin((gesture - 0.41) * 14)
      const weight = Math.sin(a) * effort
      lean = damp(lean, clamp(turn, -0.68, 0.68), 7, dt)
      const shift = 0.021 * Math.sin(t * 1.64 + look) * (1 - effort)
      const breathe = 0.004 * breath
      // Weight transfer, impact and recoil use a little volume-preserving stretch.
      const squash = 0.024 * prepare + 0.012 * windup + 0.015 * effort * Math.cos(2 * a - 0.58)
      torso.scale.set(1 + squash * 0.5, 1 - squash + breathe, 1 + squash * 0.5)
      const seat = 0.691 + 0.112 * mount - 0.245 * stoop - 0.078 * sit - 0.027 * prepare - 0.012 * windup
      const height = seat - effort * (0.028 + 0.038 * Math.cos(2 * a - 0.62)) + run * 0.034
      pelvis.position.set((0.035 * weight + shift) * (1 - mount), height, -0.112 * mount - 0.09 * stoop)
      torso.rotation.set(
        M.lerp(
          0.035 + 0.158 * run + 0.055 * effort + 0.09 * prepare - 0.06 * hold + 0.59 * stoop,
          0.29 + 0.095 * brake + 0.009 * Math.cos(state.crank || 0),
          mount,
        ),
        -0.143 * swing + 0.043 * breath + 0.083 * hello,
        -0.038 * weight - 0.075 * lean + 0.056 * hello + shift,
      )
      head.rotation.x =
        -0.071 +
        0.025 * breath -
        0.13 * run -
        0.06 * effort +
        0.044 * windup -
        0.092 * hello * Math.sin(gesture * 7) -
        (0.22 * mount + 0.27 * stoop)
      head.rotation.y = 0.133 * swing + 0.207 * Math.sin(t * 1.13 + look) * (1 - effort) + lean * 0.52
      head.rotation.z = 0.047 * breath - 0.083 * hello + 0.038 * weight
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
                    : 'neutral')
      const gaze = clamp(state.lookAt ?? Math.sin(t * 1.13 + look) * 0.45, -1, 1)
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
        arm.rotation.set(
          0.151 + stride * (0.51 + run * 0.29) + 0.034 * breath - 0.18 * windup,
          0.08 * s + 0.16 * lean,
          s * (0.18 + 0.031 * breath + 0.037 * effort) + raised * (1.49 + 0.118 * wave),
        )
        elbow.rotation.set(
          -0.34 - 0.13 * stride - 0.75 * run - 0.54 * raised,
          0,
          raised * (1.14 + 0.33 * wave),
        )
        hand.rotation.set(
          0.093 * breath - 0.16 * stride,
          -0.15 * s + raised * 1.02,
          raised * 0.29 * Math.sin((gesture - 0.46) * 14),
        )
        thigh.position.x = s * (0.096 + 0.043 * mount)
        thigh.rotation.z = s * stepOver * (s === 1 ? 0.81 : 0.2)
        j.fingers.rotation.z = -s * (0.19 + 0.21 * run + 0.96 * mount + 0.41 * hold - 0.25 * raised)
        const u = (state.crank || 0) + (s < 0 ? Math.PI : 0)
        if (mount > 0.001) {
          reachTo(
            j,
            torso,
            pelvis,
            new Vector3(s * 0.171, 1.115, 0.275),
            new Euler(-1.57, -s * 1.57, 0),
            mount,
          )
        }
        if (hold > 0.001) {
          const pet = state.pet && s === 1 ? state.pet : 0
          reachTo(
            j,
            torso,
            pelvis,
            new Vector3(
              s * (0.149 - 0.06 * pet),
              0.875 - 0.43 * stoop + 0.19 * pet,
              0.208 + 0.12 * stoop + 0.065 * pet,
            ),
            new Euler(-1.51, 0.64 * s, -0.16 * s),
            hold,
          )
        }
        if (sit > 0.001)
          reachTo(j, torso, pelvis, new Vector3(s * 0.133, 0.767, 0.16), new Euler(-1.78, -1.3 * s, 0), sit)
        const fly = Math.max(0, (f - contact) / (1 - contact))
        const arc = Math.sin(Math.PI * fly)
        const z = f < contact ? reach * (1 - (2 * f) / contact) : reach * (2 * ease(fly, 0, 1) - 1)
        const lift = effort * (0.124 + run * 0.141) * arc * (1.16 - 0.37 * fly)
        const pitch = effort * (arc * (0.76 - 1.17 * fly) + 0.24 * run * arc)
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
