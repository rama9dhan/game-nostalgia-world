import * as T from 'three'
import {
  paint,
  tile,
  atlas,
  foliage,
  group,
  bake,
  bakeCells,
  batchScenery,
  ball,
  cyl,
  pole,
  box,
  shadow,
  pi,
  wood,
  dark,
  light,
  red,
  white,
  yellow,
  rnd,
  pick,
} from './art.js'

const windUniforms = { uTime: { value: 0 }, uWind: { value: 1 } }
export function updateFoliage(t, low) {
  windUniforms.uTime.value = t
  windUniforms.uWind.value = low ? 0 : 1
}

function addWindSway(mat, amp = 0.09, freq = 1.35) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime
    shader.uniforms.uWind = windUniforms.uWind
    shader.vertexShader =
      'uniform float uTime, uWind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        if (uWind > 0.01) {
          #ifdef USE_INSTANCING
            float phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.53;
          #else
            float phase = position.x * 0.41 + position.z * 0.49;
          #endif
          float h = clamp(position.y * 0.35 + 0.35, 0.0, 1.2);
          float sway = sin(uTime * ${freq.toFixed(2)} + phase) * ${amp.toFixed(3)} * h * uWind;
          transformed.x += sway;
          transformed.z += cos(uTime * ${(freq * 0.78).toFixed(2)} + phase * 1.3) * ${(amp * 0.55).toFixed(3)} * h * uWind;
        }`,
      )
  }
}

export function terrain(scene) {
  const tex = paint(2048, 2048, (c, W) => {
    c.scale(W / 96, W / 96)
    c.translate(42, 35)
    c.fillStyle = '#53733a'
    c.fillRect(-42, -35, 96, 96)
    const dot = (x, z, r, h, color) => {
      c.beginPath()
      c.ellipse(x, z, r, h, 0, 0, pi * 2)
      c.fillStyle = color
      c.fill()
    }
    for (let i = 0; i < 4200; i++)
      dot(
        rnd() * 88 - 34,
        rnd() * 62 - 18,
        0.28 + rnd() * 2.1,
        0.24 + rnd() * 1.2,
        pick(['#35592738', '#799c422c', '#2a4a2430', '#a9bf5222', '#476e3336']),
      )
    function road(x, z, w, h) {
      for (let n = 4; n >= 0; n--) {
        c.beginPath()
        c.roundRect(x - 0.15 * n, z - 0.15 * n, w + 0.3 * n, h + 0.3 * n, 1.0)
        c.fillStyle = ['#b89f82', '#a48d6f', '#867a54', '#637641', '#4d6c37'][n]
        c.fill()
      }
      for (let i = 0; i < 65 * (w + h); i++) {
        const a = rnd(),
          b = rnd(),
          s = rnd() < 0.5
        dot(
          x + (s ? a : Math.round(a)) * w,
          z + (s ? Math.round(b) : b) * h,
          0.12 + rnd() * 0.42,
          0.08 + rnd() * 0.32,
          pick(['#bfa688aa', '#8b775680', '#4f703688', '#68854266']),
        )
      }
    }
    for (const z of [0, 13, 26]) for (const x of [-14, 0, 14]) road(x - 4.68, z - 2.55, 9.36, 7.6)
    road(-5.8, 8.9, 11.5, 8.35)
    for (const x of [-7, 7]) road(x - 1.42, -7, 2.84, 45)
    for (const z of [4.75, 17.75, 30.75]) road(-28, z - 1.47, 68, 2.94)
    road(21, -2, 17, 7)
    road(24, 6, 2, 20)
    road(20, 16, 17, 3)
    road(34, 6, 2, 13)
    road(19, 7, 2, 12)
    for (const z of [4.75, 17.75, 30.75]) {
      c.fillStyle = z > 28 ? '#826959' : z < 8 ? '#c5a177' : '#887f74'
      c.fillRect(-22, z - 1.24, 60, 2.48)
      for (let j = 0; j < 240; j++)
        dot(
          rnd() * 58 - 22,
          z + (rnd() - 0.5) * 2.5,
          rnd() * 0.72,
          0.03 + rnd() * 0.16,
          pick(['#76645527', '#e9c28d39', '#6c604920']),
        )
    }
    for (const z of [0, 13, 26])
      for (const x of [-14, 0, 14, 24, 34]) {
        if ((z === 13 && x === 0) || (x > 20 && z > 0)) continue
        for (let i = 0; i < 12; i++) {
          c.fillStyle = '#3827130e'
          c.fillRect(x - 4.8 + i * 0.05, z - 5.8, 9.6 - i * 0.1, 6.65 - i * 0.14)
        }
      }
    // Worn brick apron and the edges of the old school road.
    c.save()
    c.beginPath()
    c.rect(-19.4,24.2,39.2,7.72)
    c.clip()
    c.fillStyle='#654632'
    c.fillRect(-20,24.2,40,8)
    for (let row=0;row<35;row++) for(let col=0;col<84;col++){
      const x=-19.9+col*.482+(row%2)*.241
      c.fillStyle=pick(['#9a654d','#ad8065','#b78662','#936850','#986348','#c18866'])
      c.fillRect(x,24.2+row*.239,.452,.213)
    }
    c.restore()
    for (let i = 0; i < 22000; i++)
      dot(
        rnd() * 54 - 27,
        rnd() * 49 - 11,
        rnd() ** 3 * 0.67 + 0.028,
        rnd() ** 4 * 0.29 + 0.024,
        pick(['#ffefb02a', '#ffed9b21', '#99312513', '#87381c0d']),
      )
    for (let i = 0; i < 14000; i++)
      dot(rnd() * 50 - 25, rnd() * 43 - 8, rnd() * 0.077 + 0.02, 0.036, pick(['#fff3aa66', '#763b2133']))
  })
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 8
  const material = new T.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grit = { value: atlas }
    shader.vertexShader='varying vec2 shoreXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshoreXZ=(modelMatrix*vec4(position,1.)).xz;')
    shader.fragmentShader='varying vec2 shoreXZ;\n'+shader.fragmentShader
    shader.fragmentShader =
      'uniform sampler2D grit;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 uv=vMapUv*27.;
      vec3 fine=textureGrad(grit,vec2(.006,.506)+fract(uv)*.488,dFdx(uv)*.488,dFdy(uv)*.488).rgb;
      vec3 patches=texture2D(grit,vec2(.006,.506)+abs(fract(uv*.19)-.5)*.966).rgb;
      diffuseColor.rgb *= (.62 + fine*0.85)*(.82+patches.rrr*0.36);
      vec2 shore=shoreXZ;
      float bay=shore.x+26.61-.39*sin(.48*shore.y)-.17*cos(1.38*shore.y);
      float sand=1.-smoothstep(3.42,5.38,bay+.24*sin(shore.y*.9)+.48*(fine.r-.42));
      float grain=fract(52.982*fract(dot(shore*86.,vec2(.067,.006))));
      vec3 dunes=mix(vec3(.58,.338,.167),vec3(.94,.703,.386),smoothstep(.31,1.27,bay+.06*grain));
      diffuseColor.rgb=mix(diffuseColor.rgb,dunes*(.83+.18*patches.g+.093*fine.r+.055*grain),sand);
    `,
      )
  }
  const ground=new T.PlaneGeometry(84,96,156,160)
  const v=ground.attributes.position
  for(let i=0;i<v.count;i++){
    const x=v.getX(i)+12,z=13-v.getY(i)
    const q=x+26.61-.39*Math.sin(.48*z)-.17*Math.cos(1.38*z)
    v.setZ(i,-.18*(1-T.MathUtils.smoothstep(q,-.48,.85))-.59*(1-T.MathUtils.smoothstep(q,-2.9,-.42)))
  }
  ground.computeVertexNormals()
  const m = new T.Mesh(ground, material)
  m.rotation.x = -pi / 2
  m.position.set(12,0,13)
  tex.repeat.x=84/96;tex.offset.x=12/96
  scene.add(m)
  m.userData.snow = 1
  m.receiveShadow = true
}
export function plant(p, x, z, pot = false, y = 0) {
  if (pot) {
    cyl(p, 0xbd5735, x, y + 0.21, z, 0.34, 0.42, 1.42)
    cyl(p, 0xea8350, x, y + 0.39, z, 0.53, 0.102)
    y += 0.4
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = 0.13 + rnd() * 0.21
    const l = ball(
      p,
      pick([0x386336, 0x7b9936, 0x9aa63d, 0x457337]),
      x + Math.sin(a) * r * 0.59,
      y + r * 0.51,
      z + Math.cos(a) * r * 0.59,
      0.115,
      r * 1.9,
      0.029,
      4,
    )
    l.rotation.set(i * 0.17, a, 0, 'YXZ')
  }
  if (rnd() > 0.36)
    for (let i = 0; i < 3; i++) {
      const a = x + rnd() * 0.34 - 0.17,
        b = z + rnd() * 0.31 - 0.155
      const color = pick([white, red, yellow, 0xfd6991])
      if (pot || i === 0) {
        pole(p, 0x597b37, [x, y, z], [a, y + 0.36, b], 0.014)
        for (let j = 0; j < 5; j++) {
          const angle = j * 1.257
          ball(
            p,
            color,
            a + 0.056 * Math.sin(angle),
            y + 0.377,
            b + 0.056 * Math.cos(angle),
            0.083,
            0.061,
            0.102,
            5,
          ).rotation.y = angle
        }
      } else ball(p, color, a, y + 0.337, b, 0.139, 0.122, 0.148, 6)
      ball(p, yellow, a, y + 0.393, b, 0.062, 0.041, 0.06, 5)
    }
}

