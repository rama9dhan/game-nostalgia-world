import { sweep } from './sculpt.js'
import {
  group,
  bake,
  cyl,
  pole,
  hoop,
  box,
  ball,
  shadow,
  pi,
  teal,
  ink,
  red,
  white,
  yellow,
  dark,
  blue,
} from './art.js'
import { valid } from './motion.js'

function bicycle(parent) {
  const root = group(parent)
  const wheels = []
  for (const z of [-0.434, 0.476]) {
    const wheel = group(root, 0, 0.293, z)
    for (const [r, t, c] of [
      [0.273, 0.026, 0x282427],
      [0.245, 0.012, 0xc7b29a],
    ]) {
      hoop(wheel, c, 0, 0, 0, r, t, true).rotation.y = pi / 2
    }
    for (let i = 0; i < 14; i++) {
      const a = (i * pi) / 7
      pole(wheel, white, [i % 2 ? 0.048 : -0.048, 0, 0], [0, Math.sin(a) * 0.242, Math.cos(a) * 0.242], 0.006)
    }
    pole(wheel, ink, [-0.066, 0, 0], [0.066, 0, 0], 0.046)
    ball(wheel, 0xe0a039, 0, 0.134, 0, 0.016, 0.051, 0.087, 7)
    bake(wheel, false)
    wheels.push(wheel)
  }
  for (const s of [-1, 1]) {
    const rear = [s * 0.056, 0.293, -0.434]
    pole(root, red, rear, [0, 0.65, -0.106], 0.024)
    pole(root, red, rear, [0, 0.347, 0.035], 0.019)
    pole(root, red, [s * 0.056, 0.293, 0.476], [0, 0.738, 0.347], 0.026)
    pole(root, ink, [s * 0.212, 1.077, 0.334], [s * 0.109, 1.077, 0.334], 0.034)
    pole(root, white, [s * 0.152, 1.077, 0.334], [0, 1.051, 0.38], 0.021)
  }
  pole(root, red, [0, 0.347, 0.035], [0, 0.716, -0.12], 0.038)
  pole(root, red, [0, 0.347, 0.035], [0, 0.708, 0.357], 0.046)
  pole(root, red, [0, 0.613, -0.093], [0, 0.761, 0.356], 0.033)
  pole(root, white, [0, 0.668, 0.377], [0, 1.051, 0.38], 0.034)
  ball(root, 0x4b2f23, 0, 0.719, -0.112, 0.199, 0.071, 0.243)
  ball(root, 0xffe2a8, 0, 0.876, 0.424, 0.089, 0.082, 0.077)
  // Woven front basket, also a secure perch for the cat.
  for (let j = 0; j < 5; j++) {
    hoop(root, 0xb2814e, 0, 0.833 + j * 0.036, 0.568, 0.176 + j * 0.012, 0.011)
  }
  for (let j = 0; j < 14; j++) {
    const a = (j * pi) / 7
    pole(
      root,
      0x946134,
      [0.176 * Math.sin(a), 0.829, 0.568 + 0.176 * Math.cos(a)],
      [0.224 * Math.sin(a), 0.979, 0.568 + 0.224 * Math.cos(a)],
      0.017,
    )
  }
  cyl(root, 0x885739, 0, 0.822, 0.568, 0.354, 0.016)
  for (const s of [-1, 1]) {
    pole(root, ink, [0.069, 0.293 + s * 0.036, -0.434], [0.069, 0.347 + s * 0.085, 0.035], 0.011)
    pole(root, white, [s * 0.105, 1.07, 0.349], [s * 0.196, 1.043, 0.377], 0.012)
    for (let i = 0; i < 5; i++)
      pole(
        root,
        dark,
        [s * (0.117 + i * 0.019), 1.077, 0.334],
        [s * (0.121 + i * 0.019), 1.077, 0.334],
        0.038,
      )
  }
  hoop(root, ink, 0.069, 0.347, 0.035, 0.086, 0.009, true).rotation.y = pi / 2
  hoop(root, ink, 0.069, 0.293, -0.434, 0.036, 0.009, true).rotation.y = pi / 2
  ball(root, yellow, 0.082, 1.104, 0.363, 0.053, 0.047, 0.054)
  const pedals = []
  for (const s of [-1, 1]) {
    const link = group(root, 0, 0.347, 0.035)
    pole(link, ink, [s * 0.08, 0, 0], [s * 0.105, 0.125, 0], 0.017)
    const pedal = group(link, s * 0.139, 0.125, 0)
    box(pedal, dark, 0, 0, 0, 0.108, 0.02, 0.062, 0.08)
    box(pedal, yellow, s * 0.053, 0, 0, 0.009, 0.014, 0.054)
    bake(pedal, false)
    bake(link, false)
    pedals.push({ s, link, pedal })
  }
  hoop(root, ink, -0.069, 0.347, 0.035, 0.087, 0.012, true).rotation.y = pi / 2
  shadow(root, 0, 0, 0.5, 1.7)
  bake(root, false)
  return { root, wheels, pedals }
}

