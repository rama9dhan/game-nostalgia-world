import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { batch, V, ink, paper, mesh } from './art.js'
import { getMiniSkin } from './setup.js'
import { raceRig } from './race-model.js'

let softShadowTex
function getSoftShadowTex() {
  if (softShadowTex) return softShadowTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 10, 64, 64, 62)
  grad.addColorStop(0, 'rgba(7, 9, 19, 0.93)')
  grad.addColorStop(0.55, 'rgba(7, 9, 19, 0.68)')
  grad.addColorStop(1, 'rgba(12, 14, 24, 0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  softShadowTex = new T.CanvasTexture(c)
  return softShadowTex
}

// Smooth 14-point curved automotive cross-section loft (eliminates boxy flat faces!)
function buildSmoothLoft(sections, material, decalMode = 0, baseColor = '#ffffff', stripeColor = '#1c6be8') {
  const N = 14
  // Precompute smooth organic upper-arch profile (t from -1 to +1)
  const profile = []
  for (let i = 0; i < N; i++) {
    const a = (i / (N - 1)) * Math.PI // 0 (right keel) -> PI (left keel)
    const u = Math.cos(a) // +1 .. -1
    // Smooth rounded tumblehome & arched crown
    const hNorm = Math.pow(Math.sin(a), 0.72)
    profile.push([u, hNorm])
  }

  const positions = []
  const colors = []
  const indices = []
  const cBase = new T.Color(baseColor)
  const cStripe = new T.Color(stripeColor)

  for (let s = 0; s < sections.length; s++) {
    const [z, cx, hw, keel, crown] = sections[s]
    const span = crown - keel
    for (let i = 0; i < N; i++) {
      const [u, hn] = profile[i]
      // Slight rounded tuck at lower sill
      const x = cx + hw * u * (0.94 + 0.06 * Math.sin((i / (N - 1)) * Math.PI))
      const y = keel + span * hn
      positions.push(x, y, z)
      const isCenter = i >= 5 && i <= 8
      const isTwin = i === 4 || i === 5 || i === 8 || i === 9
      const tinted = (decalMode === 0 && isCenter) || (decalMode === 1 && isTwin)
      const col = tinted ? cStripe : cBase
      colors.push(col.r, col.g, col.b)
    }
  }

  for (let s = 0; s < sections.length - 1; s++) {
    const row0 = s * N
    const row1 = (s + 1) * N
    for (let i = 0; i < N - 1; i++) {
      const a = row0 + i
      const b = row0 + i + 1
      const c = row1 + i
      const d = row1 + i + 1
      indices.push(a, c, b, b, c, d)
    }
    // Underside keel closure
    indices.push(row0 + N - 1, row1 + N - 1, row0, row0, row1 + N - 1, row1)
  }

  // Front & rear end-caps
  for (let i = 1; i < N - 1; i++) {
    indices.push(0, i, i + 1)
    const last = (sections.length - 1) * N
    indices.push(last, last + i + 1, last + i)
  }

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return new T.Mesh(geo, material)
}

