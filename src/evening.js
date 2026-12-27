import * as T from 'three'
import { carts } from './diorama.js'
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
  const panorama=new T.TextureLoader().load('/awan.webp')
  panorama.colorSpace=T.SRGBColorSpace
  panorama.wrapS=T.RepeatWrapping
  const skyUniforms = {
    uSky:{value:panorama},uCinema:{value:0},uNight:{value:0},
    uDay: { value: hillsDay },
    uEve: { value: hills },
    uMix: { value: 0.0 },
    uClouds: { value: new T.Vector3() },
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
      vertexShader: `varying vec2 vUv;varying float west;
      void main() {
        vUv = uv;west=-position.x/92.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
      fragmentShader: `uniform sampler2D uDay;varying float west;
      uniform sampler2D uEve;
      uniform float uMix,uCinema,uNight;uniform sampler2D uSky;
      uniform vec3 uTint,uClouds;
      float vapour(vec2 uv) {
        vec2 p=floor(uv), f=fract(uv);
        f=f*f*(3.-2.*f);
        vec4 n=dot(p,vec2(1.,71.))+vec4(0.,1.,71.,72.);
        vec4 a=fract(sin(n)*43751.43);
        return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
      }
      uniform vec2 uRepeat;
      varying vec2 vUv;
      void main() {
        vec2 suv = vec2(vUv.x * uRepeat.x, vUv.y * uRepeat.y);
        vec3 col = mix(texture2D(uDay, suv).rgb, texture2D(uEve, suv).rgb, uMix) * uTint;
        vec3 seasky=mix(vec3(.69,.884,.96),vec3(.12,.54,.91),smoothstep(.17,.49,vUv.y))*uTint;
        seasky+=vec3(.34)*smoothstep(.59,.82,vapour(vUv*vec2(58.,21.)+uClouds.y*.015))*smoothstep(.19,.31,vUv.y)*uTint;
        col=mix(col,seasky,smoothstep(.21,.67,west));
        vec3 island=texture2D(uSky,vec2(vUv.x*2.+uClouds.y*.0008,clamp(.15+1.67*(vUv.y-.17),.01,.99))).rgb;
        vec3 sunset=island*vec3(1.22,.62,.57)+vec3(.34,.078,.018)*(1.-smoothstep(.17,.48,vUv.y));
        col=mix(col,mix(island,sunset,uMix)*(.98-uClouds.x*.34),(.22+.78*uCinema)*(1.-smoothstep(.19,.91,uNight)));
        if(uNight>.3){
          float night=smoothstep(.3,.91,uNight);
          vec2 stars=vUv*vec2(1600.,360.);
          vec2 dotUV=fract(stars)-.5;
          float roll=fract(sin(dot(floor(stars),vec2(127.1,311.7)))*42151.);
          float star=smoothstep(.977,1.,roll)*(1.-smoothstep(0.,.23,length(dotUV)));
          float twinkle=.62+.38*sin(1.27*uClouds.y+roll*884.);
          vec3 blue=mix(vec3(.088,.123,.246),vec3(.006,.012,.055),smoothstep(.17,.48,vUv.y));
          blue+=island*vec3(.026,.033,.056);
          col=mix(col,blue+vec3(.86,.94,1.)*star*twinkle*smoothstep(.218,.33,vUv.y),night*.91);
        }
        if(uClouds.x>0.) {
          vec2 uv=vec2(vUv.x*23.,vUv.y*12.)+vec2(uClouds.y*.084,0.);
          float vapor=.59*vapour(uv)+.28*vapour(uv*2.5)+.13*vapour(uv*6.);
          vec3 cloud=vec3(.18,.239,.31)*(1.1-vapor)*(.93-.45*uMix)+vec3(.51,.57,.72)*uClouds.z;
          col=mix(col,cloud,uClouds.x*smoothstep(.19,.54,vUv.y+vapor*.08));
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
  )
  sky.renderOrder = 100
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
  sun.shadow.bias = -0.00019
  sun.shadow.normalBias = 0.022
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  scene.add(sky, hemi, sun, sun.target)

  // Three small prefiltered sky domes share the same horizon. Their radiance
  // complements the sun and hemisphere during a change of time or season.
  const pmrem = new T.PMREMGenerator(renderer)
  function skyProbe(top, horizon, ground) {
    const texture = paint(256,128,(ctx) => {
      const gradient=ctx.createLinearGradient(0,0,0,128)
      gradient.addColorStop(0,top)
      gradient.addColorStop(.47,horizon)
      gradient.addColorStop(.63,ground)
      gradient.addColorStop(1,'#443728')
      ctx.fillStyle=gradient
      ctx.fillRect(0,0,256,128)
    })
    texture.mapping=T.EquirectangularReflectionMapping
    const target=pmrem.fromEquirectangular(texture)
    texture.dispose()
    return target
  }
  const probes = [skyProbe('#82c8ff','#fff2db','#ac945a'), skyProbe('#937bb0','#ffbe7d','#885738'), skyProbe('#162238','#536483','#372e29')]
  pmrem.dispose()
  let shadowTime=-1, lastSeason, lastShade=-1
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
    pole(lamp, wood, [x, 0, 31.65], [x, 5.80, 31.65], 0.1)
    box(lamp, dark, x, 0.22, 31.65, 0.24, 0.44, 0.24, 0.04)
    pole(lamp, dark, [x, 5.03, 31.65], [x - Math.sign(x) * 0.52, 5.63, 31.65], 0.045)
    for (let i = 0; i < 13; i++) {
      const pt = (j) => [(x * j) / 6.5 - x, 5.56 - 0.74 * Math.sin((j * pi) / 13), 31.65]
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
  sign(lamp, 'PASAR MALAM MELATI', 0, 5.32, 31.65, 4.4, 0.56, 0x8f2d24, 0xfff1c6)
  for (const s of [-1, 1]) {
    pole(lamp, ink, [s * 2.18, 5.60, 31.65], [s * 2.18, 5.13, 31.65], 0.016)
    bulb(s * 2.24, 5.32, 31.73, 0xffd272, 0.85, false)
  }

  // A3. Diagonal cross-lane festoon strings over Pasar Malam (anchored between edge poles)
  for (const s of [-1, 1]) {
    const steps = 9
    const pt = (j) => {
      const u = j / steps
      return [
        T.MathUtils.lerp(s * 5.75, 0, u),
        T.MathUtils.lerp(5.50, 3.38, u) - 0.36 * Math.sin(u * pi),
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
    const pt = (j) => [-5.75 + (j / 12) * 11.5, 4.25 - 0.42 * Math.sin((j * pi) / 12), 29.1]
    const p0 = pt(i),
      p1 = pt(i + 1)
    pole(lamp, ink, p0, p1, 0.014)
    if (i > 0) bulb(p0[0], p0[1], p0[2], festoonColor(i + 9), 0.95, i % 2 === 1)
  }

  // A5. ARENA CERIA Festive Lights, Banners, Pennants & Hanging Lanterns (poles tucked at outer fence edge z = 31.65 & booth edge z = 26.85)
  for (const ax of [7.6, 20.1]) {
    pole(lamp, wood, [ax, 0, 31.65], [ax, 5.80, 31.65], 0.1)
    box(lamp, dark, ax, 0.22, 31.65, 0.24, 0.44, 0.24, 0.04)
    pole(lamp, dark, [ax, 5.03, 31.65], [ax + (ax < 13 ? 0.52 : -0.52), 5.63, 31.65], 0.045)
    pole(lamp, wood, [ax, 0, 26.85], [ax, 3.85, 26.85], 0.09)
    // Side tension wire connecting front & rear poles cleanly
    pole(lamp, ink, [ax, 5.50, 31.65], [ax, 3.72, 26.85], 0.014)
  }
  // Front entrance festoon string + colorful pennants across Arena Ceria (z = 31.65)
  for (let i = 0; i < 14; i++) {
    const pt = (j) => [7.6 + (j / 14) * 12.5, 5.56 - 0.68 * Math.sin((j * pi) / 14), 31.65]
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
  sign(lamp, 'ARENA CERIA', 13.85, 5.32, 31.65, 3.8, 0.54, 0x1e5c56, 0xfff1c6)
  for (const s of [-1, 1]) {
    pole(lamp, ink, [13.85 + s * 1.88, 4.0, 31.65], [13.85 + s * 1.88, 5.13, 31.65], 0.016)
    bulb(13.85 + s * 1.94, 5.32, 31.73, 0xffd272, 0.85, false)
  }
  // Mid-aisle & booth-front festoon strings across Arena Ceria (z = 29.1 & z = 26.91)
  for (const fz of [29.1, 26.91]) {
    for (let i = 0; i < 14; i++) {
      const pt = (j) => [7.6 + (j / 14) * 12.5, (fz > 28 ? 4.25 : 3.45) - 0.48 * Math.sin((j * pi) / 14), fz]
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
  for (const [x,y,z] of [[-14,2.1,-1.76],[0,2.18,-1.26],[14,2.23,-1.23],[-13,1.97,11.3],[14,2.16,12.02],[14,2.12,24.39],[24,2.08,-1.18],[34,2.12,-1.48]]) {
    pole(lamp,ink,[x,y+.35,z],[x,y,z],.018)
    cyl(lamp,dark,x,y+.08,z,.15,.08,.4,8)
    bulb(x,y,z,0xffc067,1.2)
  }
  for (const [x,z] of [[-14.4,26.1],[10.2,10.5]]) for(const d of [-1.2,1.2]) bulb(x+d,1.919,z,0xffe3a2,.81)
  for (const [x,z] of [[-10.2,26.1],[18.35,10.45]]) bulb(x-.31,.87,z+1.11,0xffc67a,1.55)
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

  for (const [x,z] of carts) bulb(x+.29,1.56,z+.1,0xffbf6b,1.27)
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
      size: 1.04,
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
    x: carts[i%carts.length][0]+.37,
    z: carts[i%carts.length][1]+.19,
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
        gl_FragColor=vec4(light,night*wet*.29);
        #include <colorspace_fragment>
      }`,
    }),
  )
  reflections.rotation.x = -pi / 2
  reflections.position.set(6.8, 0.010, 29.55)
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
    [-19.4, 2.8, 8.6, 0xfff4dc, 18.0, 1.25, 1, 9.0, 0.5], // West edge mid
    [-19.4, 2.8, 22.8, 0xfff4dc, 18.0, 1.25, 1, 9.0, 1.3], // West edge south
    [35.2, 2.8, 8.6, 0xfff4dc, 18.0, 1.25, 1, 9.0, 2.1], // East edge mid
    [35.2, 2.8, 21.0, 0xfff4dc, 18.0, 1.25, 1, 9.0, 2.9], // East edge south
    [0.0, 2.8, -5.2, 0xffe4aa, 18.0, 1.25, 1, 8.5, 1.1], // North edge center
    [26.5, 2.8, 31.6, 0xfff4dc, 18.0, 1.25, 1, 9.0, 3.4], // South-east edge
    [-14.5, 2.8, 31.6, 0xfff4dc, 18.0, 1.25, 1, 9.0, 2.6], // South-west edge
  ]
  lanternDefs.push([-14.4,2,26.12],[-10.55,1.1,27.5],[-18,1.45,26.6],[-12,4,23.2],[10.2,2.12,10.5],[18.35,1.1,12])
  const emitters=lanternDefs.map(([x,y,z])=>({pos:new T.Vector3(x,y,z),d:0}))
  // Keep shader variants stable. Four nearby lamps illuminate actual surfaces.
  const lanterns=Array.from({length:4},()=>{
    const light=new T.PointLight(0xffbd66,0,9,1.56)
    scene.add(light)
    return {light}
  })
  // 4 distinct Pagi / Siang / Sore / Malam lighting moods sharing the same crisp village hills backdrop
  const PRESETS = {
    morning: {
      // PAGI: Luminous golden-pastel morning sunrise with warm atmospheric glow
      skyMap: hillsDay,
      skyRgb: [1.09, 1.02, 0.96],
      bg: new T.Color(0x98d4f8),
      fog: new T.Color(0xf5ecdf),
      fogDensity: 0.010,
      hemiSky: new T.Color(0xfff3de),
      hemiGround: new T.Color(0xa89b7c),
      hemiI: 1.38,
      sunCol: new T.Color(0xfff4dc),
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
      fogDensity: 0.011,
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
      fogDensity: 0.011,
      hemiSky: new T.Color(0xffdbb0),
      hemiGround: new T.Color(0x986e54),
      hemiI: 1.18,
      sunCol: new T.Color(0xffb46b),
      sunI: 2.95,
      sunPos: [44, 16, 36],
      nightAmt: 0.22,
    },
    night: {
      // MALAM: Darker atmospheric moonlit indigo (same backdrop) so lanterns & fireflies truly shine
      skyMap: hillsDay,
      skyRgb: [0.20, 0.28, 0.52],
      bg: new T.Color(0x162238),
      fog: new T.Color(0x1a2748),
      fogDensity: 0.019,
      hemiSky: new T.Color(0x90a9da),
      hemiGround: new T.Color(0x303852),
      hemiI: 0.88,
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
    vertexShader: `varying vec2 vUv;varying float west;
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
  let lastT = null, minutes=480

  return {
    dispose(){ probes.forEach(target => target.dispose()) },
    sun,
    get clock(){
      const m=Math.round(minutes)
      return String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0')
    },
    lanterns,
    update(cam, z, override, quality = 'mid', t = 0, timeOfDay = 'auto', heroPos = null, season = 'spring', film=false) {
      const q = quality === 'low' ? 0 : quality === 'high' ? 2 : 1
      const first = lastT === null
      const dt = lastT === null ? 1.0 : Math.min(0.1, Math.max(0.001, t - lastT))
      lastT = t
      const smooth = first ? 1.0 : 1.0 - Math.exp(-dt * 4.8)

      let tgtK = 0, tgtMix = 0, tgtFogD = 0.006, tgtHemiI = 2.0, tgtSunI = 2.9
      let tgtSunPos = [44, 34, 32]

      // The village has three rows. Crossing the canal brings the first sunset.
      let clockTarget=480
      if (timeOfDay !== 'auto' && PRESETS[timeOfDay]) {
        clockTarget={morning:480,noon:750,evening:1005,night:1170}[timeOfDay]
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
        const middle = T.MathUtils.smoothstep(z,4.2,7.02)
        const market = T.MathUtils.smoothstep(z,17.9,23.4)
        const zK = (middle+market)*.5
        clockTarget=480+525*middle+165*market
        tgtMix = middle
        const a = PRESETS.morning, c2 = PRESETS.evening, c3 = PRESETS.night
        const mid = zK < 0.5 ? zK * 2 : (zK - 0.5) * 2
        const from = zK < 0.5 ? a : c2
        const to = zK < 0.5 ? c2 : c3
        tgtK = T.MathUtils.lerp(from.nightAmt,to.nightAmt,mid)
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
        if (season === 'winter') {
          tgtHemiSky.lerp(new T.Color(0xc0dfff), .68*dayGrade)
          tgtHemiGnd.lerp(new T.Color(0xb6cfe4), .58*dayGrade)
          tgtSunCol.lerp(new T.Color(0xfff0d2), .66*dayGrade)
          tgtFog.lerp(new T.Color(0xc0d9e8), .76*dayGrade)
          tgtSunI *= .78
          tgtSkyTint.setRGB(.79,.93,1.09)
          tgtFogD *= 1.35
        } else if (season === 'spring') {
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
      minutes=T.MathUtils.lerp(minutes,clockTarget,smooth)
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
      scene.userData.night = k

      skyUniforms.uMix.value = curMix
      skyUniforms.uCinema.value=film?1:0
      skyUniforms.uNight.value=k
      skyUniforms.uTint.value.copy(curSkyTint)
      scene.userData.clouds=skyUniforms.uClouds.value
      scene.userData.skyTint=skyUniforms.uTint.value
      sky.position.copy(cam.position)
      sky.position.y += 38
      scene.background.copy(curBg)
      scene.fog.color.copy(curFog)
      scene.fog.density = curFogD
      hemi.color.copy(curHemiSky)
      hemi.groundColor.copy(curHemiGnd)
      hemi.intensity = curHemiI*(film?1.06:1)
      sun.color.copy(curSunCol)
      sun.intensity = curSunI*(film?1.19:1.07)
      sun.position.set(curSunPos[0], curSunPos[1], curSunPos[2])

      scene.environment = probes[k<.13?0:k<.63?1:2].texture
      scene.environmentIntensity = .36 - .24*k
      if (lastSeason!==season || (Math.abs(lastShade-k)>.004 && t-shadowTime>.18) || t-shadowTime>1.5) {
        shadowTime=t
        lastShade=k
        lastSeason=season
        renderer.shadowMap.needsUpdate=true
      }
      // Hero follow fill-light keeps characters bright & readable in twilight/night
      if (heroPos) {
        heroLight.position.set(heroPos.x, heroPos.y + 2.15, heroPos.z + 0.9)
        heroLight.intensity = k * 1.07
      } else {
        heroLight.intensity = 0
      }

      // Festive market & Arena Ceria lights stay softly glowing even in late afternoon, bright at night
      const lampK = Math.min(1, k*1.21+(season==='winter'?.36:0))
      glass.material.color.setScalar(.65 + lampK*3.75)
      const target = heroPos || cam.position
      for (const e of emitters) e.d=e.pos.distanceToSquared(target)
      emitters.sort((a,b)=>a.d-b.d)
      for (const [i,{light}] of lanterns.entries()) {
        const e=emitters[i]
        light.position.copy(e.pos)
        const strength=(1-T.MathUtils.smoothstep(e.d,23,130))*(1+.026*Math.sin(1.86*t+i))
        light.intensity=lampK*strength*(q||i<2?9.5:0)
      }
      lights.material.opacity = 0.02 + lampK * 0.5
      pools.material.opacity = q === 0 ? 0.015 + lampK * 0.12 : 0.03 + lampK * 0.17
      glints.material.opacity = q === 0 ? 0.01 + 0.18 * k : 0.02 + 0.38 * k
      reflections.material.uniforms.night.value = k
      reflections.material.uniforms.uTime.value = t

      const showSteam = q > 0 && (cam.position.z > 4)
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
            1.06 + u * 1.1,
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
      rayGroup.visible = season !== 'winter' && q === 2 && k < 0.56
      if (rayGroup.visible) {
        rayUniforms.uTime.value = t
        const isEve = timeOfDay === 'evening' || (k > 0.15 && k < 0.65)
        rayUniforms.uAlpha.value = .28*(1.0 - k) * (isEve ? (q === 2 ? 0.25 : 0.18) : (q === 2 ? 0.17 : 0.12))
        rayUniforms.uColor.value.setHex(isEve ? 0xffbe68 : 0xfff2cc)
      }

      // Subtle sunlit pollen motes by day -> abundant glowing golden fireflies (kunang-kunang) at night!
      fireflies.visible = q > 0 && season !== 'winter'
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