// Retro 2005 Indonesian scooter / motor bebek parked in the village (matches hero-motor.webp)
function scooter(parent) {
  const root = group(parent)
  const navy = 0x243b5c
  const cream = 0xf0e4ce
  const chrome = 0xd8dce0
  const wheels = []
  for (const z of [-0.52, 0.52]) {
    const wheel = group(root, 0, 0.24, z)
    hoop(wheel, 0x222024, 0, 0, 0, 0.22, 0.065, true).rotation.y = pi / 2
    hoop(wheel, chrome, 0, 0, 0, 0.14, 0.026, true).rotation.y = pi / 2
    cyl(wheel, ink, 0, 0, 0, 0.09, 0.12, 1, 10).rotation.z = pi / 2
    bake(wheel, false)
    wheels.push(wheel)
  }
  // Footboard & main body cowl
  box(root, cream, 0, 0.26, 0.04, 0.36, 0.08, 0.62, 0.04)
  box(root, navy, 0, 0.52, -0.34, 0.38, 0.42, 0.68, 0.08)
  box(root, cream, 0, 0.56, 0.44, 0.38, 0.62, 0.16, 0.06) // front leg shield
  box(root, navy, 0, 0.58, 0.48, 0.3, 0.56, 0.1, 0.05) // front accent apron
  // Leather saddle seat
  box(root, 0x5c3622, 0, 0.78, -0.26, 0.34, 0.13, 0.58, 0.06)
  // Steering column, handlebars & glowing round retro headlight
  pole(root, chrome, [0, 0.78, 0.42], [0, 1.04, 0.38], 0.036)
  box(root, navy, 0, 1.04, 0.38, 0.32, 0.14, 0.18, 0.05)
  ball(root, 0xfff0b3, 0, 1.04, 0.49, 0.14, 0.14, 0.08, 12) // headlight
  for (const s of [-1, 1]) {
    pole(root, ink, [s * 0.15, 1.05, 0.36], [s * 0.32, 1.05, 0.31], 0.026) // grips
    pole(root, chrome, [s * 0.14, 1.1, 0.38], [s * 0.22, 1.24, 0.38], 0.01) // mirror stem
    ball(root, chrome, s * 0.23, 1.26, 0.38, 0.07, 0.07, 0.03, 8) // round mirror
  }
  // Rear taillight, exhaust pipe & chrome rack
  box(root, red, 0, 0.62, -0.69, 0.14, 0.1, 0.06, 0.02)
  pole(root, chrome, [0.2, 0.26, -0.15], [0.22, 0.34, -0.68], 0.038)
  shadow(root, 0, 0, 0.62, 1.85)
  bake(root, false)
  return { root, wheels }
}