let sakuraFoliageTex = null
function getSakuraFoliage() {
  if (sakuraFoliageTex) return sakuraFoliageTex
  sakuraFoliageTex = paint(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W)
    // Lush pastel-pink cherry blossom clusters (bright white-pink base so instanced colors stay vibrant pink!)
    const shades = ['#ffd6e6', '#ffecf4', '#ffb8d4', '#fff5f9', '#ffa3c7', '#ffc6dd']
    for (let i = 0; i < 64; i++) {
      const a = (i * 2.39996) % (pi * 2)
      const rad = Math.sqrt((i + 0.5) / 64) * (W * 0.37)
      const cx = W * 0.5 + Math.cos(a) * rad + (rnd() - 0.5) * 18
      const cy = W * 0.5 + Math.sin(a) * rad + (rnd() - 0.5) * 18
      const pr = 11 + rnd() * 14
      const col = shades[i % shades.length]
      // 5-petal sakura flower cluster
      c.fillStyle = col
      for (let k = 0; k < 5; k++) {
        const pa = a + k * (pi * 2 / 5)
        c.beginPath()
        c.ellipse(cx + Math.cos(pa) * pr * 0.52, cy + Math.sin(pa) * pr * 0.52, pr * 0.54, pr * 0.38, pa, 0, pi * 2)
        c.fill()
      }
      // Soft warm pink-gold blossom center
      c.fillStyle = i % 3 === 0 ? '#ffe599' : '#ff85b3'
      c.beginPath()
      c.arc(cx, cy, pr * 0.18, 0, pi * 2)
      c.fill()
    }
  })
  return sakuraFoliageTex
}

