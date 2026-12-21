import * as T from 'three'
import {
  hills,
  paint,
  pi,
  rnd,
  group,
  pole,
  bake,
  ink,
  box,
  wood,
  dark,
  light,
  white,
  red,
  yellow,
  teal,
  blue,
  sign,
  cyl,
  ball,
  bottle,
  jar,
  crate,
  bucket,
} from './art.js'

export function evening(scene, renderer) {
  const sky = new T.Mesh(
    new T.CylinderGeometry(92, 92, 115, 88, 1, true),
    new T.MeshBasicMaterial({ map: hills, side: T.BackSide, fog: false, depthWrite: false }),
  )
  sky.renderOrder = -10
  hills.wrapS = T.MirroredRepeatWrapping
  hills.repeat.set(3, 1)
  hills.offset.x = 0.21
  scene.background = new T.Color(0x729ec5)
  scene.fog = new T.FogExp2(0xffcfa0, 0.02)
  const hemi = new T.HemisphereLight(0xfff0dc, 0xb89684, 1.45)
  const sun = new T.DirectionalLight(0xffc978, 3.15)
  sun.position.set(38, 29, 42)
  sun.target.position.set(6, 0, 13)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -39, right: 39, top: 35, bottom: -35, near: 0.1, far: 112 })
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.022
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  scene.add(sky, hemi, sun, sun.target)

  const glow = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [s, v] of [
      [0, '#ffffff'],
      [0.12, '#ffe4a8cc'],
      [0.38, '#ffae5a52'],
      [1, '#ff782000'],
    ])
      g.addColorStop(s, v)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const wispTex = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30)
    g.addColorStop(0, 'rgba(255,244,225,0.42)')
    g.addColorStop(0.55, 'rgba(255,222,188,0.18)')
    g.addColorStop(1, 'rgba(255,210,175,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })

  // Controlled warm-dominant 2005 Indonesian night market bulb palette
  const warmPalette = [0xffe7a8, 0xffcc70, 0xffb852, 0xfff2cc, 0xffd784]
  function festoonColor(idx) {
    if (idx % 11 === 0) return 0xff8254 // restrained warm red-orange
    if (idx % 17 === 0) return 0xc6f0e4 // occasional muted aged fluorescent tint
    if (idx % 23 === 0) return 0xffa6c0 // sparse warm pink decorative accent
    return warmPalette[idx % warmPalette.length]
  }

  const bulbs = [],
    bulbColors = [],
    ground = [],
    poolColors = [],
    poolScales = []
  const tmpCol = new T.Color()
  const lamp = group(scene)

  function bulb(x, y, z, colorHex = 0xfff1bd, poolScale = 1, addPool = true) {
    bulbs.push(x, y, z)
    tmpCol.setHex(colorHex)
    bulbColors.push(tmpCol.r, tmpCol.g, tmpCol.b)
    if (addPool) {
      ground.push(x, 0.028, z + 0.22)
      poolColors.push(tmpCol.r, tmpCol.g, tmpCol.b)
      poolScales.push(poolScale)
    }
  }

  // A1. Main stall-front festoon string (z = 26.91)
  for (let i = 0; i < 27; i++) {
    const bx = -6 + i * 0.46
    const by = 3.4 - 0.79 * Math.abs(Math.sin((i * pi) / 13))
    bulb(bx, by, 26.91, festoonColor(i), 1.05)
  }

  // A2. Outer entrance poles, festoon string (z = 30.86), pennant flags & entrance banner
  const pennantColors = [red, yellow, teal, white, 0xf27e42]
  for (const x of [-5.6, 5.6]) {
    pole(lamp, wood, [x, 0, 30.86], [x, 4.18, 30.86], 0.1)
    box(lamp, dark, x, 0.22, 30.86, 0.24, 0.44, 0.24, 0.04)
    // Cross-brace at top of entrance pole
    pole(lamp, dark, [x, 3.45, 30.86], [x - Math.sign(x) * 0.52, 4.05, 30.86], 0.045)
    for (let i = 0; i < 13; i++) {
      const pt = (j) => [(x * j) / 6.5 - x, 3.98 - 0.74 * Math.sin((j * pi) / 13), 30.86]
      if (x > 0) {
        const p0 = pt(i),
          p1 = pt(i + 1)
        pole(lamp, ink, p0, p1, 0.018)
        bulb(p0[0], p0[1], p0[2], festoonColor(i + 5), 1.0)
        // Festive paper pennants hanging from the entrance wire
        if (i > 0 && i < 12) {
          const mx = (p0[0] + p1[0]) * 0.5
          const my = (p0[1] + p1[1]) * 0.5 - 0.14
          cyl(lamp, pennantColors[i % pennantColors.length], mx, my, 30.86, 0.22, 0.25, 0.04, 3).rotation.x = pi
        }
      }
    }
  }
  // Overhead hand-painted entrance banner high above clearance (y = 3.74)
  sign(lamp, '★  PASAR MALAM MELATI  ★', 0, 3.74, 30.86, 4.4, 0.56, 0x8f2d24, 0xfff1c6)
  for (const s of [-1, 1]) {
    pole(lamp, ink, [s * 2.18, 4.02, 30.86], [s * 2.18, 3.55, 30.86], 0.016)
    bulb(s * 2.24, 3.74, 30.94, 0xffd272, 0.85, false)
  }

  // A3. Diagonal cross-lane festoon strings (creates perspective canopy depth from entrance to stalls)
  for (const s of [-1, 1]) {
    const steps = 9
    const pt = (j) => {
      const u = j / steps
      return [
        T.MathUtils.lerp(s * 5.55, 0, u),
        T.MathUtils.lerp(3.92, 3.38, u) - 0.36 * Math.sin(u * pi),
        T.MathUtils.lerp(30.86, 26.91, u),
      ]
    }
    for (let i = 0; i < steps; i++) {
      const p0 = pt(i),
        p1 = pt(i + 1)
      pole(lamp, ink, p0, p1, 0.014)
      if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i * 3 + (s > 0 ? 2 : 7)), 0.9, i % 2 === 0)
    }
  }

  // A4. Mid-aisle festoon string (z = 28.9)
  for (let i = 0; i < 12; i++) {
    const pt = (j) => [-5.5 + (j / 12) * 11, 3.62 - 0.42 * Math.sin((j * pi) / 12), 28.9]
    const p0 = pt(i),
      p1 = pt(i + 1)
    pole(lamp, ink, p0, p1, 0.014)
    if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i + 9), 0.95, i % 2 === 1)
  }

  // B. Game stall interior hanging bulbs & fascia warm accents (4 stalls at z = 26)
  for (const [idx, sx] of [-4.5, -1.5, 1.5, 4.5].entries()) {
    // Interior bare bulb hanging under stall canopy
    pole(lamp, ink, [sx, 2.52, 25.92], [sx, 2.16, 25.92], 0.011)
    cyl(lamp, dark, sx, 2.21, 25.92, 0.14, 0.06, 0.35, 8) // enamel lampshade cone
    bulb(sx, 2.13, 25.92, idx === 3 ? 0xcff5ea : 0xffe096, 1.15, true)
    // Two fascia corner accent bulbs framing each game sign
    for (const side of [-1, 1]) {
      bulb(sx + side * 1.12, 2.38, 26.74, idx % 2 ? 0xffcf74 : 0xffe8b0, 0.65, false)
    }
  }

  // C. Village street lamps (unchanged coordinates)
  for (const x of [-14, 0, 14, 24, 34])
    for (const z of [-0.94, 12.03, 25.04]) {
      if (((x === 0 || x >= 24) && z > 0) || (x === -14 && z > 20)) continue
      pole(lamp, ink, [x, 2.98, z], [x, 2.48, z], 0.013)
      cyl(lamp, dark, x, 2.52, z, 0.16, 0.06, 0.3, 8)
      bulb(x, 2.43, z, 0xffe4a0, 1.0)
    }

  // D. Food counters behind the game stalls (z = 23) — rich Indonesian Pasar Malam kuliner row
  const foodMeta = [
    { x: -4.1, name: 'MARTABAK', accent: 0x8f3326, tubeCol: 0xffe09c, trim: yellow },
    { x: 0, name: 'SATE AYAM', accent: 0x743329, tubeCol: 0xffd082, trim: red },
    { x: 4.1, name: 'ES CAMPUR', accent: 0x265c58, tubeCol: 0xc4f2e6, trim: teal },
  ]
  for (const { x, name, accent, tubeCol, trim } of foodMeta) {
    // Structural timber posts + corner braces
    for (const s of [-1, 1]) {
      pole(lamp, wood, [x + s * 1.82, 0, 23], [x + s * 1.82, 2.96, 23], 0.095)
      pole(lamp, dark, [x + s * 1.82, 0, 22.15], [x + s * 1.82, 2.66, 22.15], 0.085)
      pole(lamp, wood, [x + s * 1.82, 2.32, 23], [x + s * 1.32, 2.86, 23], 0.055)
    }
    // Sloped corrugated roof with fascia trim
    box(lamp, accent, x, 2.92, 22.72, 4.08, 0.1, 2.34).rotation.x = 0.14
    box(lamp, trim, x, 2.74, 23.82, 4.08, 0.14, 0.07)
    // Back tarpaulin / wooden plank backdrop wall so counters have real depth
    box(lamp, 0x4b3328, x, 1.38, 22.12, 3.74, 2.54, 0.08)
    box(lamp, wood, x, 1.48, 22.24, 3.46, 0.07, 0.32) // rear stock shelf
    box(lamp, wood, x, 2.02, 22.24, 3.46, 0.07, 0.28) // upper shelf
    // Stock on rear shelves (jars, bottles, stacked containers)
    for (let k = -3; k <= 3; k++) {
      const sx = x + k * 0.44
      if (k % 2 === 0) jar(lamp, sx, 1.52, 22.24, k < 0 ? 0xe9bb75 : 0xd66845, red, 0.26, 0.16)
      else bottle(lamp, sx, 1.52, 22.24, k > 0 ? 0x2c6e58 : 0x5c3626, 0.28)
      if (Math.abs(k) <= 2) box(lamp, k % 2 ? 0xd9a86c : 0xc2543a, sx, 2.16, 22.24, 0.28, 0.22, 0.2, 0.04)
    }
    // Counter base with slatted wood front & overhanging tabletop
    box(lamp, wood, x, 0.49, 23, 3.76, 0.98, 0.78)
    for (let k = -4; k <= 4; k++) box(lamp, dark, x + k * 0.41, 0.49, 23.4, 0.04, 0.94, 0.03)
    box(lamp, light, x, 1.0, 23.02, 3.88, 0.09, 0.88, 0.03)
    // Under-counter crates & bucket
    crate(lamp, x - 1.35, 0.02, 22.55, trim, 0.44, 0.3, 0.34)
    bucket(lamp, x + 1.38, 0, 22.55, blue, 0.92)
    // Stall-specific hero cooking/display props on the counter
    if (x < 0) {
      // Martabak: glass etalase cabinet + round iron loyang griddle + condiment bottles
      box(lamp, 0xdfe8df, x - 0.85, 1.34, 23.02, 1.25, 0.62, 0.56, 0.03)
      box(lamp, dark, x - 0.85, 1.65, 23.02, 1.29, 0.05, 0.6)
      cyl(lamp, ink, x + 0.55, 1.1, 23.0, 0.62, 0.1, 1, 14) // loyang pan
      cyl(lamp, 0xf2b857, x + 0.55, 1.16, 23.0, 0.52, 0.04, 1, 12) // martabak batter
      for (let b = 0; b < 3; b++) bottle(lamp, x + 1.15 + b * 0.14, 1.05, 23.1, [red, 0x4c2b1e, yellow][b], 0.25)
    } else if (x === 0) {
      // Sate Ayam: long charcoal grill (panggangan) + glowing ember bed + bowl stacks + fan
      box(lamp, ink, x - 0.25, 1.16, 23.02, 1.68, 0.22, 0.46)
      box(lamp, 0xff6b28, x - 0.25, 1.28, 23.02, 1.54, 0.04, 0.36) // hot embers
      for (let s = -3; s <= 3; s++) pole(lamp, 0xc97b42, [x - 0.25 + s * 0.2, 1.32, 22.84], [x - 0.25 + s * 0.2, 1.32, 23.2], 0.022)
      for (let j = 0; j < 3; j++) {
        cyl(lamp, white, x + 1.05, 1.1 + j * 0.09, 23.04, 0.24, 0.08, 1.18, 10)
        cyl(lamp, red, x + 1.05, 1.1 + j * 0.09, 23.04, 0.245, 0.025, 1.15, 10)
      }
      jar(lamp, x - 1.35, 1.05, 23.08, 0x8b4a2b, yellow, 0.26, 0.2) // bumbu kacang
    } else {
      // Es Campur: colorful syrup bottles + insulated ice box + fruit bowls
      box(lamp, blue, x - 1.05, 1.24, 23.0, 0.82, 0.42, 0.52, 0.05) // thermos ice box
      box(lamp, white, x - 1.05, 1.46, 23.0, 0.85, 0.06, 0.55, 0.03)
      for (let j = 0; j < 5; j++) {
        bottle(lamp, x - 0.35 + j * 0.19, 1.05, 22.92, [red, 0x3ba65c, yellow, 0xe85a8a, 0xf29636][j], 0.32)
      }
      for (let j = 0; j < 3; j++) {
        cyl(lamp, 0xf3e5d0, x + 0.8 + j * 0.28, 1.14, 23.12, 0.22, 0.16, 1.2, 10)
        ball(lamp, [0xe85a8a, 0x62b85e, 0xf7c948][j], x + 0.8 + j * 0.28, 1.2, 23.12, 0.16, 0.08, 0.16, 7)
      }
    }
    // Hanging warm glowing lanterns (2 per food counter)
    for (const s of [-1, 1]) {
      const lx = x + s * 1.48
      ball(lamp, 0xd8532a, lx, 2.11, 23.42, 0.34, 0.48, 0.34)
      cyl(lamp, 0x652d24, lx, 1.86, 23.42, 0.18, 0.083)
      cyl(lamp, 0x652d24, lx, 2.34, 23.42, 0.16, 0.06)
      pole(lamp, ink, [lx, 2.34, 23.42], [lx, 2.84, 23.42], 0.016)
      bulb(lx, 2.11, 23.46, 0xff9248, 0.85, false)
    }
    // Under-canopy tube light fixture (TL lamp)
    box(lamp, white, x, 2.66, 23.22, 1.45, 0.065, 0.08)
    bulb(x - 0.45, 2.62, 23.28, tubeCol, 0.9, false)
    bulb(x + 0.45, 2.62, 23.28, tubeCol, 0.9, false)
    sign(lamp, name, x, 2.44, 23.38, 2.6, 0.49, accent)
    bulb(x, 2.02, 23.46, tubeCol, 1.1, true)
  }
  bake(lamp)

  // Additive glow point sprites with per-bulb warm/accent vertex colors
  const lamps = new T.BufferGeometry()
  lamps.setAttribute('position', new T.Float32BufferAttribute(bulbs, 3))
  lamps.setAttribute('color', new T.Float32BufferAttribute(bulbColors, 3))
  const lights = new T.Points(
    lamps,
    new T.PointsMaterial({
      vertexColors: true,
      map: glow,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      size: 1.38,
    }),
  )
  scene.add(lights)

  // Instanced emissive glass bulbs with per-instance colors
  const bulbCount = bulbs.length / 3
  const glass = new T.InstancedMesh(
    new T.SphereGeometry(0.063, 8, 5),
    new T.MeshBasicMaterial({ color: 0xffffff }),
    bulbCount,
  )
  const poolCount = ground.length / 3
  const pools = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    poolCount,
  )
  const m = new T.Object3D()
  const mat4 = new T.Matrix4()
  for (let i = 0; i < bulbCount; i++) {
    mat4.makeTranslation(bulbs[i * 3], bulbs[i * 3 + 1], bulbs[i * 3 + 2])
    glass.setMatrixAt(i, mat4)
    tmpCol.setRGB(bulbColors[i * 3], bulbColors[i * 3 + 1], bulbColors[i * 3 + 2])
    glass.setColorAt(i, tmpCol)
  }
  glass.instanceMatrix.needsUpdate = true
  if (glass.instanceColor) glass.instanceColor.needsUpdate = true

  for (let i = 0; i < poolCount; i++) {
    const sc = poolScales[i]
    m.position.set(ground[i * 3], ground[i * 3 + 1], ground[i * 3 + 2])
    m.scale.set(2.05 * sc, 3.45 * sc, 1)
    m.rotation.set(-pi / 2, 0, 0)
    m.updateMatrix()
    pools.setMatrixAt(i, m.matrix)
    tmpCol.setRGB(poolColors[i * 3], poolColors[i * 3 + 1], poolColors[i * 3 + 2])
    pools.setColorAt(i, tmpCol)
  }
  pools.instanceMatrix.needsUpdate = true
  if (pools.instanceColor) pools.instanceColor.needsUpdate = true
  scene.add(glass, pools)

  // Rising food-counter steam wisps (1 InstancedMesh draw call, zero per-frame allocs)
  const steamCount = 16
  const steamGeo = new T.PlaneGeometry(0.48, 0.48)
  const steamMat = new T.MeshBasicMaterial({
    map: wispTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.34,
    color: 0xffebd4,
  })
  const steam = new T.InstancedMesh(steamGeo, steamMat, steamCount)
  const steamSeeds = Array.from({ length: steamCount }, (_, i) => ({
    x: (i < 10 ? -0.25 + ((i % 5) - 2) * 0.28 : -3.55 + ((i % 3) - 1) * 0.22),
    z: 23.02 + ((i * 0.13) % 0.24) - 0.12,
    phase: (i * 0.618) % 1,
    speed: 0.26 + (i % 4) * 0.05,
    drift: 0.12 + (i % 3) * 0.06,
  }))
  const steamObj = new T.Object3D()
  scene.add(steam)

  // Shallow wet patches. Project multi-row virtual lamps below the road rather than
  // rendering a second mirrored village on phones.
  const reflections = new T.Mesh(
    new T.PlaneGeometry(14.6, 6.2),
    new T.ShaderMaterial({
      uniforms: { night: { value: 1 }, uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `varying vec3 p;
      uniform float night;
      uniform float uTime;
      void main(){
        vec2 q=p.xz;
        float w=sin(q.x*4.+sin(q.y*12.))+cos(q.y*7.4+q.x*.71)+sin(q.x*13.-q.y*5.);
        float wet=smoothstep(-1.15,.88,w)*smoothstep(0.,.65,7.2-abs(p.x))*smoothstep(0.,.6,3.0-abs(p.z-29.55));
        vec3 v=normalize(cameraPosition-p);
        float r=sin(q.y*233.+w+uTime*.8)*.11+sin(q.x*31.-q.y*98.)*.048;
        vec2 lamp=q-v.xz*(2.98/max(.1,v.y));
        vec2 d1=vec2((fract((lamp.x+r)*1.087)-.5)*2.7,(lamp.y-26.91+r)*.43);
        vec2 d2=vec2((fract((lamp.x+r)*.78)-.5)*2.9,(lamp.y-28.9+r)*.48);
        float a1=exp(-dot(d1,d1))*smoothstep(0.,1.,6.4-abs(lamp.x));
        float a2=exp(-dot(d2,d2))*smoothstep(0.,1.,5.8-abs(lamp.x))*.72;
        float a=clamp(a1+a2,0.,1.35);
        // Subtle warm tungsten dominant + faint teal/red market reflection tint on far right/left
        vec3 warmGlow=mix(vec3(1.68,.66,.16),vec3(.55,1.15,1.02),smoothstep(2.2,5.2,lamp.x)*.32);
        vec3 light=mix(vec3(.07,.06,.11),warmGlow,min(1.,a));
        gl_FragColor=vec4(light,night*wet*.74);
        #include <colorspace_fragment>
      }`,
    }),
  )
  reflections.rotation.x = -pi / 2
  reflections.position.set(0, 0.013, 29.55)
  scene.add(reflections)

  const puddle = new T.BufferGeometry()
  const v = [],
    c = []
  for (let i = 0; i < 340; i++) {
    const x = rnd() * 12.6 - 6.3,
      z = 26.9 + rnd() * 4.2
    const w = 0.03 + rnd() ** 3 * 0.58,
      d = rnd() * 0.072
    v.push(x - w, 0.032, z, x + w, 0.032, z, x, 0.032, z - d)
    const k = rnd() ** 2
    const tealTint = x > 2.8 && i % 5 === 0
    for (let j = 0; j < 3; j++)
      c.push(tealTint ? k * 0.42 : k, tealTint ? k * 0.85 : k * 0.48, tealTint ? k * 0.78 : k * 0.14)
  }
  puddle.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  puddle.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  const glints = new T.Mesh(
    puddle,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(glints)

  // Hybrid representative real-time PointLights (6 total, 0 shadow-casting, quality-budgeted)
  // [x, y, z, color, dist, decay, minQuality(0=low,1=mid,2=high), basePower, phase]
  const lanternDefs = [
    [-4.3, 2.35, 27.3, 0xffac52, 9.5, 1.6, 0, 14.5, 0.0], // West market booths (Pancing/Gelang)
    [4.3, 2.35, 27.3, 0xffaa4d, 9.5, 1.6, 0, 14.5, 1.9], // East market booths (Kaleng/Ping Pong)
    [14, 2.3, 1.15, 0xffb35c, 8.5, 1.6, 0, 3.4, 3.1], // Warung Bu Sari porch (always active)
    [-14, 2.35, 1.0, 0xffb052, 8.8, 1.6, 1, 3.8, 1.4], // Pos Ronda warm hanging bulb glow
    [0, 2.65, 27.65, 0xffc472, 10.2, 1.55, 1, 13.5, 0.8], // Central aisle hero fill & NPC rim
    [-2.0, 2.25, 23.65, 0xff9844, 8.6, 1.65, 1, 12.0, 2.4], // Martabak & Sate Ayam warm glow
    [4.0, 2.25, 23.65, 0xc4f0e2, 8.2, 1.65, 2, 10.5, 4.2], // Es Campur aged fluorescent accent
  ]
  const lanterns = lanternDefs.map(([x, y, z, color, dist, decay, minQ, power, phase]) => {
    const lightObj = new T.PointLight(color, 0, dist, decay)
    lightObj.position.set(x, y, z)
    lightObj.castShadow = false
    scene.add(lightObj)
    return { light: lightObj, minQ, power, phase, isAlwaysWarm: (y === 2.3 && x === 14) || (y === 2.35 && x === -14) }
  })

  const dusk = new T.Color(0xb5c4ff),
    day = new T.Color(0xffcfa0),
    night = new T.Color(0x4b4266)

  // Floating golden HD-2D fireflies & sunset motes along the village lane & Pasar Malam
  const fireflyCount = 48
  const ffBase = []
  const ffPos = new Float32Array(fireflyCount * 3)
  for (let i = 0; i < fireflyCount; i++) {
    const fx = -19 + rnd() * 54
    const fy = 0.65 + rnd() * 2.65
    const fz = -2.5 + rnd() * 33
    ffBase.push([fx, fy, fz, rnd() * pi * 2, 0.45 + rnd() * 0.65])
    ffPos[i * 3] = fx
    ffPos[i * 3 + 1] = fy
    ffPos[i * 3 + 2] = fz
  }
  const ffGeo = new T.BufferGeometry()
  ffGeo.setAttribute('position', new T.Float32BufferAttribute(ffPos, 3))
  const ffMat = new T.PointsMaterial({
    map: glow,
    color: 0xffdf7a,
    size: 0.34,
    transparent: true,
    opacity: 0.78,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const fireflies = new T.Points(ffGeo, ffMat)
  scene.add(fireflies)

  return {
    sun,
    lanterns,
    update(cam, z, override, quality = 'mid', t = 0) {
      const q = quality === 'low' ? 0 : quality === 'high' ? 2 : 1
      const k = override === null ? T.MathUtils.smoothstep(z, 18.7, 26) : Number(override)
      sky.position.copy(cam.position)
      sky.position.y += 38
      sky.material.color.setRGB(1 - 0.77 * k, 1 - 0.85 * k, 1 - 0.72 * k)
      scene.background.set(0x729ec5).multiply(sky.material.color)
      scene.fog.color.copy(day).lerp(night, k)
      hemi.color.set(0xfffaf5).lerp(dusk, k)
      hemi.intensity = 1.61 - k * 0.72
      sun.intensity = 2.76 - 2.36 * k

      // Gentle, non-distracting organic drift on real lights; respect quality budget
      for (const item of lanterns) {
        if (q < item.minQ) {
          item.light.intensity = 0
          continue
        }
        const drift = 1 + 0.035 * Math.sin(t * 1.45 + item.phase) + 0.018 * Math.sin(t * 3.7 + item.phase * 2.1)
        item.light.intensity = item.isAlwaysWarm
          ? (item.power + 4.8 * k) * drift
          : item.power * k * drift
      }

      lights.material.opacity = 0.16 + k * 0.84
      pools.material.opacity = (q === 0 ? 0.02 + k * 0.14 : 0.03 + k * 0.25)
      glints.material.opacity = q === 0 ? 0.01 + 0.18 * k : 0.02 + 0.38 * k
      reflections.material.uniforms.night.value = k
      reflections.material.uniforms.uTime.value = t

      // Update food steam only when near market and quality > low
      const showSteam = q > 0 && cam.position.distanceToSquared(lanterns[3].light.position) < 520
      steam.visible = showSteam
      if (showSteam) {
        steamMat.opacity = (0.14 + 0.24 * k) * (q === 2 ? 1 : 0.75)
        for (let i = 0; i < steamCount; i++) {
          const s = steamSeeds[i]
          const u = (s.phase + t * s.speed) % 1
          const fade = Math.sin(u * pi)
          const sc = (0.55 + u * 1.15) * fade
          steamObj.position.set(
            s.x + Math.sin(t * 1.3 + i) * s.drift * u,
            1.34 + u * 1.18,
            s.z + Math.cos(t * 1.1 + i) * 0.06 * u,
          )
          steamObj.quaternion.copy(cam.quaternion)
          steamObj.scale.set(sc, sc, sc)
          steamObj.updateMatrix()
          steam.setMatrixAt(i, steamObj.matrix)
        }
        steam.instanceMatrix.needsUpdate = true
      }
      // Gentle golden firefly drift (HD-2D atmospheric particles)
      fireflies.visible = q > 0
      if (q > 0) {
        const arr = ffGeo.attributes.position.array
        for (let i = 0; i < fireflyCount; i++) {
          const [bx, by, bz, ph, sp] = ffBase[i]
          arr[i * 3] = bx + Math.sin(t * sp + ph) * 0.45
          arr[i * 3 + 1] = by + Math.sin(t * sp * 1.35 + ph * 1.7) * 0.28
          arr[i * 3 + 2] = bz + Math.cos(t * sp * 0.9 + ph) * 0.42
        }
        ffGeo.attributes.position.needsUpdate = true
        ffMat.opacity = (0.52 + 0.36 * k) * (0.82 + 0.18 * Math.sin(t * 2.4))
      }
      return k
    },
  }
}
