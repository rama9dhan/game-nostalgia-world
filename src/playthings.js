import {
  group,
  box,
  cyl,
  pole,
  ball,
  bake,
  shadow,
  hoop,
  wood,
  light,
  white,
  yellow,
  teal,
  red,
  blue,
  ink,
  pi,
} from './art.js'
import { MathUtils as M } from 'three'

// World anchors. The game zones keep their own actions and save namespace.
const definitions = [
  ['stoolL', 'seat', 10.287, 0.55, 'Duduk di warung', 'Sit by the shop'],
  ['stoolR', 'seat', 15.771, 0.55, 'Duduk di kursi', 'Sit on the chair'],
  ['bench', 'seat', -4.3, 11.2, 'Duduk di bangku', 'Sit on the bench'],
  ['beep', 'horn', 17.615, 1.364, 'Bunyikan klakson', 'Honk the horn'],
  ['beepFair', 'horn', -5.61, 28.1, 'Klakson pasar', 'Market horn'],
  ['football', 'kick', 1.96, 15.68, 'Tendang bola', 'Kick ball'],
  ['bunny', 'carry', 14.28, 14.55, 'Angkat kelinci kain', 'Hold rag bunny'],
  ['wind', 'spin', 11.1, 14.5, 'Putar kincir', 'Spin pinwheel'],
  ['chime', 'bell', -18.13, 13.68, 'Bunyikan bel', 'Ring school bell'],
  ['kite', 'fly', 4.63, 10.75, 'Terbangkan layangan', 'Fly kite'],
  ['lamp', 'switch', 5.83, 27.56, 'Sakelar lampion', 'Switch lantern'],
  ['shutter', 'gate', 0.02, -2.015, 'Buka / tutup pintu', 'Open / shut door'],
]
function build(parent, o) {
  const g = group(parent, o.x, 0, o.z)
  const part = group(g)
  o.root = g
  o.part = part
  const type = o.type
  if (type === 'kick') {
    ball(part, white, 0, 0, 0, 0.34, 0.34, 0.34, 18)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        y = (i - 5.5) / 6,
        r = Math.sqrt(1 - y * y)
      const tile = group(part)
      tile.rotation.order = 'YXZ'
      tile.rotation.set(Math.acos(y), a, 0)
      cyl(tile, blue, 0, 0.166, 0, 0.116, 0.014, 0.84, 5)
    }
    part.position.y = 0.17
    shadow(g, 0, 0, 0.44)
  }
  if (type === 'carry') {
    const cream = 0xf7c991
    ball(part, cream, 0, -0.034, 0, 0.266, 0.276, 0.208)
    ball(part, white, 0, -0.045, 0.06, 0.197, 0.204, 0.133)
    ball(part, cream, 0, 0.127, 0, 0.31, 0.254, 0.254, 16)
    for (const s of [-1, 1]) {
      ball(part, cream, 0.079 * s, 0.277, 0, 0.09, 0.23, 0.08).rotation.z = -s * 0.24
      ball(part, 0xf59c83, 0.079 * s, 0.277, 0.021, 0.064, 0.173, 0.054).rotation.z = -s * 0.24
      ball(part, ink, 0.057 * s, 0.142, 0.115, 0.031)
      ball(part, white, 0.081 * s, -0.122, 0.064, 0.095, 0.103, 0.132)
      ball(part, cream, 0.124 * s, -0.004, 0.025, 0.084, 0.156, 0.087).rotation.z = s * 0.47
    }
    ball(part, red, 0, 0.102, 0.128, 0.041, 0.03, 0.02)
    hoop(part, red, 0, 0.036, 0, 0.092, 0.023)
    part.position.y = 0.174
    o.shade = shadow(g, 0, 0, 0.56)
  }
  if (['bell', 'switch', 'spin'].includes(type)) {
    const h = type === 'spin' ? 1.03 : 1.53
    cyl(g, wood, 0, h / 2, 0, 0.07, h, 0.76)
    cyl(g, teal, 0, 0.11, 0, 0.31, 0.22, 0.66)
    pole(g, light, [0, h, 0], [0, h, 0.27], 0.064)
    part.position.set(0, h, 0.224)
    if (type === 'spin') {
      for (let i = 0; i < 6; i++) {
        const blade = group(part)
        blade.rotation.z = (i * pi) / 3
        box(blade, [yellow, teal, red][i % 3], 0.038, 0.152, 0, 0.119, 0.246, 0.024, 0.15).rotation.set(
          0,
          0.42,
          -0.42,
        )
      }
      ball(g, white, 0, h, 0.27, 0.09)
    } else if (type === 'bell') {
      cyl(part, yellow, 0, -0.154, 0, 0.303, 0.244, 0.46)
      ball(part, yellow, 0, -0.06, 0, 0.168, 0.141, 0.168)
      hoop(part, wood, 0, -0.275, 0, 0.153, 0.018)
      ball(part, ink, 0, -0.299, 0, 0.084)
    } else {
      ball(part, red, 0, -0.254, 0, 0.368, 0.469, 0.368, 14)
      for (let i = -3; i <= 3; i++)
        hoop(part, yellow, 0, -0.255 + i * 0.06, 0, Math.sqrt(1 - (i * 0.25) ** 2) * 0.184, 0.008)
      cyl(part, yellow, 0, -0.55, 0, 0.052, 0.196, 1.32)
      o.bulb = ball(g, 0xffdf87, 0, h - 0.254, 0.224, 0.39, 0.46, 0.39, 16)
      // Keep the bulb independent of the baked support.
      const holder = group(g)
      holder.add(o.bulb)
      bake(holder, false)
      o.bulb = holder
    }
  }
  if (type === 'fly') {
    box(part, red, 0, 0, 0, 0.47, 0.47, 0.018).rotation.z = pi / 4
    box(part, yellow, 0, 0.063, 0.011, 0.29, 0.29, 0.012).rotation.z = pi / 4
    for (const s of [-1, 1]) pole(part, teal, [0, -0.29, 0], [s * 0.1, -0.57, 0], 0.032, 0.46)
    pole(part, wood, [0, 0.36, 0.02], [0, -0.36, 0.02], 0.014)
    o.string = group(g)
    cyl(o.string, white, 0, 0.5, 0, 0.009, 1)
    bake(o.string, false)
  }
  if (type === 'gate') {
    part.position.set(-0.616, 0, -0.118)
    for (let i = 0; i < 5; i++) box(part, wood, 0.124 + i * 0.248, 1.24, 0, 0.239, 2.306, 0.076)
    for (const h of [0.25, 0.73, 1.93, 2.2]) box(part, light, 0.615, h, 0.044, 1.23, 0.083, 0.052)
    ball(part, yellow, 1.04, 1.14, 0.109, 0.127)
  }
  bake(part, false)
  bake(g, false)
}
export function playthings(parent, street, sound) {
  const items = definitions.map(([id, type, x, z, a, b]) => {
    const o = { id, type, x, z, title: [a, b], kind: 'prop', at: -10, on: false, active: false, value: 0 }
    build(parent, o)
    if (['spin', 'bell', 'switch'].includes(type)) street.block(x, z, 0.16, 0.16)
    return o
  })
  let held,
    seat,
    pulse,
    clock = 0
  function save() {
    return Object.fromEntries(items.map(({ id, x, z, on, active }) => [id, { x, z, on, active }]))
  }
  function restore(data) {
    held = seat = pulse = null
    items.forEach((o, i) => {
      const p = data?.[o.id]
      const movable = ['carry', 'kick'].includes(o.type) && street.free(p?.x, p?.z)
      Object.assign(o, {
        x: movable ? p.x : definitions[i][2],
        z: movable ? p.z : definitions[i][3],
        at: -10,
        on: !!p?.on,
        active: false,
        value: 0,
        from: null,
        speed: 0,
      })
      if (!held && p?.active && ['seat', 'carry'].includes(o.type)) {
        held = o
        o.active = true
        if (o.type === 'seat') seat = o
      }
    })
  }
  function use(o, x, z, yaw) {
    const { type } = o
    if (type === 'carry' || type === 'seat') {
      if (held && held !== o) return false
      if (type === 'carry') {
        if (o.active) {
          const a = [0, 1, -1, pi].find((a) =>
            street.free(x + Math.sin(yaw + a) * 0.7, z + Math.cos(yaw + a) * 0.7),
          )
          if (a == null) return false
          o.x = x + Math.sin(yaw + a) * 0.7
          o.z = z + Math.cos(yaw + a) * 0.7
        }
        o.from = o.root.position.clone()
      } else seat = o
      held = o.active ? null : o
      o.active = !o.active
    }
    if (type === 'kick') {
      o.dir = Math.atan2(o.x - x, o.z - z)
      o.footX = o.x - 0.49 * Math.sin(o.dir) - 0.095 * Math.cos(o.dir)
      o.footZ = o.z - 0.49 * Math.cos(o.dir) + 0.095 * Math.sin(o.dir)
      o.speed = 5.8
    }
    if (type === 'horn' || type === 'bell' || type === 'kick' || type === 'switch') sound(type)
    pulse = o
    o.at = clock
    o.on = !o.on
    return true
  }
  function pose(hero, t, dt) {
    clock = t
    const state = { item: held?.type === 'carry', sit: held?.type === 'seat' }
    if (seat) {
      seat.value = M.damp(seat.value, +seat.active, 9, dt)
      hero.position.x = M.lerp(hero.position.x, seat.x, seat.value)
      hero.position.z = M.lerp(hero.position.z, seat.z + 0.116, seat.value)
      if (!seat.active && seat.value < 0.002) seat = null
    }
    if (pulse) {
      const u = t - pulse.at
      if (u < 0.65) {
        if (pulse.type === 'kick') {
          state.kick = Math.sin((pi * u) / 0.65)
          if (street.free(pulse.footX, pulse.footZ)) {
            const lunge = M.smoothstep(u, 0, 0.22) * (1 - M.smoothstep(u, 0.32, 0.65))
            hero.position.x = M.lerp(hero.position.x, pulse.footX, lunge)
            hero.position.z = M.lerp(hero.position.z, pulse.footZ, lunge)
          }
        }
        if (pulse.type === 'carry') state.stoop = Math.sin((pi * u) / 0.65)
        state.mood = pulse.type === 'horn' ? 'surprised' : 'happy'
      }
    }
    return state
  }
  function draw(t, dt, hero) {
    for (const o of items) {
      const { type, root, part } = o
      const age = t - o.at
      if (type === 'kick' && age > 0.26 && o.speed > 0.01) {
        const d = o.speed * dt
        const x = o.x + Math.sin(o.dir) * d,
          z = o.z + Math.cos(o.dir) * d
        if (street.free(x, z)) {
          o.x = x
          o.z = z
          root.rotation.y = o.dir
          part.rotation.x += d / 0.17
          root.position.set(x, 0, z)
        } else o.speed = 0
        o.speed *= Math.exp(-2.05 * dt)
      }
      if (type === 'kick') {
        root.position.set(o.x, 0, o.z)
        part.position.y = 0.17 + Math.abs(Math.sin(Math.max(0, age - 0.22) * 11)) * Math.exp(-3 * age) * 0.47
      }
      if (type === 'carry') {
        root.position.set(o.x, 0, o.z)
        if (o.active) {
          root.position.copy(hero.position)
          root.translateY(0.753)
          root.position.x += Math.sin(hero.rotation.y) * 0.326
          root.position.z += Math.cos(hero.rotation.y) * 0.326
          root.rotation.y = hero.rotation.y
        }
        o.shade.visible = !o.active
        if (o.from && age < 0.65) root.position.lerp(o.from, 1 - M.smoothstep(age, 0, 0.65))
      }
      if (type === 'spin') part.rotation.z -= dt * (0.42 + 22 * Math.exp(-1.2 * age))
      if (type === 'bell') part.rotation.z = 0.78 * Math.sin(age * 15) * Math.exp(-2.3 * age)
      if (type === 'switch') o.bulb.visible = o.on
      if (type === 'gate') part.rotation.y = M.damp(part.rotation.y, o.on ? -1.39 : 0, 7, dt)
      if (type === 'fly') {
        o.value = M.damp(o.value, +o.on, 3, dt)
        part.position.y = 0.58 + o.value * (3.1 + 0.28 * Math.sin(t * 2))
        part.position.x = o.value * Math.sin(t) * 0.91
        part.rotation.z = 0.18 * Math.sin(t * 2)
        o.string.scale.y = part.position.length()
        o.string.rotation.z = -Math.atan2(part.position.x, part.position.y)
      }
    }
  }
  return {
    items,
    save,
    restore,
    use,
    pose,
    draw,
    settle() {
      pulse = null
      if (seat && !seat.active) seat = null
      for (const o of items) o.from = null
    },
    get held() {
      return held
    },
  }
}