let mapleFoliageTex = null
function getMapleFoliage() {
  if (mapleFoliageTex) return mapleFoliageTex
  mapleFoliageTex = paint(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W)
    // Lush Canadian Red Maple leaf clusters (vibrant scarlet, crimson, vermilion & deep maple red)
    const shades = ['#d92323', '#ef3b2d', '#b81920', '#ff5436', '#c71f24', '#e32b2b', '#ff6b3d']
    for (let i = 0; i < 66; i++) {
      const a = (i * 2.39996) % (pi * 2)
      const rad = Math.sqrt((i + 0.5) / 66) * (W * 0.37)
      const cx = W * 0.5 + Math.cos(a) * rad + (rnd() - 0.5) * 16
      const cy = W * 0.5 + Math.sin(a) * rad + (rnd() - 0.5) * 16
      const sz = 14 + rnd() * 14
      const rot = rnd() * pi * 2
      c.save()
      c.translate(cx, cy)
      c.rotate(rot)
      c.fillStyle = shades[i % shades.length]
      // Iconic 5-lobed Canadian maple leaf silhouette
      c.beginPath()
      c.moveTo(0, sz * 0.65)
      c.lineTo(-sz * 0.22, sz * 0.42)
      c.lineTo(-sz * 0.82, sz * 0.45)
      c.lineTo(-sz * 0.58, sz * 0.08)
      c.lineTo(-sz * 0.96, -sz * 0.16)
      c.lineTo(-sz * 0.42, -sz * 0.24)
      c.lineTo(-sz * 0.48, -sz * 0.68)
      c.lineTo(-sz * 0.16, -sz * 0.52)
      c.lineTo(0, -sz * 0.98)
      c.lineTo(sz * 0.16, -sz * 0.52)
      c.lineTo(sz * 0.48, -sz * 0.68)
      c.lineTo(sz * 0.42, -sz * 0.24)
      c.lineTo(sz * 0.96, -sz * 0.16)
      c.lineTo(sz * 0.58, sz * 0.08)
      c.lineTo(sz * 0.82, sz * 0.45)
      c.lineTo(sz * 0.22, sz * 0.42)
      c.closePath()
      c.fill()
      // Subtle dark crimson mid-vein accent
      c.strokeStyle = 'rgba(110, 12, 16, 0.35)'
      c.lineWidth = 1.2
      c.beginPath()
      c.moveTo(0, sz * 0.55)
      c.lineTo(0, -sz * 0.72)
      c.stroke()
      c.restore()
    }
  })
  return mapleFoliageTex
}

let summerFoliageTex = null
function getSummerFoliage() {
  if (summerFoliageTex) return summerFoliageTex
  summerFoliageTex = paint(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W)
    // Lush sunlit tropical emerald-green leaf clusters
    const shades = ['#9cc16c', '#b1cd68', '#75a353', '#acce76', '#79bc61', '#c5da74']
    for (let i = 0; i < 107; i++) {
      const a = (i * 2.39996) % (pi * 2)
      const rad = Math.sqrt((i + 0.5) / 107) * (W * 0.37)
      const cx = W * 0.5 + Math.cos(a) * rad + (rnd() - 0.5) * 16
      const cy = W * 0.5 + Math.sin(a) * rad + (rnd() - 0.5) * 16
      const rx = 10 + rnd() * 12
      const ry = rx * 0.56
      const rot = rnd() * pi * 2
      c.save()
      c.translate(cx, cy)
      c.rotate(rot)
      c.fillStyle = shades[i % shades.length]
      c.beginPath()
      c.ellipse(0, 0, rx, ry, 0, 0, pi * 2)
      c.fill()
      c.strokeStyle = 'rgba(26, 72, 22, 0.32)'
      c.lineWidth = 1.2
      c.beginPath()
      c.moveTo(-rx * 0.72, 0)
      c.lineTo(rx * 0.72, 0)
      c.stroke()
      c.restore()
    }
  })
  return summerFoliageTex
}