// Meshy fuselage points along +X. Align its ground plane to the physical axles.
function merapiRig(model,root,body,setup) {
  const wrap = new T.Group(), obj=model.modern.clone(true)
  wrap.add(obj)
  if(setup.paint||setup.decal)obj.traverse(m=>{
    if(!m.isMesh)return
    const mat=m.material=m.material.clone()
    const color=['#d51412','#12ca9b','#ab35f5','#ef7b14'][setup.paint]||'#d51412'
    mat.onBeforeCompile=shader=>{
      shader.uniforms.team27={value:new T.Color(color)}
      shader.fragmentShader='uniform vec3 team27;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 base=diffuseColor.rgb;
        float enamel=smoothstep(.065,.29,base.r-max(base.b,base.g));
        vec3 lacquer=team27*max(.08,base.r)*1.38;
        diffuseColor.rgb=mix(base,lacquer,enamel*${setup.paint?'1.':'0.'});
        ${setup.decal===2?'diffuseColor.rgb=mix(diffuseColor.rgb,lacquer,smoothstep(.49,.86,min(base.b,base.g)));':setup.decal===1?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.57,.094),smoothstep(.49,.86,min(base.b,base.g)));':''}`)
    }
    mat.customProgramCacheKey=()=>'merapi-'+setup.paint+'-'+setup.decal
  })
  obj.rotation.y+=Math.PI/2
  const box=new T.Box3().setFromObject(wrap,true), size=box.getSize(new T.Vector3())
  const center=box.getCenter(new T.Vector3())
  obj.position.sub(center.setY(box.min.y))
  wrap.scale.set(2.26/size.x,1.32/size.y,3.76/size.z)
  wrap.position.y=.014
  body.add(wrap)
  const wheels=[]
  for(const sign of [-1,1]) for(const z of [-1.16,1.40]){
    const hub=batch(root,{roughness:.39,metalness:.46})
    const rim=['#eeb74d','#f4f6ff','#df4031'][setup.rim]||'#efb95a'
    const disc=(col,r,w,dx)=>hub.cyl(col,sign*dx,0,0,r,w,0,Math.PI/2,28)
    disc('#191a20',.411,.31,0)
    disc(rim,.325,.025,.159)
    disc('#33303a',.264,.028,.166)
    for(let i=0;i<6;i++){
      const t=Math.PI*i/3
      hub.box(rim,.186*sign,.15*Math.cos(t),.15*Math.sin(t),.034,.27,.048,t)
    }
    disc('#eee5cf',.088,.048,.20)
    const wheel=hub.end()
    wheel.position.set(sign*.988,.411,z)
    wheels.push(wheel)
  }
  return {wheels}
}
export function buildCar(setup, model) {
  const root = new T.Group(),
    body = new T.Group()
  root.add(body)

  const skin = getMiniSkin(setup)
  const arch = skin.archetype || 'saber'
  const shell = setup.shell ?? skin.shell ?? 0

  const paint = skin.body
  const accent = skin.accent
  const trim = skin.trim
  const canopyCol = skin.canopy || '#16243d'
  const rim = setup.rim === 1 ? '#dce6f2' : setup.rim === 2 ? '#23242b' : skin.wheel
  const base = [ink, '#3f4b78', '#2b2830'][setup.frame] || ink
  const chrome = '#e2ebf5'
  const rubber = ['#1d1e24', '#2e2733', '#242b36'][setup.tire] || '#1d1e24'
  const wheels = [],
    rollers = []

  if (model) {
    const uniforms = {
      shellPaint: { value: new T.Color([paint, '#18c8a3', '#bc53ec', '#ff772c'][setup.paint] || paint) },
      stripePaint: { value: new T.Color(accent) },
      trimPaint: { value: new T.Color(trim) },
      rimPaint: { value: new T.Color(skin.id === 'magnum_saber' && !setup.rim ? '#ffffff' : rim) },
      glassPaint: { value: new T.Color(canopyCol) },
      tirePaint: { value: new T.Color(rubber) },
      framePaint: { value: new T.Color(base) },
      decalStyle: { value: setup.decal || 0 },
    }
    const rig = model.modern && skin.id==="merapi27" ? merapiRig(model,root,body,setup) : raceRig(model, root, body, uniforms, miniLivery)
    const details = batch(body, { roughness: 0.35, metalness: 0.32 })
    const motor = ['#596272', '#eb3823', '#31afed'][setup.motor]
    details.cyl(motor, 0, 0.635, 1.34, 0.102, 0.11, Math.PI / 2)
    if (setup.pad) details.box(trim, 0, 0.185, 1.37, 1.16, 0.06, 0.15)
    for (const s of [-1, 1]) {
      if (arch === 'buggy') details.cyl(chrome, s * 0.34, 0.71, 1.25, 0.056, 0.53, 0.38)
      if (arch === 'armored') details.box(trim, s * 0.94, 0.64, 0, 0.15, 0.16, 1.38)
      if (arch === 'needle') details.box(trim, s * 0.92, 0.75, -1, 0.045, 0.21, 0.55, 0.27)
      if (setup.roller) {
        const roller = batch(root, { roughness: 0.28, metalness: 0.42 })
        roller.cyl(chrome, 0, 0, 0, 0.047, 0.16)
        roller.cyl(rubber, 0, 0.04, 0, 0.15, 0.05)
        roller.cyl(accent, 0, 0.052, 0, 0.125, 0.055)
        roller.cyl(chrome, 0, 0.076, 0, 0.055, 0.046)
        const part = roller.end()
        part.position.set(s * 1.067, 0.51, -1.705)
        rollers.push(part)
      }
    }
    if (arch === 'armored') details.box(chrome, 0, 0.94, -0.15, 1.14, 0.045, 0.13)
    if (arch === 'needle') details.box(accent, 0, 1.02, 0.71, 0.06, 0.25, 0.79, -0.18)
    if (arch === 'aero') details.box(accent, 0, 0.8, -1.15, 1.82, 0.052, 0.19, 0.22)
    if (arch === 'buggy') details.box(accent, 0, 1, 0.37, 0.35, 0.12, 0.45)
    details.end()
    const tailMat = new T.MeshStandardMaterial({ color: '#bd0c19', emissive: '#ff131c' })
    const lamps = new T.InstancedMesh(new RoundedBoxGeometry(0.235, 0.052, 0.057, 2, 0.022), tailMat, 2)
    lamps.setMatrixAt(0, new T.Matrix4().makeTranslation(-0.74, 0.598, 1.334))
    lamps.setMatrixAt(1, new T.Matrix4().makeTranslation(0.74, 0.598, 1.334))
    body.add(lamps)
    return finishCar(root, body, rig.wheels, rollers, skin, tailMat)
  }

  // Smooth automotive clearcoat materials (vertex-colored for sculpted lofted shells!)
  const shellMat = new T.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.16,
    metalness: 0.22,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.45,
  })
  const accentMat = new T.MeshPhysicalMaterial({
    color: accent,
    roughness: 0.18,
    metalness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.4,
  })
  const trimMat = new T.MeshPhysicalMaterial({
    color: trim,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.85,
    envMapIntensity: 1.35,
  })
  const glassMat = new T.MeshPhysicalMaterial({
    color: canopyCol,
    roughness: 0.08,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.7,
  })
  const carbonMat = new T.MeshStandardMaterial({
    color: base,
    roughness: 0.42,
    metalness: 0.38,
    envMapIntensity: 1.1,
  })
  const chromeMat = new T.MeshStandardMaterial({
    color: chrome,
    roughness: 0.16,
    metalness: 0.88,
    envMapIntensity: 1.5,
  })
  const darkMat = new T.MeshStandardMaterial({
    color: '#181a22',
    roughness: 0.55,
    metalness: 0.25,
  })
  const tireMat = new T.MeshStandardMaterial({
    color: rubber,
    roughness: 0.78,
    metalness: 0.06,
  })
  const rimMat = new T.MeshStandardMaterial({
    color: rim,
    roughness: 0.24,
    metalness: 0.55,
    envMapIntensity: 1.35,
  })

  // 1. Sculpted Aerodynamic Monocoque Chassis & Carbon FRP Under-tray
  const floorTray = mesh(body, new RoundedBoxGeometry(1.36, 0.2, 3.04, 3, 0.06), carbonMat)
  floorTray.position.set(0, 0.26, 0.02)

  const sideSkirts = mesh(body, new RoundedBoxGeometry(2.04, 0.16, 1.12, 3, 0.05), accentMat)
  sideSkirts.position.set(0, 0.33, 0.04)

  // Rear diffuser with sculpted vertical strakes
  const diffBase = mesh(body, new RoundedBoxGeometry(1.18, 0.16, 0.32, 2, 0.04), darkMat)
  diffBase.position.set(0, 0.24, 1.56)
  for (const fx of [-0.42, -0.14, 0.14, 0.42]) {
    const fin = mesh(body, new RoundedBoxGeometry(0.035, 0.15, 0.28, 2, 0.01), trimMat)
    fin.position.set(fx, 0.23, 1.6)
  }

  // Visible tuned motor canister at rear
  const motorMat = new T.MeshStandardMaterial({
    color: ['#cfd6e6', '#f24b3a', '#42c2eb'][setup.motor],
    roughness: 0.28,
    metalness: 0.72,
  })
  const motorCan = mesh(body, new T.CylinderGeometry(0.16, 0.16, 0.74, 20), motorMat)
  motorCan.rotation.z = Math.PI / 2
  motorCan.position.set(0, 0.44, 1.46)
  if (setup.pad) {
    const pad = mesh(body, new RoundedBoxGeometry(1.24, 0.07, 0.12, 2, 0.02), trimMat)
    pad.position.set(0, 0.13, 1.68)
  }

  // 2. Smooth 14-Point Curved Main Monocoque Cowl (tailored per archetype!)
  const noseW = arch === 'needle' ? 0.18 : arch === 'armored' ? 0.52 : arch === 'buggy' ? 0.35 : 0.40
  const crownH = arch === 'buggy' ? 0.90 : arch === 'armored' ? 0.88 : 0.82
  const mainBody = buildSmoothLoft(
    [
      [-1.82, 0, noseW * 0.7, 0.25, 0.32],
      [-1.62, 0, noseW, 0.26, arch === 'needle' ? 0.39 : 0.44],
      [-1.18, 0, arch === 'armored' ? 0.64 : 0.56, 0.30, 0.63],
      [-0.55, 0, 0.52, 0.34, 0.75],
      [0.18, 0, 0.64, 0.35, crownH],
      [0.92, 0, 0.62, 0.36, 0.79],
      [1.46, 0, 0.48, 0.38, 0.60],
      [1.62, 0, 0.34, 0.38, 0.46],
    ],
    shellMat,
    setup.decal ?? 0,
    paint,
    accent,
  )
  body.add(mainBody)

  // Sculpted teardrop bubble cockpit canopy (smooth domed glass!)
  const canopyGeo = new T.SphereGeometry(0.46, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55)
  const canopy = mesh(body, canopyGeo, glassMat)
  canopy.scale.set(0.86, arch === 'buggy' ? 0.84 : 0.74, 1.62)
  canopy.position.set(0, 0.64, 0.1)

  // Curved nose accent fin & air intake vents
  const noseAccent = mesh(body, new RoundedBoxGeometry(arch === 'needle' ? 0.28 : 0.46, 0.06, 0.58, 3, 0.025), trimMat)
  noseAccent.position.set(0, 0.52, -1.24)
  noseAccent.rotation.x = 0.22

  // 3. Smooth Curved Wheel Arch Fenders (no boxy side slabs!)
  for (const side of [-1, 1]) {
    const x = side * 0.83
    if (arch === 'saber' || arch === 'aero') {
      const fender = buildSmoothLoft(
        [
          [-1.58, x, 0.16, 0.38, 0.54],
          [-1.32, x, 0.24, 0.64, 0.83],
          [-0.99, x, 0.26, 0.70, 0.89],
          [-0.64, x, 0.22, 0.64, 0.81],
          [-0.36, x, 0.17, 0.40, 0.66],
          [0.42, x, 0.17, 0.40, 0.64],
          [0.74, x, 0.25, 0.66, 0.82],
          [1.04, x, 0.26, 0.70, 0.88],
          [1.32, x, 0.24, 0.62, 0.81],
          [1.54, x, 0.16, 0.40, 0.58],
        ],
        shellMat,
        setup.decal ?? 0,
        paint,
        accent,
      )
      body.add(fender)
    } else {
      for (const z of [-1, 1]) {
        const w = arch === 'armored' ? 0.30 : 0.24
        const archFender = buildSmoothLoft(
          [
            [z * 1.54, x, w * 0.72, 0.36, 0.49],
            [z * 1.28, x, w, 0.64, arch === 'armored' ? 0.90 : 0.80],
            [z * 0.98, x, w * 1.04, 0.70, arch === 'armored' ? 0.94 : 0.84],
            [z * 0.66, x * 0.94, w * 0.86, 0.56, 0.72],
            [z * 0.40, x * 0.84, 0.14, 0.38, 0.52],
          ],
          shellMat,
          setup.decal ?? 0,
          paint,
          accent,
        )
        body.add(archFender)
      }
    }

    // Side cooling louvers
    for (let j = 0; j < 3; j++) {
      const vent = mesh(body, new RoundedBoxGeometry(0.16, 0.04, 0.07, 2, 0.012), darkMat)
      vent.position.set(side * 0.86, 0.48, j * 0.13 - 0.14)
      vent.rotation.y = side * 0.22
    }
  }

  // 4. Archetype Signature Sculpted Details
  if (arch === 'buggy') {
    const scoop = mesh(body, new RoundedBoxGeometry(0.36, 0.16, 0.56, 3, 0.05), accentMat)
    scoop.position.set(0, 1.08, 0.16)
    for (const side of [-0.34, 0.34]) {
      const pipe = mesh(body, new T.CylinderGeometry(0.068, 0.082, 0.66, 16), chromeMat)
      pipe.rotation.x = 0.42
      pipe.position.set(side, 0.68, 1.46)
    }
  } else if (arch === 'armored') {
    for (const side of [-1, 1]) {
      const bar = mesh(body, new T.CylinderGeometry(0.042, 0.042, 0.96, 14), chromeMat)
      bar.rotation.x = 0.42
      bar.position.set(side * 0.52, 0.86, -0.32)
      const guard = mesh(body, new RoundedBoxGeometry(0.18, 0.18, 1.48, 3, 0.05), trimMat)
      guard.position.set(side * 0.92, 0.64, -0.08)
    }
    const topBar = mesh(body, new T.CylinderGeometry(0.036, 0.036, 1.06, 14), chromeMat)
    topBar.rotation.z = Math.PI / 2
    topBar.position.set(0, 1.06, -0.18)
  } else if (arch === 'needle') {
    const fin = mesh(body, new RoundedBoxGeometry(0.06, 0.32, 0.96, 3, 0.025), accentMat)
    fin.position.set(0, 0.94, 0.82)
    fin.rotation.x = -0.16
    for (const side of [-1, 1]) {
      const blade = mesh(body, new RoundedBoxGeometry(0.08, 0.12, 0.88, 3, 0.03), trimMat)
      blade.position.set(side * 0.94, 0.56, -0.94)
      blade.rotation.y = side * 0.16
    }
  } else if (arch === 'aero') {
    // Sleek sculpted front bridge wing
    const fWing = mesh(body, new RoundedBoxGeometry(1.74, 0.055, 0.25, 3, 0.022), accentMat)
    fWing.position.set(0, 0.74, -1.24)
    fWing.rotation.x = 0.12
    const fLip = mesh(body, new RoundedBoxGeometry(1.52, 0.024, 0.09, 2, 0.01), trimMat)
    fLip.position.set(0, 0.79, -1.28)
    fLip.rotation.x = 0.12
  }

  // 5. Sculpted Cambered Rear Wing + Swept Endplates + Swan-neck Pylons
  const wingW = arch === 'aero' ? 2.28 : 2.12
  const wingY = arch === 'aero' ? 1.14 : 1.08
  const wingBlade = mesh(body, new RoundedBoxGeometry(wingW, 0.075, 0.44, 3, 0.032), accentMat)
  wingBlade.position.set(0, wingY, 1.33)
  wingBlade.rotation.x = -0.12
  const gurneyFlap = mesh(body, new RoundedBoxGeometry(wingW - 0.08, 0.028, 0.11, 2, 0.01), trimMat)
  gurneyFlap.position.set(0, wingY + 0.048, 1.44)
  gurneyFlap.rotation.x = -0.16
  if (arch === 'aero' || shell === 2) {
    const lowWing = mesh(body, new RoundedBoxGeometry(1.98, 0.048, 0.16, 2, 0.018), accentMat)
    lowWing.position.set(0, 0.94, 1.50)
  }
  for (const side of [-1, 1]) {
    const pylon = mesh(body, new RoundedBoxGeometry(0.085, 0.54, 0.18, 2, 0.025), accentMat)
    pylon.position.set(side * 0.44, 0.84, 1.29)
    pylon.rotation.x = 0.30
    const endplate = mesh(body, new RoundedBoxGeometry(0.06, 0.30, 0.56, 3, 0.025), accentMat)
    endplate.position.set(side * (wingW * 0.5), wingY + 0.01, 1.33)
    endplate.rotation.x = -0.08
    const epStripe = mesh(body, new RoundedBoxGeometry(0.016, 0.065, 0.36, 2, 0.006), trimMat)
    epStripe.position.set(side * (wingW * 0.5 + 0.032), wingY + 0.01, 1.33)
    epStripe.rotation.x = -0.08
  }

  // 6. Carbon FRP Bumpers, Precision Aluminum Guide Rollers (with O-rings) & Multi-Spoke Alloy Wheels!
  const tireGeo = new T.TorusGeometry(0.237, 0.098, 14, 28) // .335 rolling radius matches axle and wheel spin
  tireGeo.rotateY(Math.PI / 2)
  tireGeo.scale(1.80, 1, 1)
  const rollerRingGeo = new T.TorusGeometry(0.145, 0.032, 10, 22)
  rollerRingGeo.rotateX(Math.PI / 2)

  for (const z of [-1, 1]) {
    const bumper = mesh(body, new RoundedBoxGeometry(2.16, 0.095, 0.22, 3, 0.035), carbonMat)
    bumper.position.set(0, 0.23, z * 1.68)
    const axle = mesh(body, new T.CylinderGeometry(0.048, 0.048, 1.88, 12), chromeMat)
    axle.rotation.z = Math.PI / 2
    axle.position.set(0, 0.335, z * 1.026)

    for (const side of [-1, 1]) {
      const stay = mesh(body, new RoundedBoxGeometry(0.11, 0.085, 0.68, 2, 0.025), carbonMat)
      stay.position.set(side * 0.76, 0.26, z * 1.47)
      stay.rotation.y = side * z * 0.68

      // Machined aluminum guide rollers with rubber O-ring outer band
      const rGrp = new T.Group()
      const shaft = mesh(rGrp, new T.CylinderGeometry(0.046, 0.046, 0.34, 12), chromeMat)
      shaft.position.y = 0.02
      for (let i = 0; i <= setup.roller; i++) {
        const yOff = i * 0.145
        const disc = mesh(rGrp, new T.CylinderGeometry(0.145, 0.145, 0.056, 20), accentMat)
        disc.position.y = yOff
        const oring = mesh(rGrp, rollerRingGeo, tireMat)
        oring.position.y = yOff
        const cap = mesh(rGrp, new T.CylinderGeometry(0.062, 0.062, 0.072, 14), chromeMat)
        cap.position.y = yOff + 0.012
      }
      rGrp.position.set(side * 1.065, 0.36, z * 1.68)
      root.add(rGrp)
      rollers.push(rGrp)

      // Sculpted rounded rubber tire + 5-spoke metallic alloy wheel + chrome hub
      const wGrp = new T.Group()
      mesh(wGrp, tireGeo, tireMat)
      const innerDrum = mesh(wGrp, new T.CylinderGeometry(0.22, 0.22, 0.32, 22), darkMat)
      innerDrum.rotation.z = Math.PI / 2
      const rimFace = mesh(wGrp, new T.CylinderGeometry(0.235, 0.235, 0.035, 22), rimMat)
      rimFace.rotation.z = Math.PI / 2
      rimFace.position.x = side * 0.165
      for (let k = 0; k < 5; k++) {
        const spoke = mesh(wGrp, new RoundedBoxGeometry(0.032, 0.21, 0.044, 2, 0.01), rimMat)
        const ang = (k * Math.PI * 2) / 5
        spoke.position.set(side * 0.188, Math.cos(ang) * 0.105, Math.sin(ang) * 0.105)
        spoke.rotation.x = ang
      }
      const lug = mesh(wGrp, new T.CylinderGeometry(0.058, 0.058, 0.045, 14), chromeMat)
      lug.rotation.z = Math.PI / 2
      lug.position.x = side * 0.195
      wGrp.position.set(side * 0.865, 0.335, z * 1.026)
      root.add(wGrp)
      wheels.push(wGrp)
    }
  }

  // 7. Glowing LED Headlights & Twin Recessed Round LED Tail Lights
  const headMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#d8f0ff',
    emissiveIntensity: 1.5,
    roughness: 0.12,
  })
  const tailMat = new T.MeshStandardMaterial({
    color: '#ff2b2b',
    emissive: '#ff1e1e',
    emissiveIntensity: 1.4,
    roughness: 0.18,
  })
  for (const side of [-1, 1]) {
    const hLamp = mesh(body, new RoundedBoxGeometry(0.28, 0.045, 0.12, 2, 0.018), headMat)
    hLamp.position.set(side * 0.78, 0.50, -1.52)
    hLamp.rotation.x = -0.35
    hLamp.rotation.y = side * -0.15

    for (const off of [0.30, 0.48]) {
      const bezel = mesh(body, new T.CylinderGeometry(0.076, 0.076, 0.035, 16), darkMat)
      bezel.rotation.x = Math.PI / 2
      bezel.position.set(side * off, 0.51, 1.53)
      const lamp = mesh(body, new T.CylinderGeometry(0.058, 0.058, 0.045, 16), tailMat)
      lamp.rotation.x = Math.PI / 2
      lamp.position.set(side * off, 0.51, 1.545)
    }
  }

  return finishCar(root, body, wheels, rollers, skin, tailMat)
}

