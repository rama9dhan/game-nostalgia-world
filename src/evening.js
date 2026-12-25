import * as T from 'three'
import {
  hills,
  hillsDay,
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
  const skyUniforms = {
    uDay: { value: hillsDay },
    uEve: { value: hills },
    uMix: { value: 0.0 },
    uTint: { value: new T.Color(1, 1, 1) },
    uRepeat: { value: new T.Vector2(3, 1) },
  }
  const sky = new T.Mesh(
    new T.CylinderGeometry(92, 92, 115, 88, 1, true),
    new T.ShaderMaterial({
      uniforms: skyUniforms,
      side: T.BackSide,
      fog: false,
      depthWrite: false,
      vertexShader: `varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
      fragmentShader: `uniform sampler2D uDay;
      uniform sampler2D uEve;
      uniform float uMix;
      uniform vec3 uTint;
      uniform vec2 uRepeat;
      varying vec2 vUv;
      void main() {
        vec2 suv = vec2(vUv.x * uRepeat.x, vUv.y * uRepeat.y);
        vec3 col = mix(texture2D(uDay, suv).rgb, texture2D(uEve, suv).rgb, uMix) * uTint;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
  )
  sky.renderOrder = -10
  hills.wrapS = T.RepeatWrapping
  hills.repeat.set(3, 1)
  hills.offset.x = 0.0
  hillsDay.wrapS = T.RepeatWrapping
  hillsDay.repeat.set(3, 1)
  hillsDay.offset.x = 0.0
  scene.background = new T.Color(0x729ec5)
  scene.fog = new T.FogExp2(0xffcfa0, 0.017)
  const hemi = new T.HemisphereLight(0xe6f4ff, 0x9e9478, 1.32)
  const sun = new T.DirectionalLight(0xfff4dc, 2.15)
  sun.position.set(38, 29, 42)
  sun.target.position.set(6, 0, 13)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -39, right: 39, top: 35, bottom: -35, near: 0.1, far: 112 })
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.022
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  scene.add(sky, hemi, sun, sun.target)

  // Soft warm follow-light around hero so characters & faces stay crisp and well-lit even at night
  const heroLight = new T.PointLight(0xfff8ee, 0, 8.5, 1.45)
  heroLight.castShadow = false
  scene.add(heroLight)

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

  // Festive warm-dominant Indonesian night market bulb palette
  const warmPalette = [0xffe7a8, 0xffcc70, 0xffb852, 0xfff2cc, 0xffd784]
  function festoonColor(idx) {
    if (idx % 11 === 0) return 0xff8254 // warm red-orange
    if (idx % 17 === 0) return 0xc6f0e4 // nostalgic teal-white glow
    if (idx % 23 === 0) return 0xffa6c0 // warm pink festive accent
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

  // A1. Main Pasar Malam stall-front festoon string (z = 26.91)
  for (let i = 0; i < 27; i++) {
    const bx = -6 + i * 0.46
    const by = 3.4 - 0.79 * Math.abs(Math.sin((i * pi) / 13))
    bulb(bx, by, 26.91, festoonColor(i), 1.05)
  }

  // A2. Outer entrance poles neatly at southern fence border (z = 31.65), festoon string, pennant flags & banner
  const pennantColors = [red, yellow, teal, white, 0xf27e42]
  for (const x of [-5.8, 5.8]) {
    pole(lamp, wood, [x, 0, 31.65], [x, 4.18, 31.65], 0.1)
    box(lamp, dark, x, 0.22, 31.65, 0.24, 0.44, 0.24, 0.04)
    pole(lamp, dark, [x, 3.45, 31.65], [x - Math.sign(x) * 0.52, 4.05, 31.65], 0.045)
    for (let i = 0; i < 13; i++) {
      const pt = (j) => [(x * j) / 6.5 - x, 3.98 - 0.74 * Math.sin((j * pi) / 13), 31.65]
      if (x > 0) {
        const p0 = pt(i),
          p1 = pt(i + 1)
        pole(lamp, ink, p0, p1, 0.018)
        bulb(p0[0], p0[1], p0[2], festoonColor(i + 5), 1.0)
        if (i > 0 && i < 12) {
          const mx = (p0[0] + p1[0]) * 0.5
          const my = (p0[1] + p1[1]) * 0.5 - 0.14
          cyl(lamp, pennantColors[i % pennantColors.length], mx, my, 31.65, 0.22, 0.25, 0.04, 3).rotation.x = pi
        }
      }
    }
  }
  sign(lamp, '★  PASAR MALAM MELATI  ★', 0, 3.74, 31.65, 4.4, 0.56, 0x8f2d24, 0xfff1c6)
  for (const s of [-1, 1]) {
    pole(lamp, ink, [s * 2.18, 4.02, 31.65], [s * 2.18, 3.55, 31.65], 0.016)
    bulb(s * 2.24, 3.74, 31.73, 0xffd272, 0.85, false)
  }

  // A3. Diagonal cross-lane festoon strings over Pasar Malam (anchored between edge poles)
  for (const s of [-1, 1]) {
    const steps = 9
    const pt = (j) => {
      const u = j / steps
      return [
        T.MathUtils.lerp(s * 5.75, 0, u),
        T.MathUtils.lerp(3.92, 3.38, u) - 0.36 * Math.sin(u * pi),
        T.MathUtils.lerp(31.65, 26.91, u),
      ]
    }
    for (let i = 0; i < steps; i++) {
      const p0 = pt(i),
        p1 = pt(i + 1)
      pole(lamp, ink, p0, p1, 0.014)
      if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i * 3 + (s > 0 ? 2 : 7)), 0.9, i % 2 === 0)
    }
  }

  // A4. Mid-aisle festoon string over Pasar Malam (z = 29.1, anchored to side cables)
  for (let i = 0; i < 12; i++) {
    const pt = (j) => [-5.75 + (j / 12) * 11.5, 3.62 - 0.42 * Math.sin((j * pi) / 12), 29.1]
    const p0 = pt(i),
      p1 = pt(i + 1)
    pole(lamp, ink, p0, p1, 0.014)
    if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i + 9), 0.95, i % 2 === 1)
  }

  // A5. ARENA CERIA Festive Lights, Banners, Pennants & Hanging Lanterns (poles tucked at outer fence edge z = 31.65 & booth edge z = 26.85)
  for (const ax of [7.6, 20.1]) {
    pole(lamp, wood, [ax, 0, 31.65], [ax, 4.18, 31.65], 0.1)
    box(lamp, dark, ax, 0.22, 31.65, 0.24, 0.44, 0.24, 0.04)
    pole(lamp, dark, [ax, 3.45, 31.65], [ax + (ax < 13 ? 0.52 : -0.52), 4.05, 31.65], 0.045)
    pole(lamp, wood, [ax, 0, 26.85], [ax, 3.85, 26.85], 0.09)
    // Side tension wire connecting front & rear poles cleanly
    pole(lamp, ink, [ax, 3.92, 31.65], [ax, 3.72, 26.85], 0.014)
  }
  // Front entrance festoon string + colorful pennants across Arena Ceria (z = 31.65)
  for (let i = 0; i < 14; i++) {
    const pt = (j) => [7.6 + (j / 14) * 12.5, 3.98 - 0.68 * Math.sin((j * pi) / 14), 31.65]
    const p0 = pt(i),
      p1 = pt(i + 1)
    pole(lamp, ink, p0, p1, 0.018)
    bulb(p0[0], p0[1], p0[2], festoonColor(i + 2), 1.05)
    if (i > 0 && i < 13) {
      const mx = (p0[0] + p1[0]) * 0.5
      const my = (p0[1] + p1[1]) * 0.5 - 0.14
      cyl(lamp, pennantColors[(i + 2) % pennantColors.length], mx, my, 31.65, 0.22, 0.25, 0.04, 3).rotation.x = pi
    }
  }
  // Illuminated overhead banner for Arena Ceria
  sign(lamp, '★  ARENA CERIA  ★', 13.85, 3.74, 31.65, 3.8, 0.54, 0x1e5c56, 0xfff1c6)
  for (const s of [-1, 1]) {
    pole(lamp, ink, [13.85 + s * 1.88, 4.0, 31.65], [13.85 + s * 1.88, 3.55, 31.65], 0.016)
    bulb(13.85 + s * 1.94, 3.74, 31.73, 0xffd272, 0.85, false)
  }
  // Mid-aisle & booth-front festoon strings across Arena Ceria (z = 29.1 & z = 26.91)
  for (const fz of [29.1, 26.91]) {
    for (let i = 0; i < 14; i++) {
      const pt = (j) => [7.6 + (j / 14) * 12.5, (fz > 28 ? 3.65 : 3.45) - 0.48 * Math.sin((j * pi) / 14), fz]
      const p0 = pt(i),
        p1 = pt(i + 1)
      pole(lamp, ink, p0, p1, 0.014)
      if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i * 2 + (fz > 28 ? 4 : 11)), 1.0, i % 2 === 0)
    }
  }
  // Diagonal festive canopy strings & hanging red-gold lanterns across Arena Ceria
  for (const sx of [7.6, 20.1]) {
    const steps = 8
    const pt = (j) => {
      const u = j / steps
      return [
        T.MathUtils.lerp(sx, 13.85, u),
        T.MathUtils.lerp(3.9, 3.4, u) - 0.32 * Math.sin(u * pi),
        T.MathUtils.lerp(31.65, 26.91, u),
      ]
    }
    for (let i = 0; i < steps; i++) {
      const p0 = pt(i),
        p1 = pt(i + 1)
      pole(lamp, ink, p0, p1, 0.014)
      if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i * 3 + 5), 0.9, i % 2 === 1)
    }
  }
  for (const lx of [9.0, 12.0, 15.0, 18.0]) {
    ball(lamp, lx % 2 === 0 ? 0xe05832 : 0xe8a428, lx, 2.72, 26.91, 0.3, 0.42, 0.3)
    cyl(lamp, 0x5c2b1e, lx, 2.5, 26.91, 0.16, 0.06)
    cyl(lamp, 0x5c2b1e, lx, 2.94, 26.91, 0.15, 0.05)
    pole(lamp, ink, [lx, 2.94, 26.91], [lx, 3.35, 26.91], 0.014)
    bulb(lx, 2.72, 26.98, 0xffd270, 1.15, true)
  }

  // B. Game stall interior hanging bulbs & fascia warm accents (4 stalls at z = 26)
  for (const [idx, sx] of [-4.5, -1.5, 1.5, 4.5].entries()) {
    pole(lamp, ink, [sx, 2.52, 25.92], [sx, 2.16, 25.92], 0.011)
    cyl(lamp, dark, sx, 2.21, 25.92, 0.14, 0.06, 0.35, 8)
    bulb(sx, 2.13, 25.92, idx === 3 ? 0xcff5ea : 0xffe096, 1.15, true)
    for (const side of [-1, 1]) {
      bulb(sx + side * 1.12, 2.38, 26.74, idx % 2 ? 0xffcf74 : 0xffe8b0, 0.65, false)
    }
  }

  // C. Village street lamps + porch lamps for EVERY house, Sawah, Kebun Cabai, Lapangan & Bridge
  for (const x of [-26, -14, 0, 14, 24, 34])
    for (const z of [-0.94, 12.03, 25.04]) {
      if (((x === 0 || x >= 24) && z > 0) || (x <= -14 && z > 20)) continue
      pole(lamp, ink, [x, 2.98, z], [x, 2.48, z], 0.013)
      cyl(lamp, dark, x, 2.52, z, 0.16, 0.06, 0.3, 8)
      bulb(x, 2.43, z, 0xffe4a0, 1.15)
    }
  // Roadside & map-perimeter streetlamps — strictly placed along grass/curb/fence borders (NEVER in road centers!)
  const extraPosts = [
    // Main northern lane curb edges (z = 3.05 north curb, z = 6.35 south curb)
    [-18.8, 3.05], [-9.2, 3.05], [-5.2, 3.05], [5.2, 3.05], [9.2, 3.05], [19.2, 3.05],
    [-16.5, 6.35], [-6.5, 6.35], [6.5, 6.35], [13.5, 6.35], [21.8, 6.15],
    // Middle lane curb edges (SD Tunas Jaya / Lapangan / Toko Mainan: z = 16.05 & z = 19.35)
    [-18.8, 16.05], [-9.2, 16.05], [9.2, 16.05], [18.8, 16.05],
    [-16.5, 19.35], [-6.8, 19.35], [6.8, 19.35], [16.5, 19.35],
    // Lapangan outer corners (never in field center)
    [-6.6, 11.2], [6.6, 11.2],
    // North perimeter fence (z = -5.4)
    [-19.2, -5.4], [-9.2, -5.4], [0.8, -5.4], [10.8, -5.4], [20.8, -5.4], [30.8, -5.4],
    // West perimeter fence (x = -19.8)
    [-19.8, 2.6], [-19.8, 9.6], [-19.8, 16.6], [-19.8, 23.2], [-19.8, 30.2],
    // East perimeter fence (x = 35.4)
    [35.4, 2.6], [35.4, 9.2], [35.4, 15.6], [35.4, 22.0], [35.4, 28.5],
    // South perimeter fence (z = 31.85)
    [-17.5, 31.85], [-11.5, 31.85], [22.8, 31.85], [28.8, 31.85], [34.5, 31.85],
    // Sawah & Kebun Cabai bund edges (outside walkable path centers)
    [29.8, 10.2], [31.8, 22.4], [20.8, 21.8], [26.8, 6.15],
  ]
  for (const [lx, lz] of extraPosts) {
    pole(lamp, dark, [lx, 0, lz], [lx, 2.55, lz], 0.045)
    cyl(lamp, 0xffe6a8, lx, 2.58, lz, 0.18, 0.24, 0.18, 8)
    cyl(lamp, dark, lx, 2.74, lz, 0.24, 0.07, 0.12, 8)
    bulb(lx, 2.56, lz, 0xffe3a0, 1.35, true)
  }

  // D. Food counters behind the game stalls (z = 23)
  const foodMeta = [
    { x: -4.1, name: 'MARTABAK', accent: 0x8f3326, tubeCol: 0xffe09c, trim: yellow },
    { x: 0, name: 'BAKSO', accent: 0x8f2d24, tubeCol: 0xffd082, trim: red },
    { x: 4.1, name: 'ES CAMPUR', accent: 0x265c58, tubeCol: 0xc4f2e6, trim: teal },
  ]
  for (const { x, name, accent, tubeCol, trim } of foodMeta) {
    for (const s of [-1, 1]) {
      pole(lamp, wood, [x + s * 1.82, 0, 23], [x + s * 1.82, 2.96, 23], 0.095)
      pole(lamp, dark, [x + s * 1.82, 0, 22.15], [x + s * 1.82, 2.66, 22.15], 0.085)
      pole(lamp, wood, [x + s * 1.82, 2.32, 23], [x + s * 1.32, 2.86, 23], 0.055)
    }
    box(lamp, accent, x, 2.92, 22.72, 4.08, 0.1, 2.34).rotation.x = 0.14
    box(lamp, trim, x, 2.74, 23.82, 4.08, 0.14, 0.07)
    box(lamp, 0x4b3328, x, 1.38, 22.12, 3.74, 2.54, 0.08)
    box(lamp, wood, x, 1.48, 22.24, 3.46, 0.07, 0.32)
    box(lamp, wood, x, 2.02, 22.24, 3.46, 0.07, 0.28)
    for (let k = -3; k <= 3; k++) {
      const sx = x + k * 0.44
      if (k % 2 === 0) jar(lamp, sx, 1.52, 22.24, k < 0 ? 0xe9bb75 : 0xd66845, red, 0.26, 0.16)
      else bottle(lamp, sx, 1.52, 22.24, k > 0 ? 0x2c6e58 : 0x5c3626, 0.28)
      if (Math.abs(k) <= 2) box(lamp, k % 2 ? 0xd9a86c : 0xc2543a, sx, 2.16, 22.24, 0.28, 0.22, 0.2, 0.04)
    }
    box(lamp, wood, x, 0.49, 23, 3.76, 0.98, 0.78)
    for (let k = -4; k <= 4; k++) box(lamp, dark, x + k * 0.41, 0.49, 23.4, 0.04, 0.94, 0.03)
    box(lamp, light, x, 1.0, 23.02, 3.88, 0.09, 0.88, 0.03)
    crate(lamp, x - 1.35, 0.02, 22.55, trim, 0.44, 0.3, 0.34)
    bucket(lamp, x + 1.38, 0, 22.55, blue, 0.92)
    if (x < 0) {
      box(lamp, 0xdfe8df, x - 0.85, 1.34, 23.02, 1.25, 0.62, 0.56, 0.03)
      box(lamp, dark, x - 0.85, 1.65, 23.02, 1.29, 0.05, 0.6)
      cyl(lamp, ink, x + 0.55, 1.1, 23.0, 0.62, 0.1, 1, 14)
      cyl(lamp, 0xf2b857, x + 0.55, 1.16, 23.0, 0.52, 0.04, 1, 12)
      for (let b = 0; b < 3; b++) bottle(lamp, x + 1.15 + b * 0.14, 1.05, 23.1, [red, 0x4c2b1e, yellow][b], 0.25)
    } else if (x === 0) {
      box(lamp, ink, x - 0.25, 1.16, 23.02, 1.68, 0.22, 0.46)
      box(lamp, 0xff6b28, x - 0.25, 1.28, 23.02, 1.54, 0.04, 0.36)
      for (let s = -3; s <= 3; s++)
        pole(lamp, 0xc97b42, [x - 0.25 + s * 0.2, 1.32, 22.84], [x - 0.25 + s * 0.2, 1.32, 23.2], 0.022)
      for (let j = 0; j < 3; j++) {
        cyl(lamp, white, x + 1.05, 1.1 + j * 0.09, 23.04, 0.24, 0.08, 1.18, 10)
        cyl(lamp, red, x + 1.05, 1.1 + j * 0.09, 23.04, 0.245, 0.025, 1.15, 10)
      }
      jar(lamp, x - 1.35, 1.05, 23.08, 0x8b4a2b, yellow, 0.26, 0.2)
    } else {
      box(lamp, blue, x - 1.05, 1.24, 23.0, 0.82, 0.42, 0.52, 0.05)
      box(lamp, white, x - 1.05, 1.46, 23.0, 0.85, 0.06, 0.55, 0.03)
      for (let j = 0; j < 5; j++) {
        bottle(lamp, x - 0.35 + j * 0.19, 1.05, 22.92, [red, 0x3ba65c, yellow, 0xe85a8a, 0xf29636][j], 0.32)
      }
      for (let j = 0; j < 3; j++) {
        cyl(lamp, 0xf3e5d0, x + 0.8 + j * 0.28, 1.14, 23.12, 0.22, 0.16, 1.2, 10)
        ball(lamp, [0xe85a8a, 0x62b85e, 0xf7c948][j], x + 0.8 + j * 0.28, 1.2, 23.12, 0.16, 0.08, 0.16, 7)
      }
    }
    for (const s of [-1, 1]) {
      const lx = x + s * 1.48
      ball(lamp, 0xd8532a, lx, 2.11, 23.42, 0.34, 0.48, 0.34)
      cyl(lamp, 0x652d24, lx, 1.86, 23.42, 0.18, 0.083)
      cyl(lamp, 0x652d24, lx, 2.34, 23.42, 0.16, 0.06)
      pole(lamp, ink, [lx, 2.34, 23.42], [lx, 2.84, 23.42], 0.016)
      bulb(lx, 2.11, 23.46, 0xff9248, 0.85, false)
    }
    box(lamp, white, x, 2.66, 23.22, 1.45, 0.065, 0.08)
    bulb(x - 0.45, 2.62, 23.28, tubeCol, 0.9, false)
    bulb(x + 0.45, 2.62, 23.28, tubeCol, 0.9, false)
    sign(lamp, name, x, 2.44, 23.38, 2.6, 0.49, accent)
    bulb(x, 2.02, 23.46, tubeCol, 1.1, true)
  }
  bake(lamp)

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

  // Rising food-counter steam wisps
  const steamCount = 22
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
    x: i < 10 ? -0.25 + ((i % 5) - 2) * 0.28 : i < 16 ? -3.55 + ((i % 3) - 1) * 0.22 : -14.55 + ((i % 3) - 1) * 0.18,
    z: i < 16 ? 23.02 + ((i * 0.13) % 0.24) - 0.12 : 25.0 + ((i % 3) - 1) * 0.12,
    phase: (i * 0.618) % 1,
    speed: 0.26 + (i % 4) * 0.05,
    drift: 0.12 + (i % 3) * 0.06,
  }))
  const steamObj = new T.Object3D()
  scene.add(steam)

  // Shallow wet reflections extending across both Pasar Malam and Arena Ceria
  const reflections = new T.Mesh(
    new T.PlaneGeometry(26.5, 6.2),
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
        float wet=smoothstep(-1.15,.88,w)*smoothstep(0.,.65,13.0-abs(p.x-6.8))*smoothstep(0.,.6,3.0-abs(p.z-29.55));
        vec3 v=normalize(cameraPosition-p);
        float r=sin(q.y*233.+w+uTime*.8)*.11+sin(q.x*31.-q.y*98.)*.048;
        vec2 lamp=q-v.xz*(2.98/max(.1,v.y));
        vec2 d1=vec2((fract((lamp.x+r)*1.087)-.5)*2.7,(lamp.y-26.91+r)*.43);
        vec2 d2=vec2((fract((lamp.x+r)*.78)-.5)*2.9,(lamp.y-28.9+r)*.48);
        float a1=exp(-dot(d1,d1))*smoothstep(0.,1.,12.8-abs(lamp.x-6.8));
        float a2=exp(-dot(d2,d2))*smoothstep(0.,1.,12.0-abs(lamp.x-6.8))*.72;
        float a=clamp(a1+a2,0.,1.35);
        vec3 warmGlow=mix(vec3(1.68,.66,.16),vec3(.55,1.15,1.02),smoothstep(2.2,5.2,lamp.x)*.32);
        vec3 light=mix(vec3(.07,.06,.11),warmGlow,min(1.,a));
        gl_FragColor=vec4(light,night*wet*.72);
        #include <colorspace_fragment>
      }`,
    }),
  )
  reflections.rotation.x = -pi / 2
  reflections.position.set(6.8, 0.013, 29.55)
  scene.add(reflections)

  const puddle = new T.BufferGeometry()
  const v = [],
    c = []
  for (let i = 0; i < 420; i++) {
    const x = -6.3 + rnd() * 25.8,
      z = 26.9 + rnd() * 4.2
    const w = 0.03 + rnd() ** 3 * 0.58,
      d = rnd() * 0.072
    v.push(x - w, 0.032, z, x + w, 0.032, z, x, 0.032, z - d)
    const k = rnd() ** 2
    const tealTint = (x > 2.8 && x < 6.5) || (x > 11 && x < 16)
    for (let j = 0; j < 3; j++)
      c.push(
        tealTint && i % 4 === 0 ? k * 0.42 : k,
        tealTint && i % 4 === 0 ? k * 0.85 : k * 0.48,
        tealTint && i % 4 === 0 ? k * 0.78 : k * 0.14,
      )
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

  // Real-time PointLights including festive Arena Ceria illumination
  const lanternDefs = [
    [-4.8, 2.65, 27.6, 0xffd28e, 14.5, 1.4, 0, 10.5, 0.0], // West market booths
    [4.8, 2.65, 27.6, 0xffcf88, 14.5, 1.4, 0, 10.5, 1.9], // East market booths
    [10.8, 2.75, 28.0, 0xffd694, 15.0, 1.4, 0, 11.0, 1.1], // Arena Ceria west festive glow
    [17.0, 2.75, 28.0, 0xffd08c, 15.0, 1.4, 0, 11.0, 2.7], // Arena Ceria east festive glow
    [0.0, 2.95, 31.2, 0xffdca0, 15.0, 1.4, 0, 9.5, 0.5], // Pasar Malam front entrance
    [13.5, 2.95, 31.2, 0xffdca0, 15.0, 1.4, 0, 9.5, 2.1], // Arena Ceria front entrance
    [14, 2.3, 1.15, 0xffcb82, 9.5, 1.5, 0, 3.2, 3.1], // Warung Bu Sari porch
    [-14, 2.35, 1.0, 0xffc87d, 9.5, 1.5, 1, 3.2, 1.4], // Pos Ronda warm bulb
    [0, 2.75, 27.65, 0xffdca4, 14.5, 1.4, 1, 10.0, 0.8], // Central Pasar Malam aisle
    [-2.5, 2.45, 23.65, 0xffc57a, 13.5, 1.45, 1, 9.2, 2.4], // Martabak & Sate Ayam
    [4.2, 2.45, 23.65, 0xd8f5ec, 13.5, 1.45, 1, 8.8, 4.2], // Es Campur & rear walkway
    [-8.0, 2.65, 27.8, 0xffcf8a, 13.5, 1.45, 1, 8.8, 1.6], // West Pasar Malam flank
    [0.0, 2.6, 0.4, 0xffe0a8, 15.0, 1.3, 0, 8.2, 0.4], // Rumahku porch lamp
    [-14.0, 2.6, 1.2, 0xffe0a8, 15.0, 1.3, 0, 8.2, 1.2], // Pos Ronda area lamp
    [14.0, 2.6, 1.2, 0xffe0a8, 15.0, 1.3, 0, 8.2, 2.0], // Warung Bu Sari area lamp
    [-14.0, 2.7, 13.2, 0xffe0a8, 15.5, 1.3, 0, 8.5, 2.8], // SD Tunas Jaya lamp
    [14.0, 2.7, 13.2, 0xffe0a8, 15.5, 1.3, 0, 8.5, 3.6], // Toko Mainan lamp
    [-26.0, 2.6, 0.5, 0xffdca0, 16.0, 1.3, 1, 8.5, 0.9], // Rumah Barat 1
    [-26.0, 2.6, 13.0, 0xffdca0, 16.0, 1.3, 1, 8.5, 1.7], // Rumah Barat 2
    [26.0, 2.6, 0.5, 0xffdca0, 16.0, 1.3, 1, 8.5, 2.5], // Rumah Timur 1
    [34.0, 2.6, 0.5, 0xffdca0, 16.0, 1.3, 1, 8.5, 3.3], // Rumah Timur 2
    [0.0, 2.7, 15.0, 0xffe4b0, 16.0, 1.3, 1, 8.8, 0.7], // Lapangan lamp
    [24.5, 2.7, 7.2, 0xffe2a8, 15.0, 1.3, 1, 8.2, 1.5], // Jembatan lamp
    [29.0, 2.7, 16.0, 0xffe0a0, 16.5, 1.3, 1, 8.8, 2.3], // Pematang Sawah lamp
    [25.0, 2.7, 19.6, 0xffe0a0, 16.5, 1.3, 1, 8.8, 3.1], // Kebun Cabai lamp
    // Perimeter border warm PointLights
    [-19.4, 2.8, 8.6, 0xffe2a4, 18.0, 1.25, 1, 9.0, 0.5], // West edge mid
    [-19.4, 2.8, 22.8, 0xffe2a4, 18.0, 1.25, 1, 9.0, 1.3], // West edge south
    [35.2, 2.8, 8.6, 0xffe2a4, 18.0, 1.25, 1, 9.0, 2.1], // East edge mid
    [35.2, 2.8, 21.0, 0xffe2a4, 18.0, 1.25, 1, 9.0, 2.9], // East edge south
    [0.0, 2.8, -5.2, 0xffe4aa, 18.0, 1.25, 1, 8.5, 1.1], // North edge center
    [26.5, 2.8, 31.6, 0xffe2a4, 18.0, 1.25, 1, 9.0, 3.4], // South-east edge
    [-14.5, 2.8, 31.6, 0xffe2a4, 18.0, 1.25, 1, 9.0, 2.6], // South-west edge
  ]
  const lanterns = lanternDefs.map(([x, y, z, color, dist, decay, minQ, power, phase]) => {
    const lightObj = new T.PointLight(color, 0, dist, decay)
    lightObj.position.set(x, y, z)
    lightObj.castShadow = false
    scene.add(lightObj)
    return {
      light: lightObj,
      minQ,
      power,
      phase,
      isAlwaysWarm: (y === 2.3 && x === 14) || (y === 2.35 && x === -14),
    }
  })

  // 4 distinct Pagi / Siang / Sore / Malam lighting moods sharing the same crisp village hills backdrop
  const PRESETS = {
    morning: {
      // PAGI: Luminous golden-pastel morning sunrise with warm atmospheric glow
      skyMap: hillsDay,
      skyRgb: [1.09, 1.02, 0.96],
      bg: new T.Color(0x98d4f8),
      fog: new T.Color(0xf5ecdf),
      fogDensity: 0.0036,
      hemiSky: new T.Color(0xfff3de),
      hemiGround: new T.Color(0xa89b7c),
      hemiI: 1.38,
      sunCol: new T.Color(0xffe2a4),
      sunI: 2.78,
      sunPos: [48, 28, 32],
      nightAmt: 0.0,
    },
    noon: {
      // SIANG: Radiant vibrant tropical daylight with lush bounce light
      skyMap: hillsDay,
      skyRgb: [1.08, 1.10, 1.14],
      bg: new T.Color(0x5ab5f7),
      fog: new T.Color(0xe2f3ff),
      fogDensity: 0.0020,
      hemiSky: new T.Color(0xf4fbff),
      hemiGround: new T.Color(0xb0a486),
      hemiI: 1.50,
      sunCol: new T.Color(0xfffcf0),
      sunI: 3.05,
      sunPos: [12, 62, 18],
      nightAmt: 0.0,
    },
    evening: {
      // SORE: Dramatic cinematic golden-amber sunset glow across Kampung Melati
      skyMap: hillsDay,
      skyRgb: [1.20, 0.80, 0.56],
      bg: new T.Color(0xdf7c44),
      fog: new T.Color(0xf6b882),
      fogDensity: 0.0050,
      hemiSky: new T.Color(0xffdbb0),
      hemiGround: new T.Color(0x986e54),
      hemiI: 1.18,
      sunCol: new T.Color(0xff9f42),
      sunI: 2.95,
      sunPos: [44, 16, 36],
      nightAmt: 0.22,
    },
    night: {
      // MALAM: Darker atmospheric moonlit indigo (same backdrop) so lanterns & fireflies truly shine
      skyMap: hillsDay,
      skyRgb: [0.20, 0.28, 0.52],
      bg: new T.Color(0x131d38),
      fog: new T.Color(0x1a2748),
      fogDensity: 0.0068,
      hemiSky: new T.Color(0x6d92d6),
      hemiGround: new T.Color(0x303852),
      hemiI: 0.68,
      sunCol: new T.Color(0x88b4ff),
      sunI: 0.64,
      sunPos: [-28, 36, 32],
      nightAmt: 1.0,
    },
  }

  // Floating golden HD-2D fireflies (kunang-kunang) — lush & luminous at night!
  const fireflyCount = 180
  const ffBase = []
  const ffPos = new Float32Array(fireflyCount * 3)
  for (let i = 0; i < fireflyCount; i++) {
    const fx = -22 + rnd() * 62
    const fy = 0.52 + rnd() * 3.1
    const fz = -4.0 + rnd() * 38
    ffBase.push([fx, fy, fz, rnd() * pi * 2, 0.42 + rnd() * 0.72])
    ffPos[i * 3] = fx
    ffPos[i * 3 + 1] = fy
    ffPos[i * 3 + 2] = fz
  }
  const ffGeo = new T.BufferGeometry()
  ffGeo.setAttribute('position', new T.Float32BufferAttribute(ffPos, 3))
  const ffMat = new T.PointsMaterial({
    map: glow,
    color: 0xffdf7a,
    size: 0.42,
    transparent: true,
    opacity: 0.88,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const fireflies = new T.Points(ffGeo, ffMat)
  scene.add(fireflies)

  // Volumetric angled God-Ray sunbeam shafts filtering through the village canopies (Critterz atmosphere!)
  const rayUniforms = { uAlpha: { value: 0.22 }, uColor: { value: new T.Color(0xfff5d8) }, uTime: { value: 0 } }
  const rayMat = new T.ShaderMaterial({
    uniforms: rayUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
    fragmentShader: `uniform float uAlpha; uniform vec3 uColor; uniform float uTime;
    varying vec2 vUv;
    void main() {
      float edgeX = sin(vUv.x * 3.14159);
      edgeX = pow(max(0.0, edgeX), 1.8);
      float edgeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
      float shimmer = 0.86 + 0.14 * sin(uTime * 0.7 + vUv.x * 6.0);
      gl_FragColor = vec4(uColor, edgeX * edgeY * shimmer * uAlpha);
    }`,
  })
  const rayGroup = group(scene)
  const raySpots = [
    [-16.0, 4.5, 2.5, 4.6, 12.5, 0.31],
    [-10.5, 4.4, 4.2, 4.4, 12.0, 0.28],
    [-2.0, 4.7, 4.6, 5.2, 13.0, 0.27],
    [9.5, 4.6, 4.0, 4.8, 12.4, 0.30],
    [18.5, 4.6, 4.8, 5.0, 12.6, 0.28],
    [23.5, 4.8, 9.0, 5.4, 13.2, 0.26],
    [29.5, 4.9, 15.8, 5.8, 13.5, 0.28],
    [-14.5, 4.5, 15.5, 4.8, 12.4, 0.30],
    [-2.5, 4.6, 14.2, 5.2, 12.8, 0.27],
    [5.0, 4.6, 15.6, 5.0, 12.6, 0.26],
    [14.0, 4.5, 16.0, 4.8, 12.2, 0.29],
  ]
  for (const [rx, ry, rz, rw, rh, tilt] of raySpots) {
    const shaft = new T.Mesh(new T.PlaneGeometry(rw, rh), rayMat)
    shaft.position.set(rx, ry, rz)
    shaft.rotation.set(0.08, -0.35, -tilt)
    shaft.renderOrder = 4
    rayGroup.add(shaft)
  }

  // 1. Fluttering 3D rounded butterflies (copied from the 3D orange butterfly in details.js) in 4 vibrant colors!
  const bfCount = 24
  const bfPalette = [0xff7a30, 0xffd54f, 0x4fc3f7, 0xf48fb1]
  const bfWingGeo = new T.SphereGeometry(1, 7, 7)
  const bfBodyMat = new T.MeshStandardMaterial({ color: 0x3b2718, roughness: 0.78 })
  const bfSpotMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 })
  const bfColorMats = bfPalette.map((hex) => new T.MeshStandardMaterial({ color: hex, roughness: 0.52 }))
  const bfGroup = new T.Group()
  const bfItems = Array.from({ length: bfCount }, (_, i) => {
    const root = new T.Group()
    const wingMat = bfColorMats[i % bfColorMats.length]
    const body = new T.Mesh(bfWingGeo, bfBodyMat)
    body.scale.set(0.032, 0.032, 0.13)
    root.add(body)
    const wings = [-1, 1].map((s) => {
      const piv = new T.Group()
      const wMain = new T.Mesh(bfWingGeo, wingMat)
      wMain.position.set(0.084 * s, 0, 0)
      wMain.scale.set(0.204, 0.049, 0.137)
      const wSpot = new T.Mesh(bfWingGeo, bfSpotMat)
      wSpot.position.set(0.109 * s, 0.012, 0)
      wSpot.scale.set(0.071, 0.048, 0.074)
      piv.add(wMain, wSpot)
      root.add(piv)
      return piv
    })
    const sc = 0.85 + (i % 3) * 0.16
    root.scale.setScalar(sc)
    bfGroup.add(root)
    const cx =
      i < 8 ? -18 + i * 5.4 :
      i < 16 ? -10 + (i - 8) * 3.2 :
      16 + (i - 16) * 2.4
    const cz =
      i < 8 ? 2.5 + (i % 3) * 2.4 :
      i < 16 ? 13.5 + (i % 4) * 3.1 :
      10.5 + (i % 3) * 4.2
    return {
      root,
      wings,
      cx,
      cz,
      rx: 1.5 + (i % 3) * 0.85,
      rz: 1.3 + ((i + 1) % 3) * 0.75,
      sp: 0.45 + (i % 4) * 0.14,
      ph: i * 1.37,
    }
  })
  scene.add(bfGroup)

  // 2. Sky kept clean without distant bird specks

  // 3. Swimming river fish & gentle water ripples along the river (z = 7.24, x = 16..36)
  const fishCount = 8
  const fishMesh = new T.InstancedMesh(
    new T.BoxGeometry(0.24, 0.06, 0.09),
    new T.MeshBasicMaterial({ color: 0xff9b42 }),
    fishCount,
  )
  const rippleMesh = new T.InstancedMesh(
    new T.RingGeometry(0.075, 0.105, 12),
    new T.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false }),
    fishCount,
  )
  const fishSeeds = Array.from({ length: fishCount }, (_, i) => ({
    x0: 20.6 + i * 1.95,
    z0: 7.16 + (i % 3) * 0.08,
    sp: 0.45 + (i % 4) * 0.12,
    ph: i * 1.7,
  }))
  scene.add(fishMesh, rippleMesh)

  // 4. Soft drifting daytime cloud shadows gliding smoothly across the village ground
  const cloudTex = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 6, 32, 32, 30)
    g.addColorStop(0, 'rgba(32, 46, 72, 0.18)')
    g.addColorStop(0.65, 'rgba(32, 46, 72, 0.08)')
    g.addColorStop(1, 'rgba(32, 46, 72, 0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const cloudCount = 6
  const cloudMat = new T.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.55 })
  const cloudMesh = new T.InstancedMesh(new T.PlaneGeometry(14, 10), cloudMat, cloudCount)
  cloudMesh.rotation.x = -pi / 2
  cloudMesh.position.y = 0.036
  scene.add(cloudMesh)
  const lifeObj = new T.Object3D()

  // 5. Localized 3D falling Sakura petals drifting gently through Kampung Melati's Sakura Grove
  const sakuraTex = paint(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64)
    const g = c.createRadialGradient(28, 28, 4, 32, 32, 28)
    g.addColorStop(0, '#fff7fa')
    g.addColorStop(0.55, '#ffb8d4')
    g.addColorStop(1, '#f27eaa')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(32, 56)
    c.bezierCurveTo(10, 42, 8, 16, 26, 10)
    c.lineTo(32, 17)
    c.lineTo(38, 10)
    c.bezierCurveTo(56, 16, 54, 42, 32, 56)
    c.closePath()
    c.fill()
  })
  const sakuraCount = 180
  const sakuraMat = new T.MeshBasicMaterial({
    map: sakuraTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const sakuraMesh = new T.InstancedMesh(new T.PlaneGeometry(0.16, 0.2), sakuraMat, sakuraCount)
  const sakuraSeeds = Array.from({ length: sakuraCount }, (_, i) => ({
    x0: -24.0 + rnd() * 54.0,
    y0: 0.4 + rnd() * 6.8,
    z0: -4.0 + rnd() * 34.0,
    fall: 0.55 + rnd() * 0.55,
    sway: 0.45 + rnd() * 0.75,
    freq: 0.8 + rnd() * 1.1,
    ph: rnd() * pi * 2,
    spin: (rnd() - 0.5) * 3.4,
    sc: 0.75 + rnd() * 0.75,
  }))
  scene.add(sakuraMesh)

  // 6. Localized 3D falling Canadian Red Maple leaves drifting across the left Maple zone (SD Tunas Jaya & Pos Ronda)
  const mapleTex = paint(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64)
    const g = c.createRadialGradient(30, 26, 4, 32, 32, 28)
    g.addColorStop(0, '#ff6a42')
    g.addColorStop(0.52, '#e02424')
    g.addColorStop(1, '#9c1118')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(32, 54)
    c.lineTo(26, 44)
    c.lineTo(10, 45)
    c.lineTo(16, 34)
    c.lineTo(6, 26)
    c.lineTo(20, 23)
    c.lineTo(18, 11)
    c.lineTo(27, 16)
    c.lineTo(32, 4)
    c.lineTo(37, 16)
    c.lineTo(46, 11)
    c.lineTo(44, 23)
    c.lineTo(58, 26)
    c.lineTo(48, 34)
    c.lineTo(54, 45)
    c.lineTo(38, 44)
    c.closePath()
    c.fill()
    // Tiny maple leaf stem
    c.strokeStyle = '#6e1014'
    c.lineWidth = 2.4
    c.beginPath()
    c.moveTo(32, 50)
    c.lineTo(32, 61)
    c.stroke()
  })
  const mapleCount = 180
  const mapleMat = new T.MeshBasicMaterial({
    map: mapleTex,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const mapleMesh = new T.InstancedMesh(new T.PlaneGeometry(0.2, 0.22), mapleMat, mapleCount)
  const mapleSeeds = Array.from({ length: mapleCount }, (_, i) => ({
    x0: -24.0 + rnd() * 54.0,
    y0: 0.4 + rnd() * 6.8,
    z0: -4.0 + rnd() * 34.0,
    fall: 0.58 + rnd() * 0.58,
    sway: 0.5 + rnd() * 0.85,
    freq: 0.75 + rnd() * 1.05,
    ph: rnd() * pi * 2,
    spin: (rnd() - 0.5) * 3.8,
    sc: 0.78 + rnd() * 0.72,
  }))
  scene.add(mapleMesh)

  // 7. Full-village fluttering emerald-green Summer leaves
  const summerLeafTex = paint(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64)
    const g = c.createRadialGradient(28, 28, 4, 32, 32, 26)
    g.addColorStop(0, '#a8f06a')
    g.addColorStop(0.55, '#54b840')
    g.addColorStop(1, '#2c7d29')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(32, 8)
    c.quadraticCurveTo(54, 24, 32, 56)
    c.quadraticCurveTo(10, 24, 32, 8)
    c.closePath()
    c.fill()
    c.strokeStyle = 'rgba(220, 255, 190, 0.65)'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(32, 12)
    c.lineTo(32, 54)
    c.stroke()
  })
  const summerCount = 180
  const summerMat = new T.MeshBasicMaterial({
    map: summerLeafTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const summerMesh = new T.InstancedMesh(new T.PlaneGeometry(0.18, 0.22), summerMat, summerCount)
  const summerSeeds = Array.from({ length: summerCount }, () => ({
    x0: -24.0 + rnd() * 54.0,
    y0: 0.4 + rnd() * 6.8,
    z0: -4.0 + rnd() * 34.0,
    fall: 0.52 + rnd() * 0.52,
    sway: 0.48 + rnd() * 0.78,
    freq: 0.8 + rnd() * 1.1,
    ph: rnd() * pi * 2,
    spin: (rnd() - 0.5) * 3.4,
    sc: 0.78 + rnd() * 0.72,
  }))
  scene.add(summerMesh)


  const curFog = new T.Color(0xdaf0ff)
  const curBg = new T.Color(0x78c8ff)
  const curHemiSky = new T.Color(0xf4faff)
  const curHemiGnd = new T.Color(0xa8c9a8)
  const curSunCol = new T.Color(0xffffff)
  const tgtFog = new T.Color(0xdaf0ff)
  const tgtBg = new T.Color(0x78c8ff)
  const tgtHemiSky = new T.Color(0xf4faff)
  const tgtHemiGnd = new T.Color(0xa8c9a8)
  const tgtSunCol = new T.Color(0xffffff)
  const curSkyTint = new T.Color(1, 1, 1)
  const tgtSkyTint = new T.Color(1, 1, 1)
  let curMix = 0, curK = 0, curFogD = 0.0046, curHemiI = 1.05, curSunI = 1.45, curLampK = 0
  let curSunPos = [44, 34, 32]
  let lastT = null

  return {
    sun,
    lanterns,
    update(cam, z, override, quality = 'mid', t = 0, timeOfDay = 'auto', heroPos = null, season = 'spring') {
      const q = quality === 'low' ? 0 : quality === 'high' ? 2 : 1
      const dt = lastT === null ? 1.0 : Math.min(0.1, Math.max(0.001, t - lastT))
      lastT = t
      const smooth = lastT === 0 ? 1.0 : 1.0 - Math.exp(-dt * 2.2)

      let tgtK = 0, tgtMix = 0, tgtFogD = 0.006, tgtHemiI = 2.0, tgtSunI = 2.9
      let tgtSunPos = [44, 34, 32]

      if (override !== null && override !== undefined) {
        tgtK = Number(override)
        tgtMix = 1.0
        const a = PRESETS.evening, c2 = PRESETS.night
        tgtSkyTint.setRGB(
          T.MathUtils.lerp(a.skyRgb[0], c2.skyRgb[0], tgtK),
          T.MathUtils.lerp(a.skyRgb[1], c2.skyRgb[1], tgtK),
          T.MathUtils.lerp(a.skyRgb[2], c2.skyRgb[2], tgtK),
        )
        tgtBg.copy(a.bg).lerp(c2.bg, tgtK)
        tgtFog.copy(a.fog).lerp(c2.fog, tgtK)
        tgtFogD = T.MathUtils.lerp(a.fogDensity, c2.fogDensity, tgtK)
        tgtHemiSky.copy(a.hemiSky).lerp(c2.hemiSky, tgtK)
        tgtHemiGnd.copy(a.hemiGround).lerp(c2.hemiGround, tgtK)
        tgtHemiI = T.MathUtils.lerp(a.hemiI, c2.hemiI, tgtK)
        tgtSunCol.copy(a.sunCol).lerp(c2.sunCol, tgtK)
        tgtSunI = T.MathUtils.lerp(a.sunI, c2.sunI, tgtK)
        tgtSunPos = [38, 29, 42]
      } else if (timeOfDay && timeOfDay !== 'auto' && PRESETS[timeOfDay]) {
        const p = PRESETS[timeOfDay]
        tgtK = p.nightAmt
        tgtMix = (timeOfDay === 'evening' || timeOfDay === 'night') ? 1.0 : 0.0
        tgtSkyTint.setRGB(p.skyRgb[0], p.skyRgb[1], p.skyRgb[2])
        tgtBg.copy(p.bg)
        tgtFog.copy(p.fog)
        tgtFogD = p.fogDensity
        tgtHemiSky.copy(p.hemiSky)
        tgtHemiGnd.copy(p.hemiGround)
        tgtHemiI = p.hemiI
        tgtSunCol.copy(p.sunCol)
        tgtSunI = p.sunI
        tgtSunPos = p.sunPos
      } else {
        // Default Auto mode: silky smooth gradient Pagi -> Sore -> Malam toward Pasar Malam!
        const zK = T.MathUtils.smoothstep(z, 17.0, 26.8)
        tgtK = zK
        tgtMix = T.MathUtils.smoothstep(z, 15.2, 23.0)
        const a = PRESETS.morning, c2 = PRESETS.evening, c3 = PRESETS.night
        const mid = zK < 0.5 ? zK * 2 : (zK - 0.5) * 2
        const from = zK < 0.5 ? a : c2
        const to = zK < 0.5 ? c2 : c3
        tgtSkyTint.setRGB(
          T.MathUtils.lerp(from.skyRgb[0], to.skyRgb[0], mid),
          T.MathUtils.lerp(from.skyRgb[1], to.skyRgb[1], mid),
          T.MathUtils.lerp(from.skyRgb[2], to.skyRgb[2], mid),
        )
        tgtBg.copy(from.bg).lerp(to.bg, mid)
        tgtFog.copy(from.fog).lerp(to.fog, mid)
        tgtFogD = T.MathUtils.lerp(from.fogDensity, to.fogDensity, mid)
        tgtHemiSky.copy(from.hemiSky).lerp(to.hemiSky, mid)
        tgtHemiGnd.copy(from.hemiGround).lerp(to.hemiGround, mid)
        tgtHemiI = T.MathUtils.lerp(from.hemiI, to.hemiI, mid)
        tgtSunCol.copy(from.sunCol).lerp(to.sunCol, mid)
        tgtSunI = T.MathUtils.lerp(from.sunI, to.sunI, mid)
        tgtSunPos = [
          T.MathUtils.lerp(from.sunPos[0], to.sunPos[0], mid),
          T.MathUtils.lerp(from.sunPos[1], to.sunPos[1], mid),
          T.MathUtils.lerp(from.sunPos[2], to.sunPos[2], mid),
        ]
      }

      // Dramatic aesthetic seasonal lighting & atmospheric color grade (strongest in daylight/sunset)
      const dayGrade = Math.max(0, 1 - tgtK * 1.15)
      if (dayGrade > 0.01) {
        if (season === 'spring') {
          // Dreamy pastel rose-gold spring sunlight & soft sakura atmospheric haze
          tgtSunCol.lerp(new T.Color(0xfff0e8), 0.34 * dayGrade)
          tgtHemiSky.lerp(new T.Color(0xfff2f8), 0.28 * dayGrade)
          tgtHemiGnd.lerp(new T.Color(0x9cb89c), 0.25 * dayGrade)
          tgtFog.lerp(new T.Color(0xf6e6f0), 0.32 * dayGrade)
          tgtSunI *= 1 + 0.14 * dayGrade
          tgtHemiI *= 1 + 0.08 * dayGrade
        } else if (season === 'fall') {
          // Dramatic golden-amber Canadian autumn light making red maples glow like fire
          tgtSunCol.lerp(new T.Color(0xffc978), 0.58 * dayGrade)
          tgtHemiSky.lerp(new T.Color(0xffe6c8), 0.38 * dayGrade)
          tgtHemiGnd.lerp(new T.Color(0xa6633e), 0.44 * dayGrade)
          tgtFog.lerp(new T.Color(0xf8d8b8), 0.42 * dayGrade)
          tgtBg.lerp(new T.Color(0x9ac4e8), 0.22 * dayGrade)
          tgtSunI *= 1 + 0.22 * dayGrade
          tgtSunPos = [tgtSunPos[0] * 1.12, Math.max(18, tgtSunPos[1] * 0.78), tgtSunPos[2]]
        } else {
          // Radiant crisp tropical summer sunshine with vivid sky & deep shadow contrast
          tgtSunCol.lerp(new T.Color(0xfff7dc), 0.36 * dayGrade)
          tgtHemiSky.lerp(new T.Color(0xeaf8ff), 0.25 * dayGrade)
          tgtFog.lerp(new T.Color(0xdaf2ff), 0.24 * dayGrade)
          tgtSunI *= 1 + 0.18 * dayGrade
        }
      }

      // Smoothly lerp ALL sky & lighting parameters — zero jarring pop!
      curK = T.MathUtils.lerp(curK, tgtK, smooth)
      curMix = T.MathUtils.lerp(curMix, tgtMix, smooth)
      curSkyTint.lerp(tgtSkyTint, smooth)
      curBg.lerp(tgtBg, smooth)
      curFog.lerp(tgtFog, smooth)
      curFogD = T.MathUtils.lerp(curFogD, tgtFogD, smooth)
      curHemiSky.lerp(tgtHemiSky, smooth)
      curHemiGnd.lerp(tgtHemiGnd, smooth)
      curHemiI = T.MathUtils.lerp(curHemiI, tgtHemiI, smooth)
      curSunCol.lerp(tgtSunCol, smooth)
      curSunI = T.MathUtils.lerp(curSunI, tgtSunI, smooth)
      curSunPos[0] = T.MathUtils.lerp(curSunPos[0], tgtSunPos[0], smooth)
      curSunPos[1] = T.MathUtils.lerp(curSunPos[1], tgtSunPos[1], smooth)
      curSunPos[2] = T.MathUtils.lerp(curSunPos[2], tgtSunPos[2], smooth)
      const k = curK

      skyUniforms.uMix.value = curMix
      skyUniforms.uTint.value.copy(curSkyTint)
      sky.position.copy(cam.position)
      sky.position.y += 38
      scene.background.copy(curBg)
      scene.fog.color.copy(curFog)
      scene.fog.density = curFogD
      hemi.color.copy(curHemiSky)
      hemi.groundColor.copy(curHemiGnd)
      hemi.intensity = curHemiI
      sun.color.copy(curSunCol)
      sun.intensity = curSunI
      sun.position.set(curSunPos[0], curSunPos[1], curSunPos[2])

      // Hero follow fill-light keeps characters bright & readable in twilight/night
      if (heroPos) {
        heroLight.position.set(heroPos.x, heroPos.y + 2.15, heroPos.z + 0.9)
        heroLight.intensity = timeOfDay === 'morning' || timeOfDay === 'noon' ? 0 : 0.12 + k * 0.95
      } else {
        heroLight.intensity = 0
      }

      // Festive market & Arena Ceria lights stay softly glowing even in late afternoon, bright at night
      const lampK = timeOfDay === 'morning' || timeOfDay === 'noon' ? 0 : Math.max(k * 0.88, timeOfDay === 'evening' ? 0.42 : 0.0)
      for (const item of lanterns) {
        if (q < item.minQ) {
          item.light.intensity = 0
          continue
        }
        const drift = 1 + 0.035 * Math.sin(t * 1.45 + item.phase) + 0.018 * Math.sin(t * 3.7 + item.phase * 2.1)
        item.light.intensity = item.isAlwaysWarm
          ? (item.power * 0.55 + 2.1 * lampK) * drift
          : item.power * 0.62 * lampK * drift
      }

      lights.material.opacity = 0.24 + lampK * 0.76
      pools.material.opacity = q === 0 ? 0.03 + lampK * 0.16 : 0.05 + lampK * 0.27
      glints.material.opacity = q === 0 ? 0.01 + 0.18 * k : 0.02 + 0.38 * k
      reflections.material.uniforms.night.value = k
      reflections.material.uniforms.uTime.value = t

      const showSteam = q > 0 && (cam.position.distanceToSquared(lanterns[8].light.position) < 620 || cam.position.distanceToSquared(new T.Vector3(-14, 1.5, 25)) < 480)
      steam.visible = showSteam
      if (showSteam) {
        steamMat.opacity = (0.14 + 0.24 * lampK) * (q === 2 ? 1 : 0.75)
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

      // Gentle golden firefly drift (hidden at bright noon, glowing at sunset & night)
      // Volumetric god-rays glow gently during Pagi, Siang & Sore, fading smoothly at night
      rayGroup.visible = q > 0 && k < 0.82
      if (rayGroup.visible) {
        rayUniforms.uTime.value = t
        const isEve = timeOfDay === 'evening' || (k > 0.15 && k < 0.65)
        rayUniforms.uAlpha.value = (1.0 - k) * (isEve ? (q === 2 ? 0.25 : 0.18) : (q === 2 ? 0.17 : 0.12))
        rayUniforms.uColor.value.setHex(isEve ? 0xffbe68 : 0xfff2cc)
      }

      // Subtle sunlit pollen motes by day -> abundant glowing golden fireflies (kunang-kunang) at night!
      fireflies.visible = q > 0
      if (fireflies.visible) {
        const arr = ffGeo.attributes.position.array
        const activeCount = k > 0.35 ? fireflyCount : 36
        for (let i = 0; i < fireflyCount; i++) {
          if (i >= activeCount) {
            arr[i * 3 + 1] = -20
            continue
          }
          const [bx, by, bz, ph, sp] = ffBase[i]
          arr[i * 3] = bx + Math.sin(t * sp + ph) * 0.55
          arr[i * 3 + 1] = by + Math.sin(t * sp * 1.35 + ph * 1.7) * 0.34
          arr[i * 3 + 2] = bz + Math.cos(t * sp * 0.9 + ph) * 0.52
        }
        ffGeo.attributes.position.needsUpdate = true
        ffMat.size = 0.28 + 0.22 * lampK
        ffMat.opacity = (0.18 + 0.78 * lampK) * (0.80 + 0.20 * Math.sin(t * 2.8))
      }
      // Animate fluttering 3D butterflies (daytime & golden hour)
      const showDayLife = q > 0 && k < 0.72
      bfGroup.visible = showDayLife
      if (showDayLife) {
        for (let i = 0; i < bfCount; i++) {
          const b = bfItems[i]
          const bx = b.cx + Math.sin(t * b.sp + b.ph) * b.rx
          const bz = b.cz + Math.cos(t * b.sp * 0.85 + b.ph) * b.rz
          const by = 0.92 + Math.sin(t * 2.5 + b.ph) * 0.36
          const yaw = Math.atan2(Math.cos(t * b.sp + b.ph) * b.rx, -Math.sin(t * b.sp * 0.85 + b.ph) * b.rz)
          b.root.position.set(bx, by, bz)
          b.root.rotation.set(0, yaw, 0)
          const fl = 0.43 + Math.sin(t * 20 + b.ph) * 0.72
          b.wings[0].rotation.z = -fl
          b.wings[1].rotation.z = fl
        }
      }



      // Animate swimming river fish & gentle water ripples
      fishMesh.visible = rippleMesh.visible = q > 0
      if (q > 0) {
        for (let i = 0; i < fishCount; i++) {
          const f = fishSeeds[i]
          const fx = f.x0 + Math.sin(t * f.sp + f.ph) * 1.15
          const fz = f.z0 + Math.cos(t * f.sp * 1.3 + f.ph) * 0.18
          const dir = Math.cos(t * f.sp + f.ph) >= 0 ? 0 : pi
          lifeObj.position.set(fx, -0.04, fz)
          lifeObj.rotation.set(0, dir + Math.sin(t * 6 + f.ph) * 0.15, 0)
          lifeObj.scale.set(1, 1, 1)
          lifeObj.updateMatrix()
          fishMesh.setMatrixAt(i, lifeObj.matrix)

          const ru = (t * 0.55 + i * 0.31) % 1
          const rs = 0.4 + ru * 1.35
          lifeObj.position.set(fx, 0.024, fz)
          lifeObj.rotation.set(-pi / 2, 0, 0)
          lifeObj.scale.set(rs, rs, 1)
          lifeObj.updateMatrix()
          rippleMesh.setMatrixAt(i, lifeObj.matrix)
        }
        fishMesh.instanceMatrix.needsUpdate = true
        rippleMesh.instanceMatrix.needsUpdate = true
      }

      // Animate soft drifting daytime cloud shadows
      cloudMesh.visible = q > 0 && k < 0.45
      if (cloudMesh.visible) {
        cloudMat.opacity = (1 - k * 2.2) * 0.52
        for (let i = 0; i < cloudCount; i++) {
          const cx = ((t * 0.65 + i * 14.5) % 84) - 34
          const cz = -2 + (i * 6.4) % 34
          lifeObj.position.set(cx, cz, 0) // cloudMesh is rotated -pi/2 on X
          lifeObj.rotation.set(0, 0, i * 0.5)
          lifeObj.scale.set(1 + (i % 3) * 0.25, 1 + ((i + 1) % 2) * 0.2, 1)
          lifeObj.updateMatrix()
          cloudMesh.setMatrixAt(i, lifeObj.matrix)
        }
        cloudMesh.instanceMatrix.needsUpdate = true
      }
      // Animate seasonal falling foliage across the entire village (Spring=Sakura, Summer=Green, Fall=Red Maple)
      sakuraMesh.visible = q > 0 && season === 'spring'
      if (sakuraMesh.visible) {
        sakuraMat.opacity = 0.90 - k * 0.25
        for (let i = 0; i < sakuraCount; i++) {
          const p = sakuraSeeds[i]
          const py = 0.2 + (((p.y0 - t * p.fall) % 6.8) + 6.8) % 6.8
          const px = p.x0 + Math.sin(t * p.freq + p.ph) * p.sway
          const pz = p.z0 + Math.cos(t * p.freq * 0.8 + p.ph) * p.sway * 0.8
          lifeObj.position.set(px, py, pz)
          lifeObj.rotation.set(t * p.spin + p.ph, t * p.spin * 0.7, Math.sin(t * 2 + p.ph) * 0.8)
          lifeObj.scale.setScalar(p.sc)
          lifeObj.updateMatrix()
          sakuraMesh.setMatrixAt(i, lifeObj.matrix)
        }
        sakuraMesh.instanceMatrix.needsUpdate = true
      }
      summerMesh.visible = q > 0 && season === 'summer'
      if (summerMesh.visible) {
        summerMat.opacity = 0.90 - k * 0.25
        for (let i = 0; i < summerCount; i++) {
          const p = summerSeeds[i]
          const py = 0.2 + (((p.y0 - t * p.fall) % 6.8) + 6.8) % 6.8
          const px = p.x0 + Math.sin(t * p.freq + p.ph) * p.sway
          const pz = p.z0 + Math.cos(t * p.freq * 0.82 + p.ph) * p.sway * 0.8
          lifeObj.position.set(px, py, pz)
          lifeObj.rotation.set(t * p.spin + p.ph, t * p.spin * 0.7, Math.sin(t * 2 + p.ph) * 0.8)
          lifeObj.scale.setScalar(p.sc)
          lifeObj.updateMatrix()
          summerMesh.setMatrixAt(i, lifeObj.matrix)
        }
        summerMesh.instanceMatrix.needsUpdate = true
      }
      mapleMesh.visible = q > 0 && season === 'fall'
      if (mapleMesh.visible) {
        mapleMat.opacity = 0.94 - k * 0.25
        for (let i = 0; i < mapleCount; i++) {
          const p = mapleSeeds[i]
          const py = 0.2 + (((p.y0 - t * p.fall) % 6.8) + 6.8) % 6.8
          const px = p.x0 + Math.sin(t * p.freq + p.ph) * p.sway
          const pz = p.z0 + Math.cos(t * p.freq * 0.85 + p.ph) * p.sway * 0.82
          lifeObj.position.set(px, py, pz)
          lifeObj.rotation.set(t * p.spin + p.ph, t * p.spin * 0.75, Math.sin(t * 2.2 + p.ph) * 0.9)
          lifeObj.scale.setScalar(p.sc)
          lifeObj.updateMatrix()
          mapleMesh.setMatrixAt(i, lifeObj.matrix)
        }
        mapleMesh.instanceMatrix.needsUpdate = true
      }
      return k
    },
  }
}