export function canopy(scene, dynamic = false) {
  const cards = []
  const mat = new T.MeshLambertMaterial({
    map: dynamic ? getSakuraFoliage() : foliage,
    side: T.DoubleSide,
    alphaTest: 0.35,
    emissive: dynamic ? new T.Color(0xff9ec6) : new T.Color(0x000000),
    emissiveIntensity: dynamic ? 0.34 : 0,
  })
  addWindSway(mat, dynamic ? 0.066 : 0.052, dynamic ? 1.35 : 1.2)
  const palettes = {
    spring: [0xffcfe2, 0xffe6f0, 0xffb5d3, 0xfff4f8, 0xffa0c7],
    summer: [0x98b45d, 0xb6c357, 0x7da555, 0xa7c96c, 0x8bba67],
    winter: [0xcce3e8, 0x90b2aa, 0xf1fcff, 0x8bacb0, 0x9ac0c5],
    fall: [0xe82525, 0xff4230, 0xc4141c, 0xff5a2e, 0xd61e24],
  }
  let meshRef = null
  let curSeason = null
  const seeds = []
  function applySeason(season = 'spring') {
    const mode = palettes[season] ? season : 'spring'
    if (curSeason === mode || !meshRef) return
    curSeason = mode
    mat.map = mode === 'spring' ? getSakuraFoliage() : mode === 'fall' ? getMapleFoliage() : getSummerFoliage()
    if (mode === 'spring') {
      mat.emissive.setHex(0xff9ec6)
      mat.emissiveIntensity = 0.09
    } else if (mode === 'fall') {
      mat.emissive.setHex(0xa81c16)
      mat.emissiveIntensity = 0.07
    } else {
      mat.emissive.setHex(0x28541e)
      mat.emissiveIntensity = 0.14
    }
    mat.needsUpdate = true
    const pal = palettes[mode]
    const multBase = mode === 'spring' ? 0.93 : mode === 'fall' ? 0.88 : 0.86
    const multSpan = mode === 'spring' ? 0.15 : mode === 'fall' ? 0.22 : 0.24
    const col = new T.Color()
    for (let i = 0; i < cards.length; i++) {
      const sd = seeds[i]
      col.setHex(pal[sd.pi % pal.length]).multiplyScalar(multBase + sd.r * multSpan)
      meshRef.setColorAt(i, col)
    }
    if (meshRef.instanceColor) meshRef.instanceColor.needsUpdate = true
  }
  return {
    add(x, y, z, w, h, angle, tilt) {
      const obj = new T.Object3D()
      obj.position.set(x, y, z)
      obj.rotation.set(tilt, angle, rnd() * 0.6 - 0.3, 'YXZ')
      obj.scale.set(w, h, 1)
      obj.updateMatrix()
      cards.push(obj.matrix)
      seeds.push({ pi: Math.floor(rnd() * 100), r: rnd() })
    },
    finish() {
      if (!cards.length) return
      meshRef = new T.InstancedMesh(new T.PlaneGeometry(), mat, cards.length)
      cards.forEach((m, i) => {
        meshRef.setMatrixAt(i, m)
        if (!dynamic) {
          meshRef.setColorAt(i, new T.Color(pick(palettes.summer)).multiplyScalar(0.82 + rnd() * 0.36))
        }
      })
      meshRef.userData.snow=5
      meshRef.castShadow = meshRef.receiveShadow = true
      scene.add(meshRef)
      if (dynamic) applySeason('spring')
    },
    setSeason: applySeason,
  }
}
// Curved coconut fronds, with separate tapered leaflets and drooping tips.
export function palm(scene, x, z, s) {
  const g = group(scene, x, 0, z)
  g.scale.setScalar(s)
  const a = rnd() * 6.28
  g.rotation.y = a
  const point = (t) => [0.52 * t * t, 5.65 * t, 0]
  for (let i = 0; i < 14; i++) {
    pole(g, i % 2 ? 0x795942 : 0x87694e, point(i / 14), point((i + 1) / 14), 0.29 - i * 0.008, 0.94, 8)
    cyl(g, 0x604730, ...point(i / 14), 0.303 - i * 0.008, 0.035, 1, 8)
  }
  const verts = [],
    colors = []
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.4,
      slope = (i % 5) * 0.55 - 0.76,
      len = 2.4 + rnd() * 0.74
    const tip = (u, w = 0, drop = 0) => [
      0.52 + Math.cos(angle) * u * len - Math.sin(angle) * w,
      5.65 + u * slope + u * (1 - u) * 3.4 - drop,
      Math.sin(angle) * u * len + Math.cos(angle) * w,
    ]
    for (let k = 0; k < 5; k++) pole(g, 0x727834, tip(k / 5), tip((k + 1) / 5), 0.053 - 0.009 * k, 0.7, 4)
    for (let j = 0; j < 24; j++) {
      const t = j / 24
      const w = 0.13 + 0.43 * Math.sin(t * pi) ** 0.66
      for (const side of [-1, 1]) {
        const color = new T.Color(pick([0x485e27, 0x658233, 0x789236, 0x355925, 0x547936])).multiplyScalar(
          0.78 + 0.15 * (i % 5),
        )
        verts.push(...tip(t), ...tip(t + 0.055), ...tip(t + 0.09, side * w, w * (0.45 + rnd() * 0.68)))
        for (let k = 0; k < 3; k++) colors.push(...color.toArray())
      }
    }
    if (i < 7)
      ball(
        g,
        0x83742d,
        0.52 + Math.sin(i) * 0.21,
        5.39 + rnd() * 0.22,
        Math.cos(i) * 0.2,
        0.22,
        0.33,
        0.22,
        7,
      )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, leafMat)
  mesh.castShadow = true
  mesh.userData.snow=5
  g.add(mesh)
  bake(g)
}
const leafMat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
addWindSway(leafMat, 0.075, 1.1)
function mango(scene, leaves, x, z, s) {
  const g = group(scene, x, 0, z)
  g.scale.setScalar(s)
  shadow(g, 0, 0, 4.6, 3.6)
  pole(g, dark, [0, 0, 0], [0.14, 2.58, 0], 0.5, 0.49, 10)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a),
      h = 3.2 + rnd() * 1.64
    const branch = [dx * 1.27, h - 0.68, dz * 1.27]
    pole(g, wood, [0.11, 1.44 + rnd() * 0.85, 0], branch, 0.168, 0.48)
    pole(g, dark, [0.02, 0.47, 0], [dx * 0.53, 0.02, dz * 0.53], 0.18, 0.31)
    for (let j = -1; j <= 1; j++) {
      const b = a + j * 0.32
      pole(g, dark, branch, [1.91 * Math.cos(b), h, 1.91 * Math.sin(b)], 0.062, 0.27, 5)
      const r = j === 0 ? 1 : 1.97
      leaves.add(
        x + Math.cos(b) * s * r,
        (h + 0.44 + (j === 0 ? 0.66 : 0)) * s,
        z + Math.sin(b) * s * r,
        2.44 * s,
        2.36 * s,
        -b + j * 0.81,
        0.45 + rnd() * 0.82,
      )
    }
  }
  bake(g)
}
export function garden(scene, block, hide, detail) {
  const leaves = canopy(scene, false)
  const seasonalTrees = canopy(scene, true)
  const trees = [
    [-19.8,-2,.9],[-9.3,-2,.86],[-20.2,14.1,.8],
    [-19.6,21.85,1.1],[8.69,21,.76],[19.82,22,.72],
    [30,28.68,.82],[24.2,32,1.15],[5.92,.69,.75],[18.78,1.34,.71],
    [29.13,1.3,.75],[22.22,1.08,.71],
    [-5.66,.63,.76],[2.5,21.5,.96],[-4.55,20.04,.84],
  ]
  for (let x = -26; x < 47; x += 4 + rnd() * 4) {
    trees.push([x, -20 - rnd() * 4, 1.23 + rnd() * 0.55], [x, 43 + rnd() * 3, 1.21 + rnd() * 0.45])
  }
  
  const trunks = group(scene)
  for (const [x, z, s] of trees) {
    mango(trunks, seasonalTrees, x, z, s)
    block(x, z, 0.48 * s, 0.48 * s)
    hide({ position: { x, z } }, .51*s, 3.1*s)
    hide({ position: { x, z } }, 2.3*s, 6.9*s, 2.3*s)
  }
  // Coconut palms shown in Summer (framing Lapangan & outer Sawah/Pasar Malam, zero roof clipping)
  const palmsGroup = group(scene)
  for (const [x, z, s] of [
    [-5.4, 9.2, 1.14],
    [5.4, 9.2, 1.12],
    [-5.2, 15.3, 1.18],
    [5.65, 15.3, 1.06],
    [35.6, 2.29, 1.01],
    [35.8, 16.5, 1.22],
    [20.23,19.66,1.11],
    [20.2, 26.2, 1.32],
    [6.7, 23.6, 1.18],
    [35.0, 29.0, 1.34],
    [-13.0, 33.4, 1.1],
    [-19.5, 26.0, 1.22],
  ]) {
    palm(palmsGroup, x, z, s)
    block(x, z, 0.38, 0.38)
    hide({ position: { x, z } }, 0.23, 5)
  }
  batchScenery(trunks)
  batchScenery(palmsGroup)
  palmsGroup.traverse(o=>{if(o.material===leafMat)o.userData.snow=5})
  const g = group(scene)
  for (const z of [0, 13, 26]) {
    for (const x of [-14, 0, 14]) {
      if (z === 26 || (z === 13 && x === 0)) continue
      for (const side of [-1, 1]) {
        const X = x + side * 3.97
        for (const h of [0.33, 0.65]) pole(g, wood, [X - 1.18, h, z + 2.56], [X + 1.18, h, z + 2.56], 0.064)
        for (let i = -4; i <= 4; i++) {
          const a = X + i * 0.27
          cyl(
            g,
            pick([0xa5804a, 0xc1995f, 0x88613c]),
            a,
            0.435,
            z + 2.57,
            0.087,
            0.83 + rnd() * 0.16,
            1,
            6,
          ).rotation.z = rnd() * 0.1 - 0.05
          cyl(g, dark, a, 0.655, z + 2.57, 0.097, 0.034)
          leaves.add(a, 0.28, z + 2.34, 0.84, 0.73, rnd() * 3, 0.22)
          if (i % 2 === 0) plant(g, a, z + 2.84)
        }
        block(X, z + 2.56, 2.33, 0.11)
      }
    }
    for (let x = -19.6; x < 35; x += 14) {
      const b = z === 26 ? 32.15 : z === 13 && x>21 ? 16.24 : z + 2.12
      cyl(g, 0x544b43, x, 3, b, 0.147, 6, 0.76)
      box(g, dark, x, 5.64, b, 0.093, 0.097, 1.22)
      block(x, b, 0.17, 0.17)
      for (const d of [-0.47, 0.02, 0.47]) {
        cyl(g, inkColor, x, 5.8, b + d, 0.089, 0.23)
        const pt = (u) => [x + 14 * u, 5.9 - Math.sin(u * pi) * (0.8 + 0.39 * d), b + d]
        for (let j = 0; j < 10; j++) pole(g, inkColor, pt(j / 10), pt((j + 1) / 10), 0.017, 1, 4)
      }
    }
  }
  bakeCells(g)
  // Keep yards and walkways tidy without random ground leaf clutter
  leaves.finish()
  seasonalTrees.finish()
  bananaGroves(scene,block)
  lushUndergrowth(scene)
  let activeSeason = null
  return {
    setSeason(season = 'spring') {
      const next = ['spring', 'summer', 'fall', 'winter'].includes(season) ? season : 'spring'
      if (activeSeason === next) return
      activeSeason = next
      seasonalTrees.setSeason(next)
      palmsGroup.visible = next === 'summer' || next === 'winter'
    },
  }
}

