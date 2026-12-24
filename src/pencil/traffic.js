import * as T from 'three'
import { at, node, length } from './track.js'

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function makeBrakeGlowTex() {
  const [cv, ctx] = makeCanvas(64, 64)
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31)
  g.addColorStop(0, 'rgba(255, 68, 52, 0.95)')
  g.addColorStop(0.4, 'rgba(255, 32, 24, 0.42)')
  g.addColorStop(1, 'rgba(220, 12, 12, 0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function makePlateTex(text, yellow = false) {
  const [cv, ctx] = makeCanvas(160, 48)
  ctx.fillStyle = yellow ? '#eab308' : '#f1f5f9'
  ctx.fillRect(0, 0, 160, 48)
  ctx.strokeStyle = '#18181b'
  ctx.lineWidth = 4
  ctx.strokeRect(2, 2, 156, 44)
  ctx.fillStyle = '#111827'
  ctx.font = '900 24px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 80, 21)
  ctx.font = '700 10px sans-serif'
  ctx.fillText('08 · 29', 80, 39)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function makeBoxTruckRearTex(variant) {
  const [cv, ctx] = makeCanvas(512, 512)
  // Weathered white aluminum cargo doors
  ctx.fillStyle = '#e8eaee'
  ctx.fillRect(0, 0, 512, 512)
  ctx.strokeStyle = '#9aa1ab'
  ctx.lineWidth = 8
  ctx.strokeRect(10, 10, 492, 492)
  // Vertical door seam & steel lock bars
  ctx.fillStyle = '#8b929c'
  ctx.fillRect(253, 10, 6, 492)
  ctx.fillRect(216, 10, 10, 492)
  ctx.fillRect(286, 10, 10, 492)

  const signs = [
    { bg: '#1d4ed8', fg: '#facc15', l1: '0 KM/JAM', l2: 'PAS BUAT BACA IKLAN', l3: 'JAKARTA MACET CLUB' },
    { bg: '#b91c1c', fg: '#ffffff', l1: 'JAGA JARAK', l2: 'ISINYA TELOR & SEMBAKO', l3: 'KLAKSON AJA BANG' },
    { bg: '#0f766e', fg: '#fde047', l1: 'PELAN-PELAN', l2: 'KUAHNYA TUMPAH', l3: 'NASI KOTAK SIAP ANTAR' },
    { bg: '#1e293b', fg: '#38bdf8', l1: 'ISINYA LAPTOP', l2: 'SAMA DEADLINE', l3: 'JANGAN DISENGGOL' },
  ][variant % 4]

  // Funny Jakarta rear billboard sticker on cargo box
  ctx.fillStyle = signs.bg
  ctx.fillRect(42, 74, 428, 300)
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 8
  ctx.strokeRect(42, 74, 428, 300)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = signs.fg
  ctx.font = '900 54px sans-serif'
  ctx.fillText(signs.l1, 256, 162)
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 30px sans-serif'
  ctx.fillText(signs.l2, 256, 232)
  ctx.fillStyle = 'rgba(255,255,255,0.82)'
  ctx.font = '700 22px sans-serif'
  ctx.fillText(signs.l3, 256, 308)

  // Red-white reflective safety strip at bottom
  for (let x = 24; x < 488; x += 48) {
    ctx.fillStyle = ((x / 48) | 0) % 2 === 0 ? '#dc2626' : '#f8fafc'
    ctx.fillRect(x, 456, 48, 22)
  }

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function buildMPV({ bodyColor, taxi = false, plate = 'B 1234 TBS' }, shared) {
  const g = new T.Group()
  const bodyMat = new T.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.42,
    envMapIntensity: 1.35,
  })

  // Sculpted lower MPV chassis (Indonesian Avanza/Veloz/Xpander proportions)
  const lower = new T.Mesh(shared.mpvLowerGeo, bodyMat)
  lower.position.set(0, 0.72, 0)
  lower.castShadow = true
  lower.receiveShadow = true
  g.add(lower)

  // Upper greenhouse cabin
  const cabin = new T.Mesh(shared.mpvCabinGeo, bodyMat)
  cabin.position.set(0, 1.42, -0.18)
  cabin.castShadow = true
  g.add(cabin)

  // Dark tinted windows (rear, front, side band)
  const sideGlass = new T.Mesh(shared.mpvSideGlassGeo, shared.glassMat)
  sideGlass.position.set(0, 1.42, -0.18)
  g.add(sideGlass)
  const rearGlass = new T.Mesh(shared.mpvRearGlassGeo, shared.glassMat)
  rearGlass.position.set(0, 1.42, 1.24)
  rearGlass.rotation.x = -0.18
  g.add(rearGlass)

  // Dark rear bumper diffuser + chrome trim
  const bumper = new T.Mesh(shared.bumperGeo, shared.darkTrimMat)
  bumper.position.set(0, 0.34, 2.18)
  g.add(bumper)

  // License plate
  const plateMesh = new T.Mesh(
    shared.plateGeo,
    new T.MeshBasicMaterial({ map: makePlateTex(plate, taxi) }),
  )
  plateMesh.position.set(0, 0.64, 2.26)
  g.add(plateMesh)

  // Glowing Red LED Taillights + 3rd High-Mount Brake Light
  for (const sx of [-0.76, 0.76]) {
    const tail = new T.Mesh(shared.tailGeo, shared.tailMat)
    tail.position.set(sx, 0.88, 2.24)
    g.add(tail)
    const halo = new T.Sprite(shared.brakeHaloMat)
    halo.position.set(sx, 0.88, 2.34)
    halo.scale.set(1.25, 0.85, 1)
    g.add(halo)
  }
  const topBrake = new T.Mesh(shared.topBrakeGeo, shared.tailMat)
  topBrake.position.set(0, 1.72, 1.26)
  g.add(topBrake)

  // Wet asphalt red brake-light reflection pool behind the car (signature TB Simatupang look!)
  const pool = new T.Mesh(shared.poolGeo, shared.poolMat)
  pool.position.set(0, 0.035, 3.05)
  g.add(pool)

  // Ground contact shadow
  const sh = new T.Mesh(shared.shadowGeo, shared.shadowMat)
  sh.position.set(0, 0.025, 0)
  g.add(sh)

  // 4 Wheels
  for (const [wx, wz] of [[-0.92, -1.35], [0.92, -1.35], [-0.92, 1.35], [0.92, 1.35]]) {
    const w = new T.Mesh(shared.wheelGeo, shared.tireMat)
    w.position.set(wx, 0.34, wz)
    g.add(w)
  }

  // Yellow glowing TAKSI roof sign for Jakarta Blue Taxi
  if (taxi) {
    const roofSign = new T.Mesh(shared.taxiSignGeo, shared.taxiSignMat)
    roofSign.position.set(0, 1.9, -0.35)
    g.add(roofSign)
  }

  return g
}