function finishCar(root, body, wheels, rollers, skin, tailMat) {
  // 8. Signature Skin-Matched Boost Afterburner (sleek dual plasma cones!)
  const fx = skin.boostFx || { primary: '#2aa4ff', secondary: '#ff3b4a', ring: '#9be2ff' }
  const glowMat = new T.MeshBasicMaterial({ color: fx.primary, transparent: true, opacity: 0.92 })
  const glow = mesh(root, new RoundedBoxGeometry(0.72, 0.10, 0.14, 2, 0.04), glowMat)
  glow.position.set(0, 0.44, 1.69)

  const outerConeGeo = new T.ConeGeometry(0.20, 1.22, 16)
  outerConeGeo.rotateX(Math.PI / 2)
  const innerConeGeo = new T.ConeGeometry(0.10, 0.88, 12)
  innerConeGeo.rotateX(Math.PI / 2)
  for (const side of [-0.28, 0.28]) {
    const outer = new T.Mesh(
      outerConeGeo,
      new T.MeshBasicMaterial({
        color: fx.primary,
        transparent: true,
        opacity: 0.58,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    outer.position.set(side, 0, 0.60)
    glow.add(outer)

    const inner = new T.Mesh(
      innerConeGeo,
      new T.MeshBasicMaterial({
        color: fx.secondary,
        transparent: true,
        opacity: 0.86,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    inner.position.set(side, 0, 0.42)
    glow.add(inner)
  }
  glow.visible = false

  // Soft contact shadow underneath the car
  const shadow = mesh(
    root,
    new T.PlaneGeometry(3.55, 5.22),
    new T.MeshBasicMaterial({ map: getSoftShadowTex(), transparent: true, opacity: 0.93, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, 0.025, 0)

  return { root, body, wheels, rollers, shadow, glow, tailMat, skin }
}

// Preserve the painted highlights, panel lines, vents and tyre lettering
// when changing the three colours of the reference livery.
const miniLivery = `
  vec3 p = localPoint;
  vec3 c = diffuseColor.rgb;
  float x = abs(p.x);
  float high = max(max(c.r,c.g),c.b);
  bool wheel = x > 0.62 && distance(vec2(p.y,abs(p.z)), vec2(0.36,1.0)) < 0.355;
  bool cockpit = x < 0.39 && p.y > 0.71 && p.z > -0.76 && p.z < 0.61;
  float blue = smoothstep(0.18,0.44,(c.b - max(c.r,c.g))/max(c.b,0.19));
  float red = smoothstep(0.18,0.44,(c.r - max(c.g,c.b))/max(c.r,0.19));
  if (wheel) {
    c = mix(tirePaint*(0.5 + high*23.0), rimPaint*high, smoothstep(0.03,0.18,high));
  } else if (cockpit && c.b > c.r * 1.4) {
    c = mix(c,glassPaint,0.36);
  } else if (max(blue, red) > 0.01 || high > 0.30) {
    vec3 basePaint = shellPaint*clamp(high*1.05,0.10,1.0);
    if (decalStyle > 0.5 && max(blue, red) > 0.25) basePaint = shellPaint*0.78;
    c = mix(c,basePaint,smoothstep(0.3,0.6,high));
    if (decalStyle < 0.5) {
      c = mix(c,stripePaint*clamp(high*1.36,0.12,1.0),blue);
      c = mix(c,trimPaint*clamp(high*1.35,0.12,1.0),red);
    } else {
      c = mix(c,basePaint,max(blue,red));
      if (decalStyle < 1.5 && p.y > 0.44 && abs(x-0.235) < 0.077)
        c = mix(c,stripePaint,0.92);
    }
  } else if (p.y < 0.41) {
    c = mix(c,framePaint,0.5);
  }
  diffuseColor.rgb = c;
`
