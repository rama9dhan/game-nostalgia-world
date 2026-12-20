import { group, bake, cyl, pole, hoop, box, ball, shadow, pi, ink, red, white, yellow, dark } from './art.js'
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
    const rim = hoop(root, 0xb2814e, 0, 0.833 + j * 0.036, 0.525, 0.135 + j * 0.012, 0.011)
    rim.scale.z *= 0.86
  }
  for (let j = 0; j < 14; j++) {
    const a = (j * pi) / 7
    pole(
      root,
      0x946134,
      [0.135 * Math.sin(a), 0.829, 0.525 + 0.116 * Math.cos(a)],
      [0.183 * Math.sin(a), 0.979, 0.525 + 0.157 * Math.cos(a)],
      0.017,
    )
  }
  cyl(root, 0x885739, 0, 0.822, 0.525, 0.263, 0.016)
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
  for (let i = 0; i < 7; i++)
    ball(tail, i % 2 ? fur : 0xaf5429, 0.044 * i, 0.007 * i * i, -0.007 * i, 0.083, 0.105, 0.081)
  bake(tail, false)
  bake(head, false)
  const shade = shadow(root, 0, 0, 0.75, 0.63)
  bake(root, false)
  return { root, head, tail, shade }
}
export function companions(parent, street) {
  const cycle = bicycle(parent),
    kittenRig = kitten(parent)
  const bike = { id: 'bike', kind: 'bike', title: ['Sepeda', 'Bicycle'], start: [3.51, 0.81], rig: cycle }
  const cat = { id: 'cat', kind: 'cat', title: ['Kucing', 'Cat'], start: [2.24, 1.96], rig: kittenRig }
  const items = [bike, cat]
  let crank = 0
  function state() {
    return { bike: bike.active, cat: cat.active, crank }
  }
  function restore(data) {
    crank = 0
    for (const item of items) {
      const saved = data?.[item.id]
      const use = valid(saved) && street.free(saved.x, saved.z)
      item.x = use ? saved.x : item.start[0]
      item.z = use ? saved.z : item.start[1]
      item.yaw = use ? saved.yaw : item === bike ? 1.35 : -0.96
      item.active = use && !!saved.active
    }
  }
  function save() {
    return Object.fromEntries(items.map(({ id, x, z, yaw, active }) => [id, { x, z, yaw, active }]))
  }
  function toggle(item, x, z, yaw) {
    if (item.active) {
      for (const a of [pi / 2, -pi / 2, 0, pi]) {
        const u = x + Math.sin(yaw + a) * 0.82,
          v = z + Math.cos(yaw + a) * 0.82
        if (!street.free(u, v)) continue
        x = u
        z = v
        break
      }
      Object.assign(item, { x, z, yaw: yaw + (item === cat ? pi : 0) })
    }
    item.active = !item.active
  }
  function update(t, hero, delta, isFilm) {
    if (bike.active) crank += delta * 3.63
    const yaw = hero.rotation.y
    for (const item of items) {
      const c = item === cat,
        held = item.active
      const model = item.rig.root
      model.visible = !(held && isFilm)
      if (held) {
        item.x = hero.position.x
        item.z = hero.position.z
        item.yaw = yaw
        const off = c ? (bike.active ? 0.53 : 0.254) : 0
        model.position.copy(hero.position)
        model.position.x += Math.sin(yaw) * off
        model.position.z += Math.cos(yaw) * off
        model.position.y += c ? (bike.active ? 0.841 : 0.746) + 0.009 * Math.sin(t * 5) : 0
      } else {
        model.position.set(item.x, 0, item.z)
      }
      model.rotation.y = item.yaw + (held && c ? -1.085 : 0)
    }
    kittenRig.shade.visible = !cat.active
    kittenRig.head.rotation.set(
      -0.06 + 0.044 * Math.sin(t * 2),
      Math.sin(t * 1.4) * 0.55,
      0.074 * Math.cos(t * 2.4),
    )
    kittenRig.tail.rotation.y = Math.sin(t * 2) * 0.67
    for (const wheel of cycle.wheels) wheel.rotation.x = crank
    for (const { s, link, pedal } of cycle.pedals) {
      link.rotation.x = crank + (s < 0 ? pi : 0)
      pedal.rotation.x = -link.rotation.x
    }
  }
  return { items, save, restore, state, update, toggle, bike, cat }
}