function buildBoxTruck(variant, shared) {
  const g = new T.Group()
  // Cab
  const cab = new T.Mesh(shared.cabGeo, shared.whiteTruckMat)
  cab.position.set(0, 1.35, -2.05)
  cab.castShadow = true
  g.add(cab)
  // Windshield
  const ws = new T.Mesh(shared.cabGlassGeo, shared.glassMat)
  ws.position.set(0, 1.68, -2.92)
  g.add(ws)
  // Tall Cargo Box
  const box = new T.Mesh(shared.cargoGeo, shared.cargoMat)
  box.position.set(0, 1.92, 0.65)
  box.castShadow = true
  g.add(box)
  // Funny Jakarta Rear Door Poster
  const rear = new T.Mesh(
    shared.rearPosterGeo,
    new T.MeshStandardMaterial({ map: makeBoxTruckRearTex(variant), roughness: 0.65, metalness: 0.12 }),
  )
  rear.position.set(0, 1.92, 2.87)
  g.add(rear)
  // Rear bumper & glowing taillights
  const bumper = new T.Mesh(shared.truckBumperGeo, shared.darkTrimMat)
  bumper.position.set(0, 0.44, 2.86)
  g.add(bumper)
  for (const sx of [-0.88, 0.88]) {
    const tail = new T.Mesh(shared.tailGeo, shared.tailMat)
    tail.position.set(sx, 0.56, 2.92)
    g.add(tail)
    const halo = new T.Sprite(shared.brakeHaloMat)
    halo.position.set(sx, 0.56, 3.0)
    halo.scale.set(1.2, 0.8, 1)
    g.add(halo)
  }
  const pool = new T.Mesh(shared.poolGeo, shared.poolMat)
  pool.position.set(0, 0.035, 3.65)
  g.add(pool)
  const sh = new T.Mesh(shared.truckShadowGeo, shared.shadowMat)
  sh.position.set(0, 0.025, 0.1)
  g.add(sh)
  for (const [wx, wz] of [[-1.02, -2.1], [1.02, -2.1], [-1.02, 1.45], [1.02, 1.45]]) {
    const w = new T.Mesh(shared.truckWheelGeo, shared.tireMat)
    w.position.set(wx, 0.42, wz)
    g.add(w)
  }
  return g
}

