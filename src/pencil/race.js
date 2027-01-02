import { length, node, gap, clamp } from './track.js'
import { stock, stats, CAMPAIGN } from './setup.js'

export const dt = 1 / 60,
  gate = length / 35
const grid = [
  [-20, -3.4],
  [-17, 3.4],
  [-14, -3.4],
  [-11, 3.4],
  [-8, -3.4],
  [-5, 3.4],
  [-2, -3.4],
  [1, 3.4],
]
export function race(p) {
  const isEndless = p.mode === 'endless'
  const camp = CAMPAIGN[clamp((p.campaignLevel || 1) - 1, 0, CAMPAIGN.length - 1)]
  const level = isEndless ? p.level : p.tour ? camp.diff : p.ai27 ?? camp.diff
  return {
    mode: p.mode || 'campaign',
    campaignLevel: camp.num,
    level,
    targetLaps: isEndless ? Infinity : (!p.tour && p.laps27) || camp.laps,
    time: -3,
    events: [],
    cars: grid.map(([s, d], i) => {
      const setup = i ? { ...stock, shell: (p.shell + i) % 3 } : p
      const tune=stats(setup)
      if(i && !p.tour){
        tune.force *= [.78,.96,1.09,1.23][level]
        tune.top *= [.84,.96,1.05,1.14][level]
        tune.grip *= [.88,.99,1.1,1.22][level]
        tune.turn *= [.91,1,1.08,1.16][level]
        tune.brake *= [.91,1,1.1,1.23][level]
      }
      return {
        i,
        setup,
        tune,
        s,
        d,
        v: 0,
        side: 0,
        input: 0,
        charge: 1,
        boost: 0,
        gate: 0,
        laps: [],
        last: 0,
        finish: 0,
        prev: s,
        prevD: d,
        hit: 0,
        spin: 0,
        acc: 0,
      }
    }),
  }
}
export function recover(c) {
  if (c.finish) return
  // A gate is earned only in the forward direction. Never move a reversed car forward.
  c.s = c.prev = c.s < 0 ? grid[c.i][0] : Math.min(c.gate, Math.floor(c.s / gate)) * gate
  c.d = c.prevD = c.side = c.input = c.v = c.boost = 0
}
export function order(r) {
  return [...r.cars].sort((a, b) =>
    a.finish || b.finish ? (a.finish || Infinity) - (b.finish || Infinity) : b.s - a.s,
  )
}
export function pilot(r, c, level = r.level) {
  let bend = 0,
    peak = 0
  for (let m = 0; m <= 30 + c.v * 1.35; m += 12) {
    const k = node(c.s + m).k
    if (Math.abs(k) > peak) peak = Math.abs(k)
    if (m < 45) bend += k / 4
  }
  const mistake = Math.sin(c.s * 0.021 + c.i * 4 + r.time * 0.36) > [0.86, 0.956, 0.991, 1][level]
  const avoid = c.i === 1 ? -1 : 1
  let target = clamp(bend * 320, -4, 4) + Math.sin(c.s * 0.007 + c.i * 2) * 1.7 + (mistake ? avoid * 3 : 0)
  let speed =
    Math.min([58, 72, 88, 102][level], Math.sqrt([19, 25, 32, 39][level] / (0.0007 + peak))) * (mistake ? 0.81 : 1)
  for (const b of r.cars) {
    if (c === b || b.finish) continue
    const dist = gap(b.s, c.s)
    if (dist < -3 || dist > 28 + level * 8) continue
    if (Math.abs(b.d - target) < 3.3 || Math.abs(c.d - b.d) < 3) {
      const pass = b.d > 3 ? -1 : b.d < -3 ? 1 : c.d > b.d ? 1 : -1
      target = b.d + pass * 3.8
      if (dist > 0 && dist < 7 && Math.abs(c.d - b.d) < 2.4) speed = Math.min(speed, b.v * 0.85)
    }
  }
  const drift = (node(c.s).k * c.v * c.v * 0.235) / c.tune.grip
  const steer = clamp(((clamp(target, -6.6, 6.6) - c.d) * 2.2 + drift - c.side * 0.25) / 13, -1, 1)
  const ready = r.time > [0.23, 0.16, 0.1, 0.045][level] + c.i * 0.016
  return {
    throttle: ready && c.v < speed,
    brake: c.v > speed + 3,
    steer,
    boost: level > 0 && peak < (level===3?.0042:.003) && c.v > (level===3?38:49) && Math.abs(c.d) < 5,
  }
}
function drive(r, c, k) {
  c.prev = c.s
  c.prevD = c.d
  if (c.finish) return
  const t = c.tune,
    n = node(c.s),
    off = Math.abs(c.d) > 9,
    gravel = Math.abs(c.d) > 11.2
  const throttle = +k.throttle || 0,
    brake = +k.brake || 0
  c.hit = Math.max(0, c.hit - dt)
  if (k.boost && c.charge >= 1 && c.v > 8 && !off) {
    c.boost = 1.75
    c.charge = 0
    if (c.i === 0) r.events.push({ type: 'boost' })
  }
  c.boost = Math.max(0, c.boost - dt)
  if (!c.boost && !off && c.v > 10) c.charge = Math.min(1, c.charge + dt / t.nitroCharge)
  const drag = off ? (gravel ? 0.78 : 0.45) : 0
  let acc =
    throttle * t.force +
    (c.boost ? t.nitroPower : 0) -
    (t.force * c.v * Math.abs(c.v)) / (t.top * t.top) -
    c.v * drag -
    9.81 * n.f.y
  // Tire scrub under lateral load makes braking and apex choice matter.
  const scrub = Math.max(0, (Math.abs(n.k) * c.v * c.v) / t.grip - 16)
  if (!brake && c.v > 0) acc -= Math.min(34, scrub * 1.25)
  if (brake) acc = -(c.v > 0 ? t.brake : 7) * brake
  else if (!throttle) acc -= Math.sign(c.v) * 3
  if (!brake && !throttle && Math.abs(c.v) < 0.15) acc = c.v = 0
  c.acc = acc
  c.v = clamp(c.v + acc * dt, -10, t.top + 13)
  const grip = t.grip * (off ? 0.55 : 1),
    v = Math.abs(c.v)
  c.input += ((k.steer || 0) - c.input) * dt * 10 * t.turn
  const steer = c.input * clamp(v * 0.55, 0, 16) * Math.sign(c.v) * (1 - v * 0.002) * Math.min(1, grip)
  const slip = (n.k * v * v * 0.235) / grip
  c.side += (steer - slip - c.side) * dt * 6 * grip
  c.d += c.side * dt
  if (Math.abs(c.d) > 13) {
    c.d = Math.sign(c.d) * 13
    c.side = -Math.sign(c.d) * Math.max(1.9, Math.abs(c.side) * 0.48)
    if (c.hit === 0) { c.v *= t.wall; if (c.i === 0 && Math.abs(c.v) > 14) r.events.push({ type: 'wall', side: Math.sign(c.d) }) }
    if(r.tour||c.hit<=0){c.impact=-Math.sign(c.d);c.shock=Math.min(1,.24+Math.abs(c.v)*.012+Math.abs(c.side)*.036)}
    c.hit = 0.28
  }
  c.s += (dt * c.v) / clamp(1 - n.k * c.d, 0.78, 1.22)
  c.spin -= (dt * c.v) / 0.335
  const marker = (c.gate + 1) * gate
  if (c.prev < marker && c.s >= marker && c.s - c.prev < 3) {
    c.gate++
    if (c.gate % 35 === 0) {
      const crossed = r.time + (dt * (marker - c.prev)) / (c.s - c.prev)
      c.laps.push(crossed - c.last)
      c.last = crossed
      if (c.i === 0) r.events.push({ type: 'lap', lap: c.laps.length })
      if (c.laps.length >= r.targetLaps) c.finish = crossed
    }
  }
}
export function tick(r, input) {
  if (r.time >= 0) {
    for (const c of r.cars) drive(r, c, c.i || !input ? pilot(r, c) : input)
    for (const a of r.cars)
      for (const b of r.cars) {
        if (a.i >= b.i || a.finish || b.finish) continue
        const ds = gap(a.s, b.s),
          dd = a.d - b.d
        if (Math.abs(ds) >= 3.65 || Math.abs(dd) >= 2.27) continue
        const sign = dd >= 0 ? 1 : -1
        const [front, back] = ds > 0 ? [a, b] : [b, a]
        if (Math.abs(ds) > 2.6 && back.v > front.v) {
          const diff = back.v - front.v
          back.v -= diff * 0.78
          front.v += diff * 0.22
        }
        a.side = sign * 4
        b.side = -sign * 4
        const push = (2.28 - Math.abs(dd)) * 0.5
        a.d = clamp(a.d + sign * push, -13, 13)
        b.d = clamp(b.d - sign * push, -13, 13)
        a.hit = b.hit = 0.19
      }
  }
  r.time += dt
}
