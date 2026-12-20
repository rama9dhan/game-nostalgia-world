// Foot contacts are distance-driven. Hip and knee angles solve the two-link
// leg in the sagittal plane. A separate timed gesture can run over any gait.
import { MathUtils as M } from 'three'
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
export function motionRig({ root, pelvis, torso, head, eyes, joints, shade, bag, look }) {
  let phase = 0,
    pace = 0,
    gesture = 10,
    start = 10,
    lastSpeed = 0,
    lean = 0,
    bagSwing = 0,
    bob = 0
  return {
    root,
    greet() {
      if (gesture > 1.2) gesture = 0
    },
    animate(t, dt, speed, yaw, state = {}) {
      const turn = angle(yaw - root.rotation.y)
      root.rotation.y += turn * (1 - Math.exp(-14 * dt))
      if (speed > 0.15 && lastSpeed <= 0.15) start = 0
      start += dt
      gesture += dt
      lastSpeed = speed
      const bike = state.bike,
        carry = !!state.cat && !bike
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
      const seat = bike ? 0.803 : 0.691 - 0.027 * prepare - 0.012 * windup
      const height = seat - effort * (0.028 + 0.038 * Math.cos(2 * a - 0.62)) + run * 0.034
      pelvis.position.set(
        bike ? 0.013 * Math.sin(state.crank) : 0.035 * weight + shift,
        height,
        bike ? -0.112 : 0,
      )
      torso.rotation.set(
        bike ? 0.31 : 0.035 + 0.158 * run + 0.055 * effort + 0.09 * prepare - 0.06 * carry,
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
        (bike ? 0.22 : 0)
      head.rotation.y = 0.133 * swing + 0.207 * Math.sin(t * 1.13 + look) * (1 - effort) + lean * 0.52
      head.rotation.z = 0.047 * breath - 0.083 * hello + 0.038 * weight
      for (const e of eyes)
        e.scale.y = 0.09 + 0.91 * ease(Math.abs(((t + look + 4) % 3.79) - 0.16), 0.008, 0.081)
      shade.scale.y = 1 + effort * 0.53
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
        thigh.position.x = s * (bike ? 0.139 : 0.096)
        if (bike) {
          const u = state.crank + (s < 0 ? Math.PI : 0)
          solve(j, 0.391 - 0.125 * Math.cos(u), 0.083 + 0.125 * Math.sin(u), 0.1 * Math.sin(u))
          arm.rotation.set(-0.755, 0, -0.032 * s)
          elbow.rotation.set(-1.69, 0, 0)
          hand.rotation.set(0.42, 0.17 * s, 0)
          continue
        }
        if (carry) {
          arm.rotation.set(-0.384, -0.12 * s, 0.014 * s)
          elbow.rotation.set(-1.21, -0.49 * s, -0.18 * s)
        }
        const fly = Math.max(0, (f - contact) / (1 - contact))
        const arc = Math.sin(Math.PI * fly)
        const z = f < contact ? reach * (1 - (2 * f) / contact) : reach * (2 * ease(fly, 0, 1) - 1)
        const lift = effort * (0.124 + run * 0.141) * arc * (1.16 - 0.37 * fly)
        const pitch = effort * (arc * (0.76 - 1.17 * fly) + 0.24 * run * arc)
        solve(j, height - 0.076 - lift, z, pitch)
      }
    },
  }
}