export function createJakartaTraffic(scene, tour) {
  const glowTex = makeBrakeGlowTex()
  const wheelGeo = new T.CylinderGeometry(0.34, 0.34, 0.26, 12)
  wheelGeo.rotateZ(Math.PI / 2)
  const truckWheelGeo = new T.CylinderGeometry(0.42, 0.42, 0.3, 12)
  truckWheelGeo.rotateZ(Math.PI / 2)

  const poolGeo = new T.PlaneGeometry(2.6, 2.4)
  poolGeo.rotateX(-Math.PI / 2)
  const shadowGeo = new T.PlaneGeometry(2.35, 4.7)
  shadowGeo.rotateX(-Math.PI / 2)
  const truckShadowGeo = new T.PlaneGeometry(2.65, 6.2)
  truckShadowGeo.rotateX(-Math.PI / 2)

  const shared = {
    mpvLowerGeo: new T.BoxGeometry(1.94, 0.84, 4.46),
    mpvCabinGeo: new T.BoxGeometry(1.74, 0.72, 2.76),
    mpvSideGlassGeo: new T.BoxGeometry(1.77, 0.52, 2.48),
    mpvRearGlassGeo: new T.PlaneGeometry(1.48, 0.54),
    bumperGeo: new T.BoxGeometry(1.96, 0.34, 0.18),
    plateGeo: new T.PlaneGeometry(0.56, 0.17),
    tailGeo: new T.BoxGeometry(0.42, 0.2, 0.08),
    topBrakeGeo: new T.BoxGeometry(0.44, 0.07, 0.06),
    taxiSignGeo: new T.BoxGeometry(0.62, 0.22, 0.28),
    cabGeo: new T.BoxGeometry(2.08, 1.85, 1.85),
    cabGlassGeo: new T.PlaneGeometry(1.86, 0.78),
    cargoGeo: new T.BoxGeometry(2.26, 2.45, 4.42),
    rearPosterGeo: new T.PlaneGeometry(2.2, 2.38),
    truckBumperGeo: new T.BoxGeometry(2.22, 0.24, 0.16),
    wheelGeo,
    truckWheelGeo,
    poolGeo,
    shadowGeo,
    truckShadowGeo,
    glassMat: new T.MeshStandardMaterial({ color: '#141a24', roughness: 0.14, metalness: 0.72 }),
    darkTrimMat: new T.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.82, metalness: 0.15 }),
    tireMat: new T.MeshStandardMaterial({ color: '#17191d', roughness: 0.9, metalness: 0.05 }),
    whiteTruckMat: new T.MeshStandardMaterial({ color: '#eef1f5', roughness: 0.42, metalness: 0.2 }),
    cargoMat: new T.MeshStandardMaterial({ color: '#e2e6ec', roughness: 0.55, metalness: 0.15 }),
    tailMat: new T.MeshStandardMaterial({
      color: '#ff2828',
      emissive: '#ff1e1e',
      emissiveIntensity: 3.2,
      roughness: 0.2,
    }),
    taxiSignMat: new T.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#f59e0b',
      emissiveIntensity: 1.6,
      roughness: 0.35,
    }),
    brakeHaloMat: new T.SpriteMaterial({
      map: glowTex,
      color: '#ff2e22',
      transparent: true,
      opacity: 0.85,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    poolMat: new T.MeshBasicMaterial({
      map: glowTex,
      color: '#ff261b',
      transparent: true,
      opacity: 0.42,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    shadowMat: new T.MeshBasicMaterial({
      color: '#07090e',
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  }

  // Authentic Jakarta vehicle fleet palette (Blue Taxi, Red Veloz, Pearl White, Black SUV, Silver MPV, Box Trucks)
  const specs = [
    { kind: 'mpv', bodyColor: '#5ba4d6', taxi: true, plate: 'B 1650 TBS' },
    { kind: 'mpv', bodyColor: '#b91c1c', plate: 'B 1234 TBS' },
    { kind: 'mpv', bodyColor: '#eef2f6', plate: 'B 2801 JKT' },
    { kind: 'truck', variant: 0 },
    { kind: 'mpv', bodyColor: '#232730', plate: 'B 1717 TBU' },
    { kind: 'mpv', bodyColor: '#64748b', plate: 'B 8920 KLM' },
    { kind: 'mpv', bodyColor: '#5ba4d6', taxi: true, plate: 'B 1945 TBS' },
    { kind: 'truck', variant: 1 },
    { kind: 'mpv', bodyColor: '#c81e1e', plate: 'B 2026 GNW' },
    { kind: 'mpv', bodyColor: '#f1f5f9', plate: 'B 1408 JKT' },
    { kind: 'truck', variant: 2 },
    { kind: 'mpv', bodyColor: '#1f2937', plate: 'B 7721 JKS' },
    { kind: 'truck', variant: 3 },
  ]

  // 34 lively traffic cars spread smoothly across the 3-4 Jakarta lanes (leaving plenty of weaving room!)
  const lanes = [-6.4, -2.5, 2.5, 6.4]
  const fleet = []
  const count = 34
  const spacing = length / count
  for (let i = 0; i < count; i++) {
    const spec = specs[i % specs.length]
    const meshObj = spec.kind === 'truck' ? buildBoxTruck(spec.variant, shared) : buildMPV(spec, shared)
    scene.add(meshObj)
    // Stagger lanes cleanly so player always has weaving gaps like NYELIP!
    const laneIdx = (i * 3 + (i % 2)) % lanes.length
    const baseS = (i * spacing + 42) % length
    const speed = spec.kind === 'truck' ? 11.5 : 14.5 + (i % 4) * 2.2
    fleet.push({
      obj: meshObj,
      s0: baseS,
      d: lanes[laneIdx] + ((i % 3) - 1) * 0.25,
      speed: tour ? speed * 0.92 : speed,
    })
  }

  const a = new T.Vector3()
  const b = new T.Vector3()
  const sideV = new T.Vector3()
  const rotM = new T.Matrix4()

  return (time) => {
    for (let i = 0; i < fleet.length; i++) {
      const car = fleet[i]
      const s = (car.s0 + time * car.speed) % length
      at(s, car.d, 0, car.obj.position)
      const n = node(s)
      const f = at(s + 1, 0, 0, a)
        .sub(at(s - 1, 0, 0, b))
        .normalize()
      sideV.crossVectors(f, n.up).normalize()
      car.obj.quaternion.setFromRotationMatrix(rotM.makeBasis(sideV, n.up, f.negate()))
    }
  }
}
