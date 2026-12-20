import * as T from 'three'
import { hills, paint, pi, rnd, group, pole, bake, ink, box, wood, sign, cyl, ball } from './art.js'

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
  scene.fog = new T.FogExp2(0xffdbb2, 0.019)
  const hemi = new T.HemisphereLight(0xfff5ef, 0xccafa1, 1.5)
  const sun = new T.DirectionalLight(0xffd89a, 3)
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
      [0, '#fffedc'],
      [0.09, '#ffcd6abc'],
      [0.35, '#ff923a4d'],
      [1, '#ff701400'],
    ])
      g.addColorStop(s, v)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const bulbs = [],
    glows = [],
    ground = []
  const lamp = group(scene)
  function bulb(x, y, z, r = 0.076) {
    bulbs.push(x, y, z)
    glows.push(x, y, z + 0.045)
    ground.push(x, 0.028, z + 0.26)
  }
  for (let i = 0; i < 27; i++) bulb(-6 + i * 0.46, 3.4 - 0.79 * Math.abs(Math.sin((i * pi) / 13)), 26.91)
  for (const x of [-5.6, 5.6]) {
    pole(lamp, wood, [x, 0, 30.86], [x, 4, 30.86], 0.09)
    for (let i = 0; i < 13; i++) {
      const pt = (j) => [(x * j) / 6.5 - x, 3.98 - 0.76 * Math.sin((j * pi) / 13), 30.86]
      if (x > 0) {
        pole(lamp, ink, pt(i), pt(i + 1), 0.018)
        bulb(...pt(i))
      }
    }
  }
  for (const x of [-14, 0, 14, 24, 34])
    for (const z of [-0.94, 12.03, 25.04]) {
      if (((x === 0 || x >= 24) && z > 0) || (x === -14 && z > 20)) continue
      pole(lamp, ink, [x, 2.98, z], [x, 2.48, z], 0.013)
      bulb(x, 2.43, z)
    }
  // Food counters behind the game stalls.
  for (const x of [-4.1, 0, 4.1]) {
    for (const s of [-1, 1]) pole(lamp, wood, [x + s * 1.82, 0, 23], [x + s * 1.82, 2.96, 23], 0.093)
    box(lamp, 0x77382e, x, 2.92, 22.8, 4.01, 0.097, 2.27).rotation.x = 0.14
    box(lamp, wood, x, 0.49, 23, 3.73, 0.98, 0.76)
    for (let j = -2; j < 3; j++) {
      cyl(lamp, 0xb78d67, x + j * 0.26, 1.12, 23, 0.16, 0.25, 0.89)
      cyl(lamp, 0xe9bb75, x + j * 0.26, 1.26, 23, 0.155, 0.048)
    }
    for (const s of [-1, 1]) {
      ball(lamp, 0xc9512a, x + s * 1.46, 2.11, 23.39, 0.33, 0.48, 0.33)
      cyl(lamp, 0x652d24, x + s * 1.46, 1.86, 23.39, 0.18, 0.083)
      pole(lamp, ink, [x + s * 1.46, 2.3, 23.39], [x + s * 1.46, 2.87, 23.39], 0.016)
    }
    sign(lamp, x < 0 ? 'MARTABAK' : x === 0 ? 'SATE AYAM' : 'ES CAMPUR', x, 2.44, 23.38, 2.6, 0.49, 0x743329)
    bulb(x, 2, 23.45)
  }
  bake(lamp)
  const lamps = new T.BufferGeometry()
  lamps.setAttribute('position', new T.Float32BufferAttribute(bulbs, 3))
  const lights = new T.Points(
    lamps,
    new T.PointsMaterial({
      color: 0xfff6d2,
      map: glow,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      size: 1.28,
    }),
  )
  scene.add(lights)
  const glass = new T.InstancedMesh(
    new T.SphereGeometry(0.061, 8, 5),
    new T.MeshBasicMaterial({ color: 0xfff1bd }),
    bulbs.length / 3,
  )
  const pools = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    bulbs.length / 3,
  )
  const m = new T.Object3D()
  for (let i = 0; i < glass.count; i++) {
    glass.setMatrixAt(i, new T.Matrix4().makeTranslation(...bulbs.slice(i * 3, i * 3 + 3)))
    m.position.fromArray(ground, i * 3)
    m.scale.set(1.88, 3.3, 1)
    m.rotation.x = -pi / 2
    m.updateMatrix()
    pools.setMatrixAt(i, m.matrix)
  }
  scene.add(glass, pools)
  // Shallow wet patches. Project virtual lamps below the road rather than
  // rendering a second mirrored village on phones.
  const reflections = new T.Mesh(
    new T.PlaneGeometry(14, 5.7),
    new T.ShaderMaterial({
      uniforms: { night: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 p;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `varying vec3 p;
      uniform float night;
      void main(){
        vec2 q=p.xz;
        float w=sin(q.x*4.+sin(q.y*12.))+cos(q.y*7.4+q.x*.71)+sin(q.x*13.-q.y*5.);
        float wet=smoothstep(-1.2,.92,w)*smoothstep(0.,.62,6.9-abs(p.x))*smoothstep(0.,.55,2.8-abs(p.z-29.65));
        vec3 v=normalize(cameraPosition-p);
        float r=sin(q.y*233.+w)*.12+sin(q.x*31.-q.y*98.)*.048;
        vec2 lamp=q-v.xz*(2.98/max(.1,v.y));
        vec2 delta=vec2((fract((lamp.x+r)*1.087)-.5)*2.8,(lamp.y-26.91+r)*.45);
        float a=exp(-dot(delta,delta))*smoothstep(0.,1.,6.3-abs(lamp.x));
        vec3 light=mix(vec3(.064,.055,.098),vec3(1.65,.62,.12),a);
        gl_FragColor=vec4(light,night*wet*.71);
        #include <colorspace_fragment>
      }`,
    }),
  )
  reflections.rotation.x = -pi / 2
  reflections.position.set(0, 0.013, 29.65)
  scene.add(reflections)
  const puddle = new T.BufferGeometry()
  const v = [],
    c = []
  for (let i = 0; i < 310; i++) {
    const x = rnd() * 12 - 6,
      z = 27.05 + rnd() * 4
    const w = 0.03 + rnd() ** 3 * 0.57,
      d = rnd() * 0.071
    v.push(x - w, 0.032, z, x + w, 0.032, z, x, 0.032, z - d)
    const k = rnd() ** 2
    for (let j = 0; j < 3; j++) c.push(k, k * 0.46, k * 0.13)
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
  const lanterns = [
    [-3, 2.25, 27.7],
    [3, 2.25, 27.7],
    [14, 2.3, 1],
  ].map(([x, y, z]) => {
    const light = new T.PointLight(0xffad58, 0, 7, 1.7)
    light.position.set(x, y, z)
    scene.add(light)
    return light
  })
  const dusk = new T.Color(0xb5c4ff),
    day = new T.Color(0xffdbb5),
    night = new T.Color(0x615877)
  return {
    sun,
    update(cam, z, override) {
      const k = override === null ? T.MathUtils.smoothstep(z, 18.7, 26) : Number(override)
      sky.position.copy(cam.position)
      sky.position.y += 38
      sky.material.color.setRGB(1 - 0.77 * k, 1 - 0.85 * k, 1 - 0.72 * k)
      scene.background.set(0x729ec5).multiply(sky.material.color)
      scene.fog.color.copy(day).lerp(night, k)
      hemi.color.set(0xfffaf5).lerp(dusk, k)
      hemi.intensity = 1.61 - k * 0.69
      sun.intensity = 2.76 - 2.34 * k
      lanterns.forEach((l, i) => (l.intensity = i === 2 ? 2.7 + 5 * k : 15 * k))
      lights.material.opacity = 0.16 + k * 0.84
      pools.material.opacity = 0.03 + k * 0.23
      glints.material.opacity = 0.02 + 0.36 * k
      reflections.material.uniforms.night.value = k
      return k
    },
  }
}
