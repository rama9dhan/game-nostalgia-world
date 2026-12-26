import * as T from 'three'
import { pi, paint } from './art.js'
import { valid } from './motion.js'
import { cat4DirSprite } from './pixel-world.js'

export function companions(parent, street, onMeow = () => {}, solo = false) {
  if (solo) {
    // Keep the stored companion state untouched while the solo review is active.
    let savedGear = {}
    return { cat: {}, items: [], strays: [], state: () => ({}),
      restore(data) { savedGear = data || {} }, save: () => savedGear,
      update() {}, poseBeside() {} }
  }
  // Loyal orange tabby cat (4-direction Cozy Nintendo 3D sprites, follows hero everywhere)
  const kittenRig = cat4DirSprite(parent, 'cat-orange', 0.86, 0.86, 0.56, 0.48)
  const cat = { id: 'cat', kind: 'cat', title: ['Kucing', 'Cat'], start: [1.45, 1.9], rig: kittenRig, walkCycle: 0 }
  const items = [cat]

  // 6 roaming village cats strolling freely on 100% unobstructed paths across Kampung Melati!
  const strayDefs = [
    { id: 'stray-0', coat: 'cat-calico', scale: 0.82, speed: 1.05, pts: [[-6.5, 4.6], [6.5, 4.6], [6.5, 5.8], [-6.5, 5.8]] }, // Belang Tiga — Jalan Utama
    { id: 'stray-1', coat: 'cat-tuxedo', scale: 0.84, speed: 1.12, pts: [[10.5, 4.4], [18.5, 4.4], [18.5, 5.6], [10.5, 5.6]] }, // Tuxedo — Warung Bu Sari
    { id: 'stray-2', coat: 'cat-grey',   scale: 0.82, speed: 0.98, pts: [[-17.5, 4.6], [-9.5, 4.6], [-9.5, 5.8], [-17.5, 5.8]] }, // Abu-Abu — Pos Ronda
    { id: 'stray-3', coat: 'cat-calico', scale: 0.84, speed: 1.08, pts: [[-5.0, 17.6], [5.5, 17.6], [5.5, 16.0], [-5.0, 16.0]] }, // Belang Tiga — Lapangan
    { id: 'stray-4', coat: 'cat-grey',   scale: 0.80, speed: 1.02, pts: [[-17.2, 17.6], [-10.2, 17.6], [-10.2, 18.8], [-17.2, 18.8]] }, // Abu-Abu — SD Tunas Jaya
    { id: 'stray-5', coat: 'cat-tuxedo', scale: 0.83, speed: 1.15, pts: [[-4.5, 30.4], [5.0, 30.4], [13.5, 30.4], [5.0, 31.0]] }, // Tuxedo — Pasar Malam & Arena Ceria
  ]
  const strays = strayDefs.map((d, idx) => {
    const rig = cat4DirSprite(parent, d.coat, d.scale, d.scale, 0.52, 0.44)
    const [sx, sz] = d.pts[0]
    return {
      ...d,
      kind: 'pet',
      title: ['Elus kucing', 'Pet cat'],
      rig,
      x: sx,
      z: sz,
      yaw: 0,
      wp: 1,
      pause: (idx * 1.1) % 2.4,
      walkCycle: idx * 0.9,
      strayIndex: idx,
    }
  })

  // Cute floating pink heart (♥) emote sprite texture for cats when petted/approached!
  const heartTex = paint(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64)
    c.fillStyle = 'rgba(255,250,240,0.92)'
    c.beginPath()
    c.arc(32, 30, 22, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#d96b8a'
    c.lineWidth = 3
    c.stroke()
    c.fillStyle = '#e84a76'
    c.font = 'bold 28px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('♥', 32, 32)
  })
  function makeHeart(rootObj) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, opacity: 0 }))
    sp.scale.set(0.46, 0.46, 1)
    sp.position.set(0, 1.05, 0)
    sp.visible = false
    rootObj.add(sp)
    return sp
  }
  const catHeart = makeHeart(kittenRig.root)
  const strayHearts = strays.map((sc) => makeHeart(sc.rig.root))
  let catHeartTimer = 0
  let catWasFar = false
  let poseTimer = 0
  let poseYaw = 0
  const strayHeartTimers = strays.map(() => 0)
  let time = 0,
    stoop = 0

  function state() {
    return {
      bike: false,
      cat: cat.active,
      crank: 0,
      stoop,
      pet: cat.active ? Math.max(0, Math.sin(time * 1.94)) ** 8 : 0,
    }
  }
  function restore(data) {
    cat.from = null
    const saved = data?.cat
    const use = valid(saved) && street.free(saved.x, saved.z)
    cat.x = use ? saved.x : cat.start[0]
    cat.z = use ? saved.z : cat.start[1]
    cat.yaw = use ? saved.yaw : -0.96
    cat.active = use && !!saved.active
  }
  function save() {
    return { cat: { x: cat.x, z: cat.z, yaw: cat.yaw, active: cat.active } }
  }
  function clearance(x, z) {
    return street.free(x, z)
  }
  function transfer(item) {
    const model = item.rig.root
    item.from = { at: time, pos: model.position.clone(), angle: model.rotation.y }
  }
  function toggle(item, x, z, yaw) {
    if (item !== cat) return false
    if (item.active) {
      let found = false
      for (const a of [pi / 2, -pi / 2, 0, pi, 0.75, -0.75, 2.35, -2.35]) {
        const u = x + Math.sin(yaw + a) * 0.92,
          v = z + Math.cos(yaw + a) * 0.92
        if (!street.free(u, v)) continue
        Object.assign(item, { x: u, z: v, yaw: yaw + pi })
        found = true
        break
      }
      if (!found) return false
    }
    transfer(item)
    item.active = !item.active
    if (item.active) {
      catHeartTimer = 2.4
      onMeow()
    }
    return true
  }
  function petStray(sc, hx, hz) {
    if (!sc || typeof sc.strayIndex !== 'number') return
    sc.pause = 2.6
    sc.yaw = Math.atan2(hx - sc.x, hz - sc.z)
    strayHeartTimers[sc.strayIndex] = 2.6
    onMeow()
  }
  function poseBeside(hx, hz, camAz) {
    catHeartTimer = 3.2
    onMeow()
    if (cat.active) return
    // Position orange cat neatly beside the hero facing the camera for Polaroid photos!
    const sideX = Math.cos(camAz)
    const sideZ = -Math.sin(camAz)
    for (const s of [0.82, -0.82, 0.55, -0.55]) {
      const px = hx + sideX * s + Math.sin(camAz) * 0.16
      const pz = hz + sideZ * s + Math.cos(camAz) * 0.16
      if (street.free(px, pz)) {
        cat.x = px
        cat.z = pz
        break
      }
    }
    poseYaw = camAz
    poseTimer = 3.4
  }
  function update(t, hero, _delta, isFilm, camAz = 0, night = 0, dt = 0, camPitch = 0.28) {
    time = t
    stoop = 0
    const yaw = hero.rotation.y
    const stepDt = dt > 0 ? Math.min(0.05, dt) : 0
    if (stepDt > 0 && poseTimer > 0) poseTimer = Math.max(0, poseTimer - stepDt)

    // 1. Loyal orange tabby cat
    const model = cat.rig.root
    const held = cat.active
    model.visible = true
    model.scale.setScalar(held ? .58 : 1)
    if (held) {
      cat.x = hero.position.x
      cat.z = hero.position.z
      cat.yaw = yaw
      model.position.copy(hero.position)
      model.position.x += Math.sin(yaw) * 0.24
      model.position.z += Math.cos(yaw) * 0.24
      model.position.y += 0.63 + 0.014 * Math.sin(t * 5)
      model.rotation.y = cat.yaw
      if (cat.from) {
        const { pos, angle, at } = cat.from
        const v = Math.min(1, (t - at) / 0.59),
          u = v * v * (3 - 2 * v)
        if (v >= 1 || pos.distanceTo(model.position) > 3) cat.from = null
        else {
          model.position.lerp(pos, 1 - u)
          const da = angle - model.rotation.y
          model.rotation.y += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - u)
          model.position.y += Math.sin(pi * u) * 0.094
          stoop = Math.sin(pi * u)
        }
      }
      cat.rig.updateView(camAz, night, -1, camPitch)
    } else {
      const hx = hero.position.x
      const hz = hero.position.z
      const tx = hx - Math.sin(yaw) * 1.05 + Math.cos(yaw) * 0.42
      const tz = hz - Math.cos(yaw) * 1.05 - Math.sin(yaw) * 0.42
      const dx = tx - cat.x
      const dz = tz - cat.z
      const dist = Math.hypot(dx, dz)
      const heroDist = Math.hypot(hx - cat.x, hz - cat.z)
      let moving = false

      if (poseTimer > 0) {
        cat.yaw = poseYaw
      } else if (stepDt > 0 && !isFilm) {
        if (heroDist > 13.5) {
          for (const ang of [pi, pi * 0.7, -pi * 0.7, pi * 0.5, -pi * 0.5, 0]) {
            const rx = hx + Math.sin(yaw + ang) * 1.15
            const rz = hz + Math.cos(yaw + ang) * 1.15
            if (street.free(rx, rz)) {
              cat.x = rx
              cat.z = rz
              break
            }
          }
        } else if (dist > 0.42 && heroDist > 0.88) {
          const maxSpd = dist > 3.2 ? 4.4 : 2.95
          const spd = Math.min(maxSpd, dist * 2.8)
          const vx = (dx / dist) * spd * stepDt
          const vz = (dz / dist) * spd * stepDt
          let moved = false
          if (street.free(cat.x + vx, cat.z + vz)) {
            cat.x += vx
            cat.z += vz
            moved = true
          } else {
            if (street.free(cat.x + vx, cat.z)) {
              cat.x += vx
              moved = true
            }
            if (street.free(cat.x, cat.z + vz)) {
              cat.z += vz
              moved = true
            }
          }
          if (moved) {
            moving = true
            cat.yaw = Math.atan2(dx, dz)
            cat.walkCycle += stepDt * (spd > 3.5 ? 10.5 : 7.8)
          }
        } else {
          cat.yaw = Math.atan2(hx - cat.x, hz - cat.z)
        }
      } else if (dist > 0.55 && heroDist > 0.95 && !isFilm) {
        moving = true
      }

      if (heroDist > 4.2) catWasFar = true
      if (heroDist < 1.85) {
        if (catWasFar) {
          catWasFar = false
          catHeartTimer = 2.4
          onMeow()
        } else if (!moving && Math.sin(t * 0.55) > 0.96 && catHeartTimer <= 0) {
          catHeartTimer = 1.8
        }
      }
      if (stepDt > 0 && catHeartTimer > 0) catHeartTimer = Math.max(0, catHeartTimer - stepDt)
      catHeart.visible = catHeartTimer > 0
      if (catHeart.visible) {
        const p = Math.min(1, catHeartTimer / 0.5)
        catHeart.material.opacity = p * 0.95
        catHeart.position.y = 0.98 + Math.sin(t * 5.2) * 0.08 + (1 - p) * 0.16
      }
      const hop = moving ? Math.abs(Math.sin(cat.walkCycle * 1.25)) * 0.045 : 0
      model.position.set(cat.x, hop, cat.z)
      model.rotation.y = cat.yaw
      cat.rig.updateView(camAz, night, moving ? cat.walkCycle : -1, camPitch)
    }

    // 2. 6 roaming village cats strolling freely along unobstructed Kampung Melati paths
    for (let si = 0; si < strays.length; si++) {
      const sc = strays[si]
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
            }
          }
        }
      } else {
        moving = sc.pause <= 0
      }
      const hop = moving ? Math.abs(Math.sin(sc.walkCycle * 1.25)) * 0.032 : 0
      sc.rig.root.position.set(sc.x, hop, sc.z)
      sc.rig.root.rotation.y = sc.yaw
      sc.rig.updateView(camAz, night, moving ? sc.walkCycle : -1, camPitch)
      const sd = Math.hypot(hero.position.x - sc.x, hero.position.z - sc.z)
      if (sd < 2.15 && strayHeartTimers[si] <= 0) {
        strayHeartTimers[si] = 2.2
        if (sd < 1.55) onMeow()
      }
      if (stepDt > 0 && strayHeartTimers[si] > 0) strayHeartTimers[si] = Math.max(0, strayHeartTimers[si] - stepDt)
      const sh = strayHearts[si]
      sh.visible = strayHeartTimers[si] > 0
      if (sh.visible) {
        const p = Math.min(1, strayHeartTimers[si] / 0.5)
        sh.material.opacity = p * 0.92
        sh.position.y = 0.92 + Math.sin(t * 5 + si) * 0.07 + (1 - p) * 0.14
      }
    }

    kittenRig.shade.visible = !cat.active
  }
  return { items, strays, save, restore, state, update, toggle, petStray, poseBeside, clearance, cat }
}
