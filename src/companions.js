import { pi } from './art.js'
import { valid } from './motion.js'
import { pixelCompanionSprite } from './pixel-world.js'

export function companions(parent, street) {
  // 100% pure 4-direction rotating pixel-art sprites for bicycle, retro scooter, and cat (ZERO 3D geometry!)
  const cycle = pixelCompanionSprite(parent, 'comp-bike', 1.98, 1.58, 0.92, 1.35)
  const vespa = pixelCompanionSprite(parent, 'comp-motor', 2.08, 1.66, 1.0, 1.48)
  const kittenRig = pixelCompanionSprite(parent, 'comp-cat', 0.82, 0.82, 0.56, 0.48, 'comp-cat-walk')

  const bike = { id: 'bike', kind: 'bike', title: ['Sepeda', 'Bicycle'], start: [3.51, 0.25], rig: cycle }
  const motor = { id: 'motor', kind: 'motor', title: ['Motor', 'Scooter'], start: [6.8, 2.2], rig: vespa }
  const cat = { id: 'cat', kind: 'cat', title: ['Kucing', 'Cat'], start: [2.24, 1.96], rig: kittenRig }
  const items = [bike, motor, cat]
  const isVehicle = (it) => it === bike || it === motor
  let crank = 0,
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
      if (veh && (bike.active || motor.active)) return false
      if (veh && !clearance(x, z, yaw)) return false
    }
    transfer(item)
    if (veh && cat.active) transfer(cat)
    item.active = !item.active
    return true
  }
  function update(t, hero, delta, isFilm, camAz = 0, night = 0) {
    time = t
    stoop = 0
    const riding = bike.active || motor.active
    if (riding) crank += delta * 2.32
    const yaw = hero.rotation.y
    for (const item of items) {
      const c = item === cat,
        veh = isVehicle(item),
        held = item.active
      const model = item.rig.root
      model.visible = veh ? !held : !(held && (!riding || isFilm))
      if (held) {
        item.x = hero.position.x
        item.z = hero.position.z
        item.yaw = yaw
        const off = c ? (riding ? 0.52 : 0.34) : 0
        model.position.copy(hero.position)
        model.position.x += Math.sin(yaw) * off
        model.position.z += Math.cos(yaw) * off
        model.position.y += c ? (riding ? 0.86 : 0.78) + 0.014 * Math.sin(t * 5) : 0
      } else if (c) {
        // Gentle strolling cycle around cat's spot when resting on the ground
        const phase = t * 0.42
        const seg = phase % 2
        const walking = seg < 1.35
        const u = Math.min(1, seg / 1.35)
        const dir = Math.floor(phase / 2) % 2 === 0 ? 1 : -1
        const roamX = walking ? Math.sin(phase * Math.PI * 0.5) * 0.78 : Math.sin(Math.floor(phase / 2) * Math.PI * 0.5 + 1.35) * 0.78
        const wx = item.x + roamX * 0.75
        const wz = item.z + (walking ? Math.cos(phase * Math.PI * 0.5) * 0.14 : 0)
        const canStep = street.free(wx, wz)
        if (canStep && walking) {
          model.position.set(wx, Math.abs(Math.sin(t * 7.5)) * 0.025, wz)
          model.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5
        } else {
          model.position.set(canStep ? wx : item.x, 0, canStep ? wz : item.z)
          model.rotation.y = item.yaw
        }
        item.rig.updateView(camAz, night, canStep && walking ? t * 6.5 : -1, dir < 0)
        continue
      } else {
        model.position.set(item.x, 0, item.z)
      }
      model.rotation.y = item.yaw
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
      item.rig.updateView(camAz, night)
    }
    kittenRig.shade.visible = !cat.active
  }
  return { items, save, restore, state, update, toggle, clearance, bike, motor, cat }
}
