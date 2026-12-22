import { pi } from './art.js'
import { valid } from './motion.js'
import { pixelCompanionSprite } from './pixel-world.js'

export function companions(parent, street) {
  // 4-direction rotating Cozy Nintendo 3D sprites for bicycle, retro scooter, and loyal orange cat
  const cycle = pixelCompanionSprite(parent, 'comp-bike', 1.98, 1.58, 0.92, 1.35)
  const vespa = pixelCompanionSprite(parent, 'comp-motor', 2.08, 1.66, 1.0, 1.48)
  const kittenRig = pixelCompanionSprite(parent, 'comp-cat', 0.82, 0.82, 0.56, 0.48, 'comp-cat-walk')

  const bike = { id: 'bike', kind: 'bike', title: ['Sepeda', 'Bicycle'], start: [3.51, 0.25], rig: cycle }
  const motor = { id: 'motor', kind: 'motor', title: ['Motor', 'Scooter'], start: [6.8, 2.2], rig: vespa }
  const cat = { id: 'cat', kind: 'cat', title: ['Kucing', 'Cat'], start: [1.45, 1.9], rig: kittenRig, walkCycle: 0, flipX: false }
  const items = [bike, motor, cat]

  // 6 extra roaming village cats strolling freely around Kampung Melati paths!
  const strayDefs = [
    { tint: 0xf4e8d4, scale: 0.78, speed: 1.05, pts: [[-6.5, 4.6], [6.5, 4.6], [6.5, 6.2], [-6.5, 6.2]] }, // Jalan Utama Rumahku
    { tint: 0xcfd6de, scale: 0.80, speed: 1.12, pts: [[11.0, 4.5], [18.5, 4.5], [18.5, 2.0], [11.0, 2.0]] }, // Warung Bu Sari
    { tint: 0xdca57a, scale: 0.76, speed: 0.98, pts: [[-17.5, 4.6], [-9.5, 4.6], [-9.5, 6.3], [-17.5, 6.3]] }, // Pos Ronda
    { tint: 0xffe4b8, scale: 0.82, speed: 1.08, pts: [[-5.0, 17.6], [5.5, 17.6], [5.5, 15.8], [-5.0, 15.8]] }, // Lapangan
    { tint: 0xb9b0a6, scale: 0.77, speed: 1.02, pts: [[-17.2, 17.6], [-10.2, 17.6], [-10.2, 19.2], [-17.2, 19.2]] }, // SD Tunas Jaya
    { tint: 0xe8b588, scale: 0.79, speed: 1.15, pts: [[-4.5, 30.8], [5.0, 30.8], [13.5, 30.8], [5.0, 29.8]] }, // Pasar Malam & Arena Ceria
  ]
  const strays = strayDefs.map((d, idx) => {
    const rig = pixelCompanionSprite(parent, 'comp-cat', d.scale, d.scale, 0.52, 0.44, 'comp-cat-walk', d.tint)
    const [sx, sz] = d.pts[0]
    return {
      ...d,
      rig,
      x: sx,
      z: sz,
      yaw: 0,
      wp: 1,
      pause: (idx * 1.1) % 2.4,
      walkCycle: idx * 0.9,
      flipX: false,
    }
  })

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
  function update(t, hero, delta, isFilm, camAz = 0, night = 0, dt = 0) {
    time = t
    stoop = 0
    const riding = bike.active || motor.active
    if (riding) crank += delta * 2.32
    const yaw = hero.rotation.y
    const stepDt = dt > 0 ? Math.min(0.05, dt) : 0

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
        // Loyal orange tabby cat walks & follows the hero continuously across Kampung Melati!
        const hx = hero.position.x
        const hz = hero.position.z
        const tx = hx - Math.sin(yaw) * 1.05 + Math.cos(yaw) * 0.42
        const tz = hz - Math.cos(yaw) * 1.05 - Math.sin(yaw) * 0.42
        const dx = tx - item.x
        const dz = tz - item.z
        const dist = Math.hypot(dx, dz)
        const heroDist = Math.hypot(hx - item.x, hz - item.z)
        let moving = false

        if (stepDt > 0 && !isFilm) {
          if (heroDist > 13.5) {
            // Rejoin hero on a nearby walkable tile if hero fast-traveled or got far ahead
            for (const ang of [pi, pi * 0.7, -pi * 0.7, pi * 0.5, -pi * 0.5, 0]) {
              const rx = hx + Math.sin(yaw + ang) * 1.15
              const rz = hz + Math.cos(yaw + ang) * 1.15
              if (street.free(rx, rz)) {
                item.x = rx
                item.z = rz
                break
              }
            }
          } else if (dist > 0.42 && heroDist > 0.88) {
            const maxSpd = riding ? 6.6 : dist > 3.2 ? 4.4 : 2.95
            const spd = Math.min(maxSpd, dist * 2.8)
            const vx = (dx / dist) * spd * stepDt
            const vz = (dz / dist) * spd * stepDt
            let moved = false
            if (street.free(item.x + vx, item.z + vz)) {
              item.x += vx
              item.z += vz
              moved = true
            } else {
              if (street.free(item.x + vx, item.z)) {
                item.x += vx
                moved = true
              }
              if (street.free(item.x, item.z + vz)) {
                item.z += vz
                moved = true
              }
            }
            if (moved) {
              moving = true
              item.yaw = Math.atan2(dx, dz)
              item.walkCycle += stepDt * (spd > 3.5 ? 10.5 : 7.8)
              const relX = Math.cos(camAz) * dx - Math.sin(camAz) * dz
              if (Math.abs(relX) > 0.05) item.flipX = relX < 0
            }
          } else {
            item.yaw = Math.atan2(hx - item.x, hz - item.z)
          }
        } else if (dist > 0.55 && heroDist > 0.95 && !isFilm) {
          moving = true
        }

        const hop = moving ? Math.abs(Math.sin(item.walkCycle * 1.25)) * 0.045 : 0
        model.position.set(item.x, hop, item.z)
        model.rotation.y = item.yaw
        item.rig.updateView(camAz, night, moving ? item.walkCycle : -1, item.flipX)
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

    // Update the 6 roaming village cats strolling along Kampung Melati paths
    for (const sc of strays) {
      let moving = false
      if (stepDt > 0) {
        if (sc.pause > 0) {
          sc.pause -= stepDt
        } else {
          const [gx, gz] = sc.pts[sc.wp]
          const dx = gx - sc.x
          const dz = gz - sc.z
          const d = Math.hypot(dx, dz)
          if (d < 0.28) {
            sc.wp = (sc.wp + 1) % sc.pts.length
            sc.pause = 1.6 + ((sc.wp * 0.9) % 2.2)
          } else {
            const vx = (dx / d) * sc.speed * stepDt
            const vz = (dz / d) * sc.speed * stepDt
            if (street.free(sc.x + vx, sc.z + vz)) {
              sc.x += vx
              sc.z += vz
              moving = true
            } else {
              sc.wp = (sc.wp + 1) % sc.pts.length
              sc.pause = 0.8
            }
            if (moving) {
              sc.yaw = Math.atan2(dx, dz)
              sc.walkCycle += stepDt * 6.4
              const relX = Math.cos(camAz) * dx - Math.sin(camAz) * dz
              if (Math.abs(relX) > 0.04) sc.flipX = relX < 0
            }
          }
        }
      } else {
        moving = sc.pause <= 0
      }
      const hop = moving ? Math.abs(Math.sin(sc.walkCycle * 1.25)) * 0.032 : 0
      sc.rig.root.position.set(sc.x, hop, sc.z)
      sc.rig.root.rotation.y = sc.yaw
      sc.rig.updateView(camAz, night, moving ? sc.walkCycle : -1, sc.flipX)
    }

    kittenRig.shade.visible = !cat.active
  }
  return { items, save, restore, state, update, toggle, clearance, bike, motor, cat }
}
