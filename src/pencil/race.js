import { length, node, gap, clamp } from './track.js'
import { stock, stats, CAMPAIGN, dailySpec } from './setup.js'

export const dt = 1 / 60,
  gate = length / 35
const grid = [
  [-12, 0],
  [-1, -3.5],
  [-6, 4],
]

export function race(p) {
  const isEndless = p.mode === 'endless'
  const isDaily = p.mode === 'daily'
  const camp = CAMPAIGN[clamp((p.campaignLevel || 1) - 1, 0, CAMPAIGN.length - 1)]
  const dly = dailySpec()
  const targetLaps = isEndless ? Infinity : isDaily ? dly.laps : camp.laps
  const level = isEndless ? p.level : isDaily ? dly.diff : camp.diff
  const aiBoost = isEndless ? 1.0 : isDaily ? 1.04 : camp.aiBoost

  return {
    mode: p.mode || 'campaign',
    campaignLevel: camp.num,
    level,
    aiBoost,
    targetLaps,
    time: -3,
    events: [],
    cars: grid.map(([s, d], i) => {
      const setup = i ? { ...stock, shell: (p.shell + i) % 3 } : p
      return {
        i,
        setup,
        tune: stats(setup),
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
  const mistake = Math.sin(c.s * 0.021 + c.i * 4 + r.time * 0.36) > [0.86, 0.956, 0.991][level]
  const avoid = c.i === 1 ? -1 : 1
  let target = clamp(bend * 320, -4, 4) + Math.sin(c.s * 0.007 + c.i * 2) * 1.7 + (mistake ? avoid * 3 : 0)
  const scale = r.aiBoost || 1
  let speed =
    Math.min([56, 70, 86][level] * scale, Math.sqrt([19, 25, 32][level] / (0.0007 + peak)) * scale) *
    (mistake ? 0.81 : 1)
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
  const ready = r.time > [0.23, 0.16, 0.1][level] + c.i * 0.016
  return {
    throttle: ready && c.v < speed,
    brake: c.v > speed + 3,
    steer,
    boost: level > 0 && peak < 0.003 && c.v > 49 && Math.abs(c.d) < 5,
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
    c.boost = 1.85
    c.charge = 0
    if (c.i === 0) r.events.push({ type: 'boost' })
  }
  c.boost = Math.max(0, c.boost - dt)
  if (!c.boost && !off && c.v > 10) c.charge = Math.min(1, c.charge + dt / (t.nitroCharge || 10))
  const drag = off ? (gravel ? 0.78 : 0.45) : 0
  let acc =
    throttle * t.force +
    (c.boost ? t.nitroPower || 15 : 0) -
    (t.force * c.v * Math.abs(c.v)) / (t.top * t.top) -
    c.v * drag -
    9.81 * n.f.y
  const scrub = Math.max(0, (Math.abs(n.k) * c.v * c.v) / t.grip - 16)
  if (!brake && c.v > 0) acc -= Math.min(34, scrub * 1.25)
  if (brake) acc = -(c.v > 0 ? t.brake : 7) * brake
  else if (!throttle) acc -= Math.sign(c.v) * 3
  if (!brake && !throttle && Math.abs(c.v) < 0.15) acc = c.v = 0
  c.acc = acc
  c.v = clamp(c.v + acc * dt, -10, t.top + 14)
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
    if (c.hit === 0) {
      c.v *= t.wall
      if (c.i === 0 && Math.abs(c.v) > 14) r.events.push({ type: 'wall', side: Math.sign(c.d) })
    }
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
        if (Math.abs(ds) >= 3.85 || Math.abs(dd) >= 2.48) continue
        const sign = dd >= 0 ? 1 : -1
        const [front, back] = ds > 0 ? [a, b] : [b, a]
        const relV = Math.abs(a.v - b.v)
        if (Math.abs(ds) > 2.4 && back.v > front.v) {
          const diff = back.v - front.v
          back.v -= diff * 0.72
          front.v += diff * 0.34
        }
        a.side = sign * 6.4
        b.side = -sign * 6.4
        const push = (2.5 - Math.abs(dd)) * 0.56
        a.d = clamp(a.d + sign * push, -13, 13)
        b.d = clamp(b.d - sign * push, -13, 13)
        if ((a.i === 0 || b.i === 0) && Math.max(a.hit, b.hit) <= 0.05) {
          r.events.push({
            type: 'clash',
            side: a.i === 0 ? -sign : sign,
            power: clamp(0.9 + relV / 34, 0.9, 1.55),
          })
        }
        a.hit = b.hit = 0.28
      }
  }
  r.time += dt
}