// Critterz-inspired lush ferns, swaying wildflowers/daisies & mossy woodland stones along paths
function lushUndergrowth(scene) {
  // 1. Arching emerald woodland fern fronds (instanced + wind-swaying)
  const fVerts = [], fCols = []
  for (let frond = 0; frond < 7; frond++) {
    const a = frond * (pi * 2 / 7) + (frond % 2) * 0.25
    const dx = Math.cos(a), dz = Math.sin(a)
    const sx = -dz, sz = dx
    const len = 0.44 + (frond % 3) * 0.12
    const arch = 0.24 + (frond % 2) * 0.1
    const baseC = new T.Color(0x285426)
    const tipC = new T.Color(frond % 2 ? 0x6ea83e : 0x569438)
    for (let k = 0; k < 4; k++) {
      const u0 = k / 4, u1 = (k + 1) / 4
      const w0 = (1 - u0 * 0.65) * 0.11
      const y0 = Math.sin(u0 * pi * 0.72) * arch
      const y1 = Math.sin(u1 * pi * 0.72) * arch
      const p0x = dx * len * u0, p0z = dz * len * u0
      const p1x = dx * len * u1, p1z = dz * len * u1
      fVerts.push(
        p0x - sx * w0, y0, p0z - sz * w0,
        p0x + sx * w0, y0, p0z + sz * w0,
        p1x, y1, p1z,
      )
      const c0 = baseC.clone().lerp(tipC, u0)
      const c1 = baseC.clone().lerp(tipC, u1)
      fCols.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b, c1.r, c1.g, c1.b)
    }
  }
  const fGeo = new T.BufferGeometry()
  fGeo.setAttribute('position', new T.Float32BufferAttribute(fVerts, 3))
  fGeo.setAttribute('color', new T.Float32BufferAttribute(fCols, 3))
  fGeo.computeVertexNormals()
  const fMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.78 })
  addWindSway(fMat, 0.05, 1.55)

  const inRiver = (x, z) => x > 18.8 && z > 6.18 && z < 8.32
  const onCrossRoad = (x, z) =>
    (z > 24.15 && z < 31.85 && Math.abs(x) < 19) ||
    Math.abs(Math.abs(x) - 7) < 1.55 ||
    (z > 5.8 && z < 26.5 && (Math.abs(x - 24.5) < 1.35 || Math.abs(x - 34.5) < 1.35)) ||
    (z > 5.5 && z < 8.9 && [25, 35].some((bx) => Math.abs(x - bx) < 1.55))

  const fernSpots = []
  // Tidy emerald ferns lining horizontal & vertical road curbs only
  for (const laneZ of [4.75, 17.75, 30.75]) {
    for (let x = -20.5; x < 36.5; x += 2.35) {
      for (const side of [-1, 1]) {
        const fx = x + rnd() * 0.7
        const fz = laneZ + side * (1.50 + rnd() * 0.14)
        if (inRiver(fx, fz) || onCrossRoad(fx, fz)) continue
        if (laneZ === 4.75 && side === 1 && fx > 8.4) continue // north bank has its own neat border
        fernSpots.push([fx, fz, 0.56 + rnd() * 0.34, rnd() * 6.28])
      }
    }
  }
  for (const laneX of [-7, 7]) {
    for (let z = -5.5; z < 32.5; z += 2.5) {
      if ([4.75, 17.75, 30.75].some((lz) => Math.abs(z - lz) < 1.85)) continue
      for (const side of [-1, 1]) {
        const fx = laneX + side * (1.48 + rnd() * 0.14)
        const fz = z + rnd() * 0.6
        if (inRiver(fx, fz)) continue
        fernSpots.push([fx, fz, 0.54 + rnd() * 0.32, rnd() * 6.28])
      }
    }
  }
  // Neat ferns along dry south riverbank (strictly outside water & bridges)
  for (let x = 19.6; x < 37.5; x += 1.65) {
    if ([25, 35].some((bx) => Math.abs(x - bx) < 1.65)) continue
    fernSpots.push([x + rnd() * 0.35, 8.38 + rnd() * 0.18, 0.68 + rnd() * 0.34, rnd() * 6.28])
  }
  const ferns = new T.InstancedMesh(fGeo, fMat, fernSpots.length)
  const o = new T.Object3D()
  fernSpots.forEach(([x, z, sc, ry], i) => {
    o.position.set(x, 0.01, z)
    o.rotation.set(0, ry, 0)
    o.scale.set(sc, sc * (0.85 + rnd() * 0.35), sc)
    o.updateMatrix()
    ferns.setMatrixAt(i, o.matrix)
    ferns.setColorAt(i, new T.Color().setScalar(0.82 + rnd() * 0.34))
  })
  ferns.receiveShadow = true
  ferns.userData.snow = 4
  scene.add(ferns)

  // 2. Wildflower daisies & meadow blossoms carpeting path verges (like Critterz!)
  const daisyTex = paint(64, 64, (c) => {
    c.clearRect(0, 0, 64, 64)
    c.strokeStyle = '#3f732c'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(32, 62)
    c.quadraticCurveTo(30, 44, 32, 24)
    c.stroke()
    c.fillStyle = '#ffffff'
    for (let k = 0; k < 7; k++) {
      const a = (k * pi * 2) / 7
      c.beginPath()
      c.ellipse(32 + Math.cos(a) * 11, 22 + Math.sin(a) * 11, 7, 4.5, a, 0, pi * 2)
      c.fill()
    }
    c.fillStyle = '#f5c238'
    c.beginPath()
    c.arc(32, 22, 6, 0, pi * 2)
    c.fill()
  })
  const dMat = new T.MeshStandardMaterial({ map: daisyTex, alphaTest: 0.38, side: T.DoubleSide, roughness: 0.72 })
  addWindSway(dMat, 0.055, 1.85)
  const dGeo = new T.PlaneGeometry(0.32, 0.38)
  dGeo.translate(0, 0.19, 0)
  const dSpots = []
  // Crisp, manicured wildflower borders strictly hugging road curbs (never in river or yards!)
  for (const laneZ of [4.75, 17.75, 30.75]) {
    for (let x = -20.5; x < 36.8; x += 1.05) {
      for (const side of [-1, 1]) {
        const dx = x + rnd() * 0.55
        const dz = laneZ + side * (1.42 + rnd() * 0.18)
        if (inRiver(dx, dz) || onCrossRoad(dx, dz)) continue
        if (laneZ === 4.75 && side === 1 && dx > 8.4) continue
        if (rnd() < 0.78) dSpots.push([dx, dz, 0.68 + rnd() * 0.48, rnd() * pi])
      }
    }
  }
  for (const laneX of [-7, 7]) {
    for (let z = -5.8; z < 32.5; z += 1.15) {
      if ([4.75, 17.75, 30.75].some((lz) => Math.abs(z - lz) < 1.75)) continue
      for (const side of [-1, 1]) {
        const dx = laneX + side * (1.42 + rnd() * 0.16)
        const dz = z + rnd() * 0.5
        if (inRiver(dx, dz)) continue
        if (rnd() < 0.74) dSpots.push([dx, dz, 0.66 + rnd() * 0.44, rnd() * pi])
      }
    }
  }
  const daisies = new T.InstancedMesh(dGeo, dMat, dSpots.length)
  const flowerTints = [0xffffff, 0xfff8dc, 0xffe482, 0xdceeff, 0xffd6e6]
  dSpots.forEach(([x, z, sc, ry], i) => {
    o.position.set(x, 0.0, z)
    o.rotation.set(0, ry, 0)
    o.scale.setScalar(sc)
    o.updateMatrix()
    daisies.setMatrixAt(i, o.matrix)
    daisies.setColorAt(i, new T.Color(pick(flowerTints)))
  })
  scene.add(daisies)

  // 3. Mossy woodland boulders tucked beside trees & stream banks (decorative)
  const stones = group(scene)
  for (let i = 0; i < 48; i++) {
    const x = 19.5 + rnd() * 19
    const side = i % 2 ? 1 : -1
    if ([25, 35].some((bx) => Math.abs(x - bx) < 1.5)) continue
    const z = side < 0 ? 6.24 + rnd() * 0.08 : 8.24 + rnd() * 0.22
    const r = 0.18 + rnd() * 0.24
    const rock=ball(stones,pick([0x686e60,0x5c6655,0x767465]),x,r*.36,z,r*1.52,r*.94,r*1.17,7)
    rock.geometry=new T.DodecahedronGeometry(.51,1)
    const verts=rock.geometry.attributes.position
    const pigment=[]
    for(let j=0;j<verts.count;j++){
     const a=verts.getX(j),b=verts.getY(j),c=verts.getZ(j)
     const v=1+.17*Math.sin(10*a+i+3*c)*Math.cos(4*b+7*c)
     verts.setXYZ(j,v*a,v*b,v*c)
     const moss=T.MathUtils.smoothstep(v*b+.12*Math.cos(a*14+c*6),.07,.32)
     pigment.push(1-.21*moss,1+.56*moss,1-.43*moss)
    }
    rock.geometry.computeVertexNormals()
    rock.geometry.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
    rock.rotation.y=i*2.41
  }
  bake(stones)
}
const inkColor = 0x302b29