function kitten(parent) {
  const root = group(parent)
  const fur = 0xd57b38
  ball(root, fur, 0, 0.219, 0, 0.281, 0.284, 0.407, 15)
  ball(root, white, 0, 0.209, 0.113, 0.238, 0.26, 0.288)
  const head = group(root, 0, 0.377, 0.17)
  ball(head, fur, 0, 0, 0, 0.315, 0.27, 0.271, 16)
  for (const s of [-1, 1]) {
    cyl(head, fur, s * 0.106, 0.113, 0, 0.128, 0.148, 0.041, 9).rotation.z = -s * 0.28
    ball(head, 0xda906f, s * 0.11, 0.114, 0.033, 0.056, 0.077, 0.02)
    ball(head, 0x34201b, s * 0.069, 0.006, 0.113, 0.038, 0.051, 0.022)
    ball(head, white, s * 0.069, 0.018, 0.124, 0.013)
    ball(head, white, s * 0.032, -0.049, 0.113, 0.09, 0.081, 0.067)
    ball(root, white, s * 0.071, 0.117, 0.161, 0.081, 0.184, 0.084)
    ball(root, fur, s * 0.095, 0.128, -0.081, 0.148, 0.186, 0.186)
    ball(root, white, s * 0.095, 0.053, -0.016, 0.109, 0.094, 0.181)
    for (let i = 0; i < 3; i++)
      pole(head, white, [s * 0.053, -0.042, 0.143], [s * 0.181, -0.06 + 0.021 * i, 0.123], 0.004)
  }
  ball(head, 0x85412e, 0, -0.028, 0.149, 0.038, 0.022, 0.023)
  for (let i = -1; i <= 1; i++) ball(head, 0xad562c, i * 0.042, 0.087, 0.079, 0.025, 0.061, 0.056)
  const tail = group(root, 0, 0.194, -0.168)
  sweep(
    tail,
    fur,
    [
      [0, 0, 0],
      [0.29, -0.037, -0.13],
      [0.16, 0.324, -0.12],
      [0.26, 0.316, -0.077],
    ],
    [0.045, 0.051, 0.037, 0.024],
    1,
    20,
  )
  sweep(
    tail,
    white,
    [
      [0.241, 0.31, -0.081],
      [0.268, 0.337, -0.074],
      [0.307, 0.302, -0.067],
      [0.304, 0.285, -0.055],
    ],
    [0.03, 0.031, 0.025, 0],
    1,
    9,
  )
  for (const s of [-1, 1]) {
    for (const y of [0.01, 0.048])
      sweep(
        head,
        0x9a502c,
        [
          [s * 0.126, y, 0.024],
          [s * 0.157, y, 0.035],
          [s * 0.135, y - 0.019, 0.081],
          [s * 0.094, y - 0.024, 0.103],
        ],
        [0.012, 0.013, 0.009, 0],
        1,
        7,
      )
    sweep(
      head,
      0x713d2a,
      [
        [0, -0.037, 0.149],
        [0, -0.062, 0.149],
        [s * 0.018, -0.065, 0.149],
        [s * 0.035, -0.048, 0.149],
      ],
      [0.003, 0.004, 0.003, 0],
      1,
      7,
    )
  }
  hoop(root, teal, 0, 0.297, 0.104, 0.126, 0.014)
  ball(root, yellow, 0, 0.287, 0.239, 0.044)
  bake(tail, false)
  bake(head, false)
  const shade = shadow(root, 0, 0, 0.75, 0.63)
  bake(root, false)
  return { root, head, tail, shade }
}

