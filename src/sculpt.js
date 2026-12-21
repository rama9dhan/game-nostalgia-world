import * as T from 'three'
import { group, ball, hoop, bake, pi } from './art.js'
import { hairColors } from './wardrobe.js'

// A ribbon with a rounded cross section along a cubic path. Width varies along
// the curve so a lock of hair can fold back on itself and end in a fine point.
export function sweep(parent, color, path, radii, flat = 0.72, steps = 10) {
  const curve = new T.CubicBezierCurve3(...path.map((p) => new T.Vector3(...p)))
  const frame = curve.computeFrenetFrames(steps, false)
  const pos = [],
    index = [],
    n = 10
  for (let j = 0; j <= steps; j++) {
    const u = j / steps
    const point = curve.getPointAt(u)
    const r = Math.max(
      0.0001,
      (1 - u) ** 3 * radii[0] +
        3 * (1 - u) ** 2 * u * radii[1] +
        3 * (1 - u) * u * u * radii[2] +
        u ** 3 * radii[3],
    )
    for (let i = 0; i < n; i++) {
      const angle = (i * pi * 2) / n
      const pt = point
        .clone()
        .addScaledVector(frame.normals[j], Math.cos(angle) * r)
        .addScaledVector(frame.binormals[j], Math.sin(angle) * r * flat)
      pos.push(pt.x, pt.y, pt.z)
      if (j) {
        const a = (j - 1) * n + i,
          b = (j - 1) * n + ((i + 1) % n)
        index.push(a, b, a + n, b, b + n, a + n)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const o = new T.Mesh(geo, null)
  o.userData.tint = new T.Color(color)
  parent.add(o)
  return o
}
const velvet = new T.MeshLambertMaterial({ vertexColors: true })
velvet.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    // A soft warm bounce on grazing angles, strongest on hair and in sunlight.
    vec3 viewDir=normalize(vViewPosition);
    float edge=pow(1.-max(0.,dot(normal,viewDir)),3.);
    float fill=max(.0,dot(normal,normalize(vec3(-.45,.65,.36))));
    float key=pow(max(.0,dot(normal,normalize(viewDir+vec3(-.58,.99,.47)))),22.);
    float luma=dot(diffuseColor.rgb,vec3(.3,.6,.1));
    outgoingLight+=vec3(1.,.68,.38)*edge*(.032+fill*.20);
    outgoingLight+=vec3(1.,.85,.69)*key*(.017+.021*luma);
    outgoingLight *= mix(vec3(.54,.43,.60),vec3(1.08,1.03,1.),smoothstep(.00,.17,dot(normal,viewDir)));
    #include <opaque_fragment>
  `,
  )
}
export function finishModel(root) {
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.material = velvet
  })
}

// The face uses an elliptical cage. Add cheek volume, a soft brow ridge,
// shallow eye sockets, a smile crease and warm vertex colour around the nose.
export function sculptFace(head, form, skin, hero, adult, girl) {
  const jawScale = girl ? 0.91 : 1.02
  const sections = [
    [-0.168, 0.006, 0.006, 0.072],
    [-0.166, 0.032 * jawScale, 0.044, 0.068],
    [-0.158, 0.052 * jawScale, 0.068, 0.061],
    [-0.143, 0.082 * jawScale, 0.093, 0.048],
    [-0.113, 0.119 * (girl ? 0.96 : 1.01), 0.123, 0.032],
    [-0.083, 0.144, 0.143, 0.017],
    [-0.051, 0.155, 0.149, 0.009],
    [-0.017, 0.154, 0.152, 0.003],
    [0.035, 0.158, 0.158, 0.002],
    [0.083, 0.154, 0.151],
    [0.126, 0.139, 0.133],
    [0.163, 0.098, 0.106],
    [0.19, 0.038, 0.065],
    [0.195, 0, 0],
  ]
  const dense = []
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i],
      b = sections[i + 1]
    for (let j = 0; j < (hero ? 3 : 2); j++)
      dense.push([0, 1, 2, 3].map((k) => T.MathUtils.lerp(a[k] || 0, b[k] || 0, j / (hero ? 3 : 2))))
  }
  dense.push(sections.at(-1))
  const mesh = form(head, skin, dense, hero ? 52 : 28)
  const p = mesh.geometry.attributes.position,
    paint = []
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)),
      y = p.getY(i),
      z = p.getZ(i)
    const influence = (cx, cy, sx, sy) =>
      Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2)) * T.MathUtils.smoothstep(z, 0, 0.093)
    const blush = influence(0.094, -0.072, 0.048, 0.036)
    const socket = influence(0.068, -0.025, 0.051, 0.034)
    p.setZ(
      i,
      z +
        (girl ? 0.011 : 0.009) * blush -
        0.008 * socket +
        (girl ? 0.006 : 0.01) * influence(0.05, 0.024, 0.082, 0.022) +
        (girl ? 0.009 : 0.011) * influence(0, -0.044, 0.017, 0.046),
    )
    const fade = 1 - 0.15 * socket - 0.18 * T.MathUtils.smoothstep(y, 0.032, 0.098)
    const rosy = girl ? 1.25 : 1.0
    paint.push(fade + 0.13 * blush * rosy, fade - 0.34 * blush * rosy, fade - 0.13 * blush * rosy)
  }
  mesh.geometry.setAttribute('color', new T.Float32BufferAttribute(paint, 3))
  mesh.geometry.computeVertexNormals()
  const eyes = [],
    ink = 0x271920
  for (const s of [-1, 1]) {
    ball(head, skin, 0.15 * s, -0.047, 0, 0.067, 0.098, 0.051, 13)
    ball(head, 0xb96247, 0.161 * s, -0.046, 0.017, 0.036, 0.062, 0.025, 12)
    ball(head, skin, 0.154 * s, -0.062, 0.023, 0.025, 0.037, 0.016)
    const e = group(head, 0.061 * s, -0.025, 0.138)
    e.rotation.y = s * 0.403
    e.scale.setScalar(adult ? 0.87 : girl ? 1.07 : 1)
    ball(e, 0xfff1db, 0, 0, 0.001, 0.078, girl ? 0.066 : 0.062, 0.02, 18)
    const iris = group(e)
    ball(iris, 0x371c18, -s * 0.003, 0.002, 0.011, 0.054, girl ? 0.064 : 0.061, 0.013, 18)
    ball(iris, girl ? 0xb56433 : 0x9e5728, -s * 0.003, -0.006, 0.015, 0.046, 0.044, 0.011, 16)
    ball(iris, 0x201218, -s * 0.003, 0.005, 0.019, 0.04, 0.047, 0.011, 16)
    ball(iris, 0xfffefa, -0.009, 0.013, 0.024, girl ? 0.015 : 0.013, girl ? 0.015 : 0.013, 0.005, 10)
    ball(iris, 0xffe8c6, 0.012, -0.009, 0.025, 0.007, 0.007, 0.004, 8)
    if (girl) ball(iris, 0xffffff, 0.011, 0.014, 0.024, 0.006, 0.006, 0.004, 8)
    bake(iris, false)
    e.userData.iris = iris
    // Upper lash line (girl gets fuller curved lashes + outer winged flick)
    sweep(
      e,
      ink,
      [
        [-0.04 * s, 0.003, 0.003],
        [-0.029 * s, 0.044, 0.019],
        [0.023 * s, 0.044, 0.018],
        [s * (girl ? 0.055 : 0.042), girl ? 0.016 : 0.008, 0.002],
      ],
      girl ? [0, 0.0065, 0.0095, 0.0015] : [0, 0.005, 0.008, 0],
      1,
    )
    if (girl) {
      // Delicate outer eyelash flicks
      sweep(
        e,
        ink,
        [
          [s * 0.036, 0.024, 0.011],
          [s * 0.049, 0.032, 0.007],
          [s * 0.058, 0.034, 0.004],
          [s * 0.063, 0.038, 0.001],
        ],
        [0.003, 0.004, 0.0025, 0],
        1,
        7,
      )
      sweep(
        e,
        ink,
        [
          [s * 0.024, 0.035, 0.015],
          [s * 0.036, 0.045, 0.011],
          [s * 0.046, 0.048, 0.007],
          [s * 0.052, 0.052, 0.004],
        ],
        [0.0025, 0.0032, 0.002, 0],
        1,
        7,
      )
    }
    sweep(
      e,
      0x9c4e33,
      [
        [-0.029 * s, -0.019, 0.009],
        [0, -0.037, 0.017],
        [s * 0.026, -0.025, 0.011],
        [0.039 * s, -0.003, 0.004],
      ],
      [0, 0.002, 0.003, 0],
      1,
      7,
    )
    bake(e, false)
    eyes.push(e)
    const brow = group(head, 0.062 * s, girl ? 0.029 : 0.025, 0.148)
    brow.rotation.y = s * 0.44
    sweep(
      brow,
      0x37211b,
      girl
        ? [
            [-0.03 * s, 0.001, 0.001],
            [-0.016 * s, 0.014, 0.013],
            [0.018 * s, 0.021, 0.011],
            [0.038 * s, 0.004, 0.002],
          ]
        : [
            [-0.032 * s, 0.002, 0.001],
            [-0.02 * s, 0.011, 0.013],
            [0.017 * s, 0.019, 0.011],
            [0.038 * s, 0.001, 0.002],
          ],
      girl ? [0.002, 0.0068, 0.0055, 0] : [0.0035, 0.0118, 0.0098, 0],
      1,
    )
    bake(brow, false)
    e.userData.brow = brow
    const cheek = group(head, s * 0.093, -0.074, 0.133)
    cheek.rotation.y = s * 0.63
    ball(cheek, girl ? 0xe67c72 : 0xd97959, 0, 0, 0, girl ? 0.052 : 0.047, girl ? 0.019 : 0.015, 0.006, 10)
    bake(cheek, false)
    e.userData.cheek = cheek
    if (hero && !girl)
      for (const [u, v] of [
        [0.082, -0.071],
        [0.093, -0.078],
        [0.104, -0.068],
      ]) {
        const depth = 0.016 + Math.sqrt(1 - (u / 0.151) ** 2) * 0.145 + 0.008
        ball(head, 0xc3744f, s * u, v, depth, 0.006, 0.006, 0.005, 6)
      }
  }
  ball(head, skin, 0, -0.067, 0.161, girl ? 0.032 : 0.038, girl ? 0.027 : 0.031, girl ? 0.028 : 0.031, 16)
  ball(head, 0xf2b087, 0, -0.064, 0.174, 0.014, 0.011, 0.005)

  // Curve the lips around the cheek surface. Separate strips for teeth and tongue.
  const strips = []
  const lipColor = girl ? 0xa63f4e : 0x541f24
  for (const color of [lipColor, 0xfff6dd, 0xea6964]) {
    const geo = new T.PlaneGeometry(1, 1, 20, 1)
    const mesh = new T.Mesh(geo, null)
    mesh.userData.tint = new T.Color(color)
    const g = group(head)
    g.add(mesh)
    const m = bake(g, false)
    m.frustumCulled = false
    strips.push(m.geometry.attributes.position)
  }
  eyes.lips = (smile, open, width) => {
    for (let i = 0; i <= 20; i++) {
      const u = i / 10 - 1,
        w = Math.sqrt(1 - u * u),
        x = u * width
      const middle = -0.104 + smile * u * u + 0.002 * u
      const pad = girl ? 0.0044 : 0.003
      const top = middle + w * (pad + open * 0.36),
        bot = middle - w * (pad + open * 0.64)
      const depth = 0.161 - 0.009 * u * u
      for (let k = 0; k < 3; k++) {
        const a = strips[k],
          z = depth + 0.0009 * k
        a.setXYZ(i, x, k === 2 ? bot + open * 0.35 * w * w : top, z)
        a.setXYZ(i + 21, x, k === 1 ? top - open * 0.26 * w : bot, z)
      }
    }
    for (const a of strips) a.needsUpdate = true
  }
  eyes.lips(0.012, 0, 0.043)
  return eyes
}

// Lift, brow angle, eye aperture, smile, jaw and mouth width
const moods = {
  neutral: [0, 0, 1, 0.009, 0.001, 0.036],
  happy: [0.004, -0.05, 0.84, 0.021, 0.028, 0.05],
  curious: [0.008, 0.09, 1.06, 0.006, 0.006, 0.032],
  surprised: [0.015, 0.07, 1.14, 0.001, 0.039, 0.021],
  shy: [-0.003, -0.21, 0.78, 0.012, 0.002, 0.031],
  sad: [0.001, -0.32, 0.91, -0.009, 0.003, 0.033],
  focus: [-0.007, 0.24, 0.88, 0.002, 0.001, 0.031],
  beam: [0.007, -0.08, 0.64, 0.026, 0.036, 0.056],
  wink: [0.005, -0.06, 0.96, 0.022, 0.016, 0.046],
}
export function expression(eyes, t, dt, name, talk, look, gaze) {
  const p = (eyes.pose ??= [...moods.neutral])
  const target = moods[name] || moods.neutral
  for (let i = 0; i < p.length; i++) p[i] = T.MathUtils.damp(p[i], target[i], 14, dt)
  const seed = Math.abs(look || 0)
  const blinkRate = 0.72 + ((seed * 0.19) % 0.31)
  const blink = T.MathUtils.smoothstep(
    Math.abs(Math.sin(blinkRate * t + seed * 2.37 + 0.42 * Math.sin(t * 0.47 + seed))),
    0.009,
    0.085,
  )
  const saccade = Math.sin(t * 2.1 + seed * 3.1) * Math.sin(t * 0.83 + seed * 1.7) * 0.24
  const eyeGaze = T.MathUtils.clamp(gaze + saccade, -1, 1)
  for (const e of eyes) {
    const { iris, brow } = e.userData,
      s = Math.sign(e.position.x)
    const winkClose = name === 'wink' && s > 0 ? 0.12 : 1
    e.scale.y = e.scale.x * (0.06 + 0.94 * blink * p[2] * winkClose)
    iris.position.x = T.MathUtils.damp(iris.position.x, 0.0052 * eyeGaze, 12, dt)
    iris.position.y = T.MathUtils.damp(iris.position.y, name === 'shy' ? -0.005 : 0, 9, dt)
    const cheek = e.userData.cheek
    cheek.position.y = -0.078 + 0.38 * p[3]
    cheek.scale.y = T.MathUtils.damp(
      cheek.scale.y,
      name === 'shy' ? 1.48 : name === 'happy' || name === 'beam' || name === 'wink' ? 0.92 : 0.22,
      10,
      dt,
    )
    brow.position.y = 0.025 + p[0] + (name === 'curious' ? s * 0.005 : name === 'wink' && s > 0 ? -0.004 : 0)
    brow.rotation.z = s * p[1]
  }
  eyes.lips(p[3], talk ? 0.004 + 0.027 * Math.abs(Math.sin(t * 11) * Math.cos(t * 4)) : p[4], p[5])
}

export function haircut(head, ward, hero, girl, look) {
  const hijab = hero && ward.hat >= 4 && ward.hat <= 6
  const scalp = group(head, 0, 0.019, -0.018)
  if (hijab) {
    // Under-hijab inner ciput stays neat with zero protruding hair locks.
    return scalp
  }
  const cap = (hero && ward.hat >= 1 && ward.hat <= 3) || [3, 6].includes(look)
  const style = hero ? ward.hair : 0
  const short = hero ? style === 1 : look % 3 === 0
  scalp.scale.set(!hero && look % 2 ? -1 : 1, cap ? 0.79 : short ? 0.91 : 1, cap ? 0.87 : 1)
  const baseColor = hero
    ? hairColors[ward.hairColor] || 0x301e21
    : girl
      ? 0x302024
      : look === 8
        ? 0x51403b
        : 0x301e21
  const cocoa = baseColor
  const shade1 = new T.Color(cocoa).multiplyScalar(1.25).getHex()
  const shade2 = new T.Color(cocoa).multiplyScalar(1.12).getHex()
  const glintColor = new T.Color(cocoa).lerp(new T.Color(0xc88a62), 0.42).getHex()
  // One continuous crown with a swept part, temples and tapered nape.
  const geo = new T.SphereGeometry(1, 48, 24),
    a = geo.attributes.position,
    colors = []
  for (let i = 0; i < a.count; i++) {
    const theta = Math.atan2(a.getX(i), a.getZ(i)),
      front = Math.cos(theta)
    const u = Math.acos(T.MathUtils.clamp(a.getY(i), -1, 1)) / pi
    const edge =
      (style === 4 || style === 5 ? 2.16 : 2.04) -
      0.69 * front -
      0.22 * front * front +
      0.08 * Math.sin(5 * theta) +
      0.09 * Math.sin(theta * 9)
    const v = u * edge,
      flow = theta + 0.42 * (1 - u)
    const fold = Math.sin(flow * 6 + 0.6 * Math.sin(flow * 3))
    const r = Math.sin(v) * (0.99 + 0.041 * fold - 0.08 * u ** 9)
    a.setXYZ(
      i,
      0.19 * r * Math.sin(theta) - 0.035 * Math.cos(v) ** 3,
      0.024 + 0.207 * Math.cos(v),
      0.204 * r * front - 0.013,
    )
    const glint = Math.exp(-((u - 0.44 - 0.04 * fold) ** 2) / 0.006)
    const shade = 0.69 + 0.24 * fold + 0.36 * (1 - u) + 0.37 * glint
    colors.push(shade * 1.14, shade, shade)
  }
  geo.computeVertexNormals()
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const mesh = new T.Mesh(geo, null)
  mesh.userData.tint = new T.Color(cocoa)
  scalp.add(mesh)
  const lock = (c, path, r, flat = 0.8) => sweep(scalp, c, path, r, flat, 17)

  if (style === 8) {
    // Middle-part curtain bangs framing both sides symmetrically
    for (const s of [-1, 1]) {
      lock(
        shade1,
        [
          [0, 0.155, 0.115],
          [s * 0.075, 0.168, 0.195],
          [s * 0.155, 0.045, 0.18],
          [s * 0.178, -0.08, 0.095],
        ],
        [0.032, 0.068, 0.052, 0],
      )
      lock(
        shade2,
        [
          [s * 0.018, 0.145, 0.125],
          [s * 0.06, 0.115, 0.205],
          [s * 0.11, 0.02, 0.195],
          [s * 0.135, -0.055, 0.13],
        ],
        [0.022, 0.042, 0.028, 0],
      )
    }
  } else {
    // Broad comma-shaped bangs. Tips turn up away from the eyebrows.
    lock(
      shade1,
      [
        [0.086, 0.119, 0.083],
        [0.045, 0.24, 0.193],
        [-0.106, 0.009, 0.233],
        [-0.184, 0.083, 0.103],
      ],
      [0.044, 0.087, 0.069, 0],
    )
    lock(
      shade2,
      [
        [0.059, 0.113, 0.107],
        [0.022, 0.175, 0.195],
        [-0.059, 0.063, 0.213],
        [-0.113, 0.006, 0.145],
      ],
      [0.035, 0.062, 0.039, 0],
    )
    lock(
      cocoa,
      [
        [0.066, 0.115, 0.086],
        [0.15, 0.211, 0.126],
        [0.168, 0.053, 0.133],
        [0.166, -0.041, 0.068],
      ],
      [0.032, 0.082, 0.051, 0],
    )
    lock(
      shade1,
      [
        [0.077, 0.159, 0.099],
        [0.03, 0.261, 0.128],
        [-0.171, 0.085, 0.189],
        [-0.208, 0.161, 0.048],
      ],
      [0.021, 0.063, 0.058, 0],
    )
  }

  if (!short && !cap && style !== 6 && style !== 7) {
    lock(
      cocoa,
      [
        [-0.029, 0.166, 0],
        [-0.1, 0.261, 0.066],
        [-0.179, 0.174, 0.057],
        [-0.215, 0.226, 0.009],
      ],
      [0.072, 0.055, 0.037, 0],
    )
    lock(
      shade2,
      [
        [0.02, 0.184, -0.022],
        [0.045, 0.265, -0.009],
        [0.127, 0.286, -0.03],
        [0.145, 0.234, -0.036],
      ],
      [0.038, 0.031, 0.016, 0],
    )
  }
  for (const s of [-1, 1]) {
    lock(
      cocoa,
      [
        [s * 0.138, 0.098, 0.047],
        [s * 0.19, 0.054, 0.061],
        [s * 0.137, 0.003, 0.07],
        [s * 0.151, -0.077, 0.046],
      ],
      [0.033, 0.043, 0.021, 0],
    )
    lock(
      cocoa,
      [
        [s * 0.123, 0.079, -0.09],
        [s * 0.196, -0.035, -0.081],
        [s * 0.115, -0.095, -0.073],
        [s * 0.166, -0.116, -0.05],
      ],
      [0.033, 0.048, 0.032, 0],
    )
  }

  // Extra hairstyles for hero
  if (hero && style === 4) {
    // Shoulder bob — smooth rounded curtain framing cheeks and nape
    for (const s of [-1, 1]) {
      lock(
        cocoa,
        [
          [s * 0.145, 0.08, 0.02],
          [s * 0.215, -0.03, 0.055],
          [s * 0.195, -0.145, 0.035],
          [s * 0.135, -0.195, 0.01],
        ],
        [0.048, 0.075, 0.062, 0.015],
        0.78,
      )
      lock(
        shade2,
        [
          [s * 0.12, 0.06, -0.1],
          [s * 0.195, -0.06, -0.13],
          [s * 0.165, -0.165, -0.115],
          [s * 0.085, -0.205, -0.105],
        ],
        [0.05, 0.078, 0.064, 0.018],
        0.8,
      )
    }
    lock(
      cocoa,
      [
        [0, 0.06, -0.14],
        [0, -0.05, -0.205],
        [0, -0.15, -0.185],
        [0, -0.205, -0.14],
      ],
      [0.06, 0.11, 0.092, 0.02],
      0.65,
    )
  } else if (hero && style === 5) {
    // Long flowing hair cascading past shoulders
    for (const s of [-1, 1]) {
      lock(
        cocoa,
        [
          [s * 0.135, 0.08, -0.04],
          [s * 0.22, -0.08, -0.06],
          [s * 0.195, -0.24, -0.1],
          [s * 0.14, -0.37, -0.06],
        ],
        [0.048, 0.082, 0.07, 0.012],
        0.78,
      )
      lock(
        shade2,
        [
          [s * 0.075, 0.07, -0.13],
          [s * 0.12, -0.1, -0.21],
          [s * 0.1, -0.26, -0.2],
          [s * 0.06, -0.39, -0.16],
        ],
        [0.055, 0.088, 0.072, 0.01],
        0.8,
      )
      // Front shoulder framing locks
      lock(
        shade1,
        [
          [s * 0.145, 0.07, 0.04],
          [s * 0.195, -0.05, 0.075],
          [s * 0.165, -0.17, 0.075],
          [s * 0.125, -0.26, 0.045],
        ],
        [0.032, 0.048, 0.036, 0.006],
        0.85,
      )
    }
    lock(
      cocoa,
      [
        [0, 0.08, -0.15],
        [0, -0.1, -0.22],
        [0, -0.27, -0.21],
        [0, -0.41, -0.17],
      ],
      [0.06, 0.1, 0.082, 0.012],
      0.7,
    )
  } else if (hero && style === 6) {
    // High bouncy ponytail with golden hair tie
    ball(scalp, 0xffb72e, 0, 0.115, -0.185, 0.078, 0.068, 0.052, 12)
    lock(
      cocoa,
      [
        [0, 0.12, -0.19],
        [0, 0.18, -0.31],
        [0, -0.02, -0.34],
        [0, -0.24, -0.24],
      ],
      [0.042, 0.098, 0.076, 0.008],
      0.88,
    )
    for (const s of [-1, 1])
      lock(
        shade1,
        [
          [s * 0.02, 0.11, -0.19],
          [s * 0.07, 0.13, -0.28],
          [s * 0.08, -0.04, -0.3],
          [s * 0.03, -0.19, -0.23],
        ],
        [0.024, 0.056, 0.045, 0],
        0.9,
      )
  } else if (hero && style === 7) {
    // Curly puffs around crown, sides, and nape
    const puffs = [
      [0, 0.21, 0.04, 0.13],
      [-0.13, 0.18, 0.06, 0.12],
      [0.13, 0.18, 0.06, 0.12],
      [-0.19, 0.07, 0.02, 0.125],
      [0.19, 0.07, 0.02, 0.125],
      [-0.18, -0.05, -0.04, 0.115],
      [0.18, -0.05, -0.04, 0.115],
      [-0.11, 0.14, -0.14, 0.13],
      [0.11, 0.14, -0.14, 0.13],
      [0, 0.17, -0.16, 0.135],
      [-0.12, -0.04, -0.15, 0.12],
      [0.12, -0.04, -0.15, 0.12],
      [0, -0.08, -0.17, 0.125],
    ]
    for (const [px, py, pz, pr] of puffs) {
      ball(scalp, (px + py) > 0 ? shade1 : cocoa, px, py, pz, pr, pr * 0.94, pr, 12)
    }
  }

  for (let i = 0; i < 3; i++)
    lock(
      glintColor,
      [
        [0.064, 0.163 + i * 0.006, 0.157],
        [0.014, 0.17 + i * 0.021, 0.211],
        [-0.059, 0.089 + i * 0.016, 0.237],
        [-0.132, 0.074 + i * 0.009, 0.174],
      ],
      [0, 0.005, 0.004, 0],
    )
  bake(scalp, false)
  return scalp
}