// Curved banana leaves sharing a common mesh. The midrib arches above the
// edges, the ends droop, and some lobes separate towards the tip.
function bananaGroves(scene,block) {
  const verts = [],
    colors = [],
    index = []
  for (let n = 0; n < 11; n++) {
    const a = 2.4 * n,
      dx = Math.cos(a),
      dz = Math.sin(a),
      upright = n % 4 === 0
    const radius = upright ? 0.72 : 1.4 + 0.28 * Math.sin(n * 4.31)
    for (let j = 0; j <= 15; j++) {
      const u = j / 15,
        h = 2.03 + Math.sin(n * 3.3) * 0.18 + (upright ? 1.59 * u : 2.73 * u - 2.83 * u * u)
      const r = radius * u
      for (let side = -1; side <= 1; side++) {
        const width = side * (0.015 + 0.34 * Math.sin(pi * u) ** 0.65) * ((n + j) % 6 === 0 ? 0.56 : 1)
        const k = verts.length / 3
        verts.push(dx * r - dz * width, h - 0.47 * Math.abs(width), dz * r + dx * width)
        const hue = new T.Color(side === 0 ? 0x96a644 : side > 0 ? 0x607e35 : 0x487536).multiplyScalar(
          0.7 + u * 0.41,
        )
        colors.push(hue.r, hue.g, hue.b)
        if (j && side > -1) index.push(k - 4, k - 1, k, k - 4, k, k - 3)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  // Keep banana groves strictly outside Sakura & Maple zones and away from roofs
  const groves = [[32.5,16.2,1.04],[37,3,.97],[37.1,20,1.09],[21.9,28.05,.92],[26.1,29.17,1.06],[26.72,26.73,1.06],[4.83,-2.2,.92],[-4.94,-2.5,.86],[19.8,-1.57,.81],[24.98,1.35,.79]]
  const leaves = new T.InstancedMesh(geometry, leafMat, groves.length)
  const g = group(scene),
    obj = new T.Object3D()
  groves.forEach(([x, z, s], i) => {
    block(x,z,.27,.27)
    obj.position.set(x, 0, z)
    obj.rotation.y = i * 2.37
    obj.scale.setScalar(s)
    obj.updateMatrix()
    leaves.setMatrixAt(i, obj.matrix)
    cyl(g, 0x788046, x, s, z, 0.217 * s, 2.09 * s, 0.68, 8)
    for (let j = 0; j < 5; j++) cyl(g, 0x84704b, x, (0.19 + j * 0.27) * s, z, 0.259 * s, 0.29 * s, 0.73, 7)
  })
  leaves.userData.snow=5
  leaves.receiveShadow = leaves.castShadow = true
  scene.add(leaves)
  bake(g)
}
