import * as T from 'three'
import {
  group,
  bakeCells,
  bake,
  box,
  cyl,
  ball,
  pole,
  wood,
  dark,
  light,
  red,
  white,
  yellow,
  tile,
  pick,
  rnd,
  pi,
  sign,
  foliage,
} from './art.js'
import { plant, updateFoliage } from './land.js'

export const landmarks = [
  { id: 'bridge', x: 25, z: 5.94, title: ['Jembatan Bambu', 'Bamboo Bridge'] },
  { id: 'rice', x: 29, z: 16.3, title: ['Pematang Sawah', 'Rice Fields'] },
  { id: 'garden', x: 25, z: 20.1, title: ['Kebun Cabai', 'Chilli Garden'] },
]
export function fields(scene, block, detail) {
  const g = group(scene)
  const waterUniforms = { uTime: { value: 0 } }
  const surface = new T.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: `varying vec2 vUv; varying vec3 vWorld;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
    fragmentShader: `uniform float uTime;
    varying vec2 vUv; varying vec3 vWorld;
    void main() {
      vec2 p = vWorld.xz;
      float w1 = sin(p.x * 3.4 - uTime * 2.2 + sin(p.y * 5.0)) * 0.5 + 0.5;
      float w2 = cos(p.x * 6.2 - uTime * 3.1 - p.y * 4.2) * 0.5 + 0.5;
      float ripple = w1 * 0.6 + w2 * 0.4;
      float bank = abs(vUv.y - 0.5) * 2.0;
      float foam = smoothstep(0.76, 0.98, bank + ripple * 0.16);
      vec3 deepCol = vec3(0.14, 0.34, 0.36);
      vec3 shallowCol = vec3(0.32, 0.58, 0.54);
      vec3 skyRefl = vec3(0.72, 0.90, 0.96);
      vec3 col = mix(deepCol, shallowCol, smoothstep(0.2, 0.85, bank));
      col = mix(col, skyRefl, ripple * 0.28 + 0.14);
      float spec = pow(max(0.0, sin(p.x * 9.5 - uTime * 3.6 + p.y * 7.0)), 14.0) * 0.65;
      col += vec3(1.0, 0.96, 0.84) * spec;
      col = mix(col, vec3(0.92, 0.97, 0.96), foam * 0.52);
      gl_FragColor = vec4(col, 0.90);
      #include <colorspace_fragment>
    }`,
  })
  const water = new T.Mesh(new T.PlaneGeometry(34, 1.82), surface)
  water.position.set(36.2, 0.022, 7.24)
  water.rotation.x = -pi / 2
  scene.add(water)
  // Neat stone culvert headwall where the canal begins cleanly east of Toko Mainan
  box(g, 0x747768, 19.12, 0.16, 7.24, 0.36, 0.36, 2.08, 0.04)
  box(g, 0x454d48, 19.26, 0.09, 7.24, 0.12, 0.18, 1.12, 0.02)
  const glints = group(scene)
  for (let i = 0; i < 140; i++)
    box(
      glints,
      pick([0xbeb69a, 0xffe7b6, 0x94ad9e]),
      19.4 + rnd() * 22,
      0.018,
      6.61 + rnd() * 1.25,
      0.07 + rnd() * 0.32,
      0.004,
      0.012 + rnd() * 0.027,
    )
  bake(glints, false)
  for (const [from, to] of [
    [19.2, 24],
    [26, 34],
    [36, 49],
  ]) {
    block((from + to) / 2, 7.24, to - from, 1.53)
    for (const side of [-1, 1]) {
      for (let x = from; x < to - 0.21; x += 0.51) {
        tile(
          box(
            g,
            pick([0x77796a, 0x827562, 0x6a7164]),
            x + 0.25,
            0.09,
            7.24 + side * 0.79,
            0.51,
            0.22 + rnd() * 0.12,
            0.26,
          ),
          3,
        )
        if (rnd() < 0.28) plant(g, x + 0.22, side < 0 ? 6.20 : 8.28)
      }
    }
  }
  for (const x of [25, 35]) {
    for (let i = 0; i < 11; i++)
      box(g, i % 3 === 0 ? 0x8d5f3e : i % 3 === 1 ? wood : 0xa3724d, x, 0.052, 6.04 + i * 0.24, 2, 0.1, 0.229)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        cyl(g, 0xb08a52, x + s * 0.91, 0.52, 6.06 + j * 1.17, 0.103, 1.1, 0.84)
        cyl(g, dark, x + s * 0.91, 0.88, 6.06 + j * 1.17, 0.134, 0.097)
      }
      for (const h of [0.51, 0.93]) pole(g, wood, [x + s * 0.91, h, 5.95], [x + s * 0.91, h, 8.56], 0.085)
      for (let j = 0; j < 3; j++) {
        const z = 6.06 + j * 1.17
        for (let k = -1; k < 2; k++) cyl(g, 0xd6a375, x + s * 0.91, 0.96 + k * 0.025, z, 0.147, 0.018)
        pole(g, dark, [x + s * 0.842, 0.819, z - 0.1], [x + s * 0.842, 1.039, z + 0.104], 0.024)
      }
      for (let j = 0; j < 11; j++) cyl(g, dark, x + s * 0.714, 0.107, 6.04 + j * 0.24, 0.036, 0.01)
      // Cozy hanging paper lantern at each bamboo bridge entrance post
      pole(g, wood, [x + s * 0.91, 0.98, 6.06], [x + s * 0.91, 1.56, 6.06], 0.045)
      ball(g, 0xffdf84, x + s * 0.91, 1.66, 6.06, 0.22, 0.28, 0.22, 8)
      cyl(g, dark, x + s * 0.91, 1.81, 6.06, 0.16, 0.04, 0.7, 8)
      block(x + s * 0.91, 7.24, 0.08, 2.55)
    }
  }
  // Irrigated rice plots with walkable bunds between them.
  const tufts = [],
    colors = [],
    plots = []
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      r = 0.144 + rnd() * 0.135,
      h = 0.39 + rnd() * 0.36
    tufts.push(-0.028, 0, 0.02, 0.025, 0, -0.02, Math.sin(a) * r, h, Math.cos(a) * r)
    colors.push(0.05, 0.18, 0.03, 0.08, 0.28, 0.04, 0.52, 0.74, 0.14)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(tufts, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const strawUniforms = { uTime: { value: 0 }, uWind: { value: 1 } }
  const straw = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  straw.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = strawUniforms.uTime
    shader.uniforms.uWind = strawUniforms.uWind
    shader.vertexShader =
      'uniform float uTime, uWind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        if (uWind > 0.01 && position.y > 0.05) {
          float p = instanceMatrix[3].x * 0.55 + instanceMatrix[3].z * 0.42;
          float gust = sin(uTime * 2.1 + p) * 0.065 + sin(uTime * 1.15 + p * 0.5) * 0.035;
          transformed.x += gust * position.y * uWind;
          transformed.z += cos(uTime * 1.7 + p * 0.8) * 0.04 * position.y * uWind;
        }`,
      )
  }
  for (const [x, z, w, d] of [
    [22, 12.25, 3.48, 7.48],
    [30, 12.25, 7.7, 7.48],
    [42, 13, 11.7, 10],
    [37, 23.8, 17, 8],
    [33, 32, 13, 5],
  ]) {
    block(x, z, w, d)
    box(g, 0x4b7458, x, 0.012, z, w, 0.019, d)
    const cols = Math.floor(w / 0.32),
      rows = Math.floor(d / 0.32)
    const part = geometry.clone()
    plots.push({ part, x, z, w, d })
    const rice = new T.InstancedMesh(part, straw, cols * rows)
    const obj = new T.Object3D()
    for (let i = 0; i < cols * rows; i++) {
      obj.position.set(
        x - w / 2 + (((i % cols) + 0.5) * w) / cols + rnd() * 0.064,
        0,
        z - d / 2 + ((Math.floor(i / cols) + 0.5) * d) / rows,
      )
      obj.rotation.y = rnd() * 6.28
      obj.scale.y = 0.65 + rnd() * 0.53
      obj.updateMatrix()
      rice.setMatrixAt(i, obj.matrix)
      rice.setColorAt(i, new T.Color().setScalar(0.67 + rnd() * 0.8))
    }
    rice.receiveShadow = true
    scene.add(rice)
  }
  // Indonesian scarecrow (orang-orangan sawah) with bamboo caping hat inside the already-blocked plot
  const sc = group(g, 30.2, 0, 12.4)
  sc.rotation.y = -0.55
  pole(sc, wood, [0, 0, 0], [0, 1.92, 0], 0.065)
  pole(sc, wood, [-0.68, 1.38, 0], [0.68, 1.38, 0], 0.05)
  box(sc, red, 0, 1.24, 0, 0.52, 0.58, 0.24, 0.05) // faded flannel shirt
  box(sc, white, 0, 1.24, 0.125, 0.44, 0.07, 0.02)
  for (const s of [-1, 1]) box(sc, red, s * 0.44, 1.36, 0, 0.38, 0.16, 0.16, 0.04)
  ball(sc, 0xd8b482, 0, 1.72, 0, 0.26, 0.28, 0.26, 8) // burlap head
  cyl(sc, 0xc9a055, 0, 1.94, 0, 0.66, 0.24, 0.08, 10) // iconic woven bamboo caping hat
  for (const s of [-1, 1]) {
    box(sc, yellow, s * 0.58, 1.18, 0, 0.1, 0.34, 0.04).rotation.z = s * 0.18 // dangling cloth strips
  }
  // Bird-scarer bamboo stakes & string with colorful fluttering plastic pennants across the rice field
  const scarerLines = [
    [[26.8, 1.65, 9.2], [33.4, 1.65, 15.2]],
    [[21.0, 1.55, 9.4], [23.2, 1.55, 15.4]],
  ]
  const flagCols = [red, yellow, white, 0x3b82f6, 0x14b8a6]
  for (const [pA, pB] of scarerLines) {
    pole(g, wood, [pA[0], 0, pA[2]], pA, 0.045)
    pole(g, wood, [pB[0], 0, pB[2]], pB, 0.045)
    pole(g, white, pA, pB, 0.012)
    for (let f = 1; f <= 7; f++) {
      const u = f / 8
      const fx = pA[0] + (pB[0] - pA[0]) * u
      const fz = pA[2] + (pB[2] - pA[2]) * u
      const fy = pA[1] - 0.16 * Math.sin(u * Math.PI)
      box(g, flagCols[f % flagCols.length], fx, fy - 0.1, fz, 0.14, 0.18, 0.015).rotation.y = f * 0.45
    }
  }

  for (const x of [22, 23.3, 26.8, 28]) {
    box(g, 0x6d5438, x, 0.09, 22.7, 0.94, 0.17, 5.8, 0.05)
    block(x, 22.7, 0.86, 5.8)
    for (let i = 0; i < 10; i++) {
      const z = 20.15 + i * 0.56
      plant(g, x, z, false, 0.13)
      cyl(g, wood, x, 0.52, z, 0.025, 0.96)
      for (let j = 0; j < 4; j++)
        ball(
          g,
          pick([0xe84624, 0xff782a, 0x6a9241]),
          x + 0.11 * Math.sin(j * 2),
          0.39 + rnd() * 0.24,
          z + 0.15 * Math.cos(j * 2),
          0.041,
          0.149,
          0.042,
          5,
        ).rotation.z = j * 0.47
    }
  }
  const marker = group(g, 26.85, 0, 8.75)
  cyl(marker, wood, 0, 0.64, 0, 0.077, 1.28)
  sign(marker, 'SAWAH  →', 0, 1.17, 0.095, 1.65, 0.38, 0x614934)
  marker.rotation.y = -0.35
  block(26.85, 8.75, 0.12, 0.43)
  for (let x = -24; x < 41; x += 2) {
    for (const z of [-7.2, 33.48]) {
      for (const h of [0.34, 0.69]) pole(g, wood, [x, h, z], [x + 2, h, z], 0.058)
      cyl(g, dark, x, 0.42, z, 0.094, 0.91)
    }
  }
  for (const x of [-21.06, 37.38]) {
    for (let z = -7; z < 34; z += 2) {
      for (const h of [0.34, 0.69]) pole(g, wood, [x, h, z], [x, h, z + 2], 0.058)
      cyl(g, dark, x, 0.42, z, 0.094, 0.91)
    }
  }
  bakeCells(g)
  // Tidy clumps of grass strictly lining the road edges (zero in river, bridges, or cross-streets)
  const bladeSpots = []
  const badBlade = (bx, bz) =>
    (bx > 8.2 && bz > 6.16 && bz < 8.32) ||
    (bz > 5.5 && bz < 8.9 && [16, 25, 35].some((x) => Math.abs(bx - x) < 1.55)) ||
    Math.abs(Math.abs(bx) - 7) < 1.48 ||
    (bz > 5.8 && bz < 26.5 && (Math.abs(bx - 24.5) < 1.35 || Math.abs(bx - 34.5) < 1.35))
  for (const lz of [4.75, 17.75, 30.75]) {
    for (let x = -20.8; x < 37.0; x += 0.38) {
      for (const side of [-1, 1]) {
        const bx = x + rnd() * 0.25
        const bz = lz + side * (1.38 + rnd() * 0.20)
        if (badBlade(bx, bz)) continue
        if (lz === 4.75 && side === 1 && bx > 8.4) continue
        bladeSpots.push([bx, bz, 0.14 + rnd() * 0.28, rnd() * 6])
      }
    }
  }
  for (const lx of [-7, 7]) {
    for (let z = -6.0; z < 32.8; z += 0.42) {
      if ([4.75, 17.75, 30.75].some((lz) => Math.abs(z - lz) < 1.65)) continue
      for (const side of [-1, 1]) {
        const bx = lx + side * (1.38 + rnd() * 0.18)
        const bz = z + rnd() * 0.24
        if (bx > 8.2 && bz > 6.16 && bz < 8.32) continue
        bladeSpots.push([bx, bz, 0.14 + rnd() * 0.26, rnd() * 6])
      }
    }
  }
  const blades = new T.InstancedMesh(geometry, straw, bladeSpots.length)
  const obj = new T.Object3D()
  bladeSpots.forEach(([bx, bz, sy, ry], i) => {
    obj.position.set(bx, 0, bz)
    obj.scale.set(1, sy, 1)
    obj.rotation.y = ry
    obj.updateMatrix()
    blades.setMatrixAt(i, obj.matrix)
  })
  scene.add(blades)
  detail.push(blades)
  return (t, cam, low) => {
    waterUniforms.uTime.value = t
    glints.position.x = 0.09 * Math.sin(t * 1.85)
    strawUniforms.uTime.value = t
    strawUniforms.uWind.value = low ? 0 : 1
    updateFoliage(t, low)
    for (const { part, x, z, w, d } of plots) {
      const dist = Math.hypot(
        Math.max(0, Math.abs(x - cam.x) - w / 2),
        Math.max(0, Math.abs(z - cam.z) - d / 2),
      )
      part.setDrawRange(0, dist > 24 ? 6 : dist > 13 || low ? 18 : 36)
    }
  }
}