export function companions(parent, street) {
  const cycle = bicycle(parent),
    vespa = scooter(parent),
    kittenRig = kitten(parent)
  const bike = { id: 'bike', kind: 'bike', title: ['Sepeda', 'Bicycle'], start: [3.51, 0.25], rig: cycle }
  const motor = { id: 'motor', kind: 'motor', title: ['Motor', 'Scooter'], start: [6.8, 2.2], rig: vespa }
  const cat = { id: 'cat', kind: 'cat', title: ['Kucing', 'Cat'], start: [2.24, 1.96], rig: kittenRig }
  const items = [bike, motor, cat]
  const isVehicle = (it) => it === bike || it === motor
  let crank = 0,
    roll = 0,
    time = 0,
    stoop = 0
  function state() {
    return {
      bike: bike.active,
      motor: motor.active,
      cat: cat.active,
      crank,
      stoop,
      pet: cat.active && !bike.active && !motor.active ? Math.max(0, Math.sin(time * 1.94)) ** 8 : 0,
    }
  }
  function restore(data) {
    crank = 0
    for (const item of items) {
      item.from = null
      const saved = data?.[item.id]
      const use = valid(saved) && street.free(saved.x, saved.z)
      item.x = use ? saved.x : item.start[0]
      item.z = use ? saved.z : item.start[1]
      item.yaw = use ? saved.yaw : item === bike ? 1.35 : item === motor ? 1.5 : -0.96
      item.active = use && !!saved.active
    }
    if (bike.active && motor.active) motor.active = false
  }
  function save() {
    return Object.fromEntries(items.map(({ id, x, z, yaw, active }) => [id, { x, z, yaw, active }]))
  }
  function clearance(x, z, yaw) {
    return [-0.46, 0, 0.5].every((f) => street.free(x + Math.sin(yaw) * f, z + Math.cos(yaw) * f))
  }
  function transfer(item) {
    const model = item.rig.root
    item.from = { at: time, pos: model.position.clone(), angle: model.rotation.y }
  }
  function toggle(item, x, z, yaw) {
    const veh = isVehicle(item)
    if (item.active) {
      let found = false
      for (const a of [pi / 2, -pi / 2, 0, pi, 0.75, -0.75, 2.35, -2.35]) {
        const len = veh && Math.abs(Math.sin(a)) < 0.5 ? 1.24 : 0.92
        const u = x + Math.sin(yaw + a) * len,
          v = z + Math.cos(yaw + a) * len
        if (!(veh ? clearance(u, v, yaw) : street.free(u, v))) continue
        if (items.some((q) => q !== item && !q.active && Math.hypot(q.x - u, q.z - v) < 0.82)) continue
        Object.assign(item, { x: u, z: v, yaw: yaw + (item === cat ? pi : 0) })
        found = true
        break
      }
      if (!found) return false
    } else {
      // Cannot mount second vehicle while already riding another
      if (veh && (bike.active || motor.active)) return false
      if (veh && !clearance(x, z, yaw)) return false
    }
    transfer(item)
    if (veh && cat.active) transfer(cat)
    item.active = !item.active
    return true
  }
  function update(t, hero, delta, isFilm) {
    time = t
    stoop = 0
    const riding = bike.active || motor.active
    if (riding) {
      crank += delta * 2.32
      roll += delta / 0.299
    }
    const yaw = hero.rotation.y
    for (const item of items) {
      const c = item === cat,
        veh = isVehicle(item),
        held = item.active
      const model = item.rig.root
      // Hide 3D bike/scooter while mounted because hero-bike.webp & hero-motor.webp draw rider + vehicle seamlessly!
      model.visible = veh ? !held : !(held && isFilm)
      if (held) {
        item.x = hero.position.x
        item.z = hero.position.z
        item.yaw = yaw
        const off = c ? (riding ? 0.52 : 0.303) : 0
        model.position.copy(hero.position)
        model.position.x += Math.sin(yaw) * off
        model.position.z += Math.cos(yaw) * off
        model.position.y += c ? (riding ? 0.86 : 0.773) + 0.009 * Math.sin(t * 5) : 0
      } else {
        model.position.set(item.x, 0, item.z)
      }
      model.rotation.y = item.yaw + (held && c ? (riding ? -0.29 : -1.36) : 0)
      if (item.from) {
        const { pos, angle, at } = item.from
        const v = Math.min(1, (t - at) / 0.59),
          u = v * v * (3 - 2 * v)
        if (v >= 1 || pos.distanceTo(model.position) > 3) item.from = null
        else {
          model.position.lerp(pos, 1 - u)
          const da = angle - model.rotation.y
          model.rotation.y += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - u)
          if (c) {
            model.position.y += Math.sin(pi * u) * 0.094
            if (!riding) stoop = Math.sin(pi * u)
          }
        }
      }
    }
    kittenRig.shade.visible = !cat.active
    kittenRig.head.rotation.set(
      -0.06 + 0.044 * Math.sin(t * 2),
      Math.sin(t * 1.4) * 0.55,
      0.074 * Math.cos(t * 2.4),
    )
    kittenRig.tail.rotation.y = Math.sin(t * 2) * (cat.active ? 0.24 : 0.67)
    kittenRig.tail.rotation.z = cat.active && riding ? -0.59 : 0
    for (const wheel of cycle.wheels) wheel.rotation.x = roll
    for (const wheel of vespa.wheels) wheel.rotation.x = roll
    for (const { s, link, pedal } of cycle.pedals) {
      link.rotation.x = crank + (s < 0 ? pi : 0)
      pedal.rotation.x = -link.rotation.x
    }
  }
  return { items, save, restore, state, update, toggle, clearance, bike, motor, cat }
}
