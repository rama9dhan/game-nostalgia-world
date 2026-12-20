import * as T from 'three'
import { group, ball, hoop, bake, pi } from './art.js'

// A ribbon with a rounded cross section along a cubic path. Width varies along
// the curve so a lock of hair can fold back on itself and end in a fine point.
export function sweep(parent, color, path, radii, flat = 0.72, steps = 10) {
  const curve = new T.CubicBezierCurve3(...path.map((p) => new T.Vector3(...p)))
  const frame = curve.computeFrenetFrames(steps, false)
  const pos = [],
    index = [],
    n = 8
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
  const sections = [
    [-0.168, 0.006, 0.006, 0.072],
    [-0.166, 0.035, 0.045, 0.068],
    [-0.158, 0.055, 0.069, 0.061],
    [-0.143, 0.085, 0.094, 0.048],
    [-0.113, 0.121, 0.124, 0.032],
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
    const blush = influence(0.096, -0.073, 0.045, 0.034)
    const socket = influence(0.068, -0.025, 0.051, 0.034)
    p.setZ(
      i,
      z +
        0.009 * blush -
        0.008 * socket +
        0.009 * influence(0.05, 0.024, 0.082, 0.022) +
        0.011 * influence(0, -0.044, 0.017, 0.046),
    )
    const fade = 1 - 0.15 * socket - 0.18 * T.MathUtils.smoothstep(y, 0.032, 0.098)
    paint.push(fade + 0.11 * blush, fade - 0.34 * blush, fade - 0.16 * blush)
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
    e.scale.setScalar(adult ? 0.87 : 1)
    ball(e, 0xfff1db, 0, 0, 0.001, 0.078, 0.062, 0.02, 18)
    ball(e, 0x371c18, -s * 0.003, 0.002, 0.011, 0.054, 0.061, 0.013, 18)
    ball(e, 0x9e5728, -s * 0.003, -0.006, 0.015, 0.046, 0.044, 0.011, 16)
    ball(e, 0x201218, -s * 0.003, 0.005, 0.019, 0.04, 0.047, 0.011, 16)
    ball(e, 0xfffefa, -0.009, 0.013, 0.024, 0.013, 0.013, 0.005, 10)
    ball(e, 0xffe8c6, 0.012, -0.009, 0.025, 0.007, 0.007, 0.004, 8)
    sweep(
      e,
      ink,
      [
        [-0.04 * s, 0.003, 0.003],
        [-0.029 * s, 0.044, 0.019],
        [0.023 * s, 0.043, 0.018],
        [s * (girl ? 0.05 : 0.042), 0.008, 0.002],
      ],
      [0, 0.005, 0.008, 0],
      1,
    )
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
    const brow = group(head, 0.062 * s, 0.025, 0.148)
    brow.rotation.y = s * 0.44
    sweep(
      brow,
      0x37211b,
      [
        [-0.032 * s, 0.002, 0.001],
        [-0.02 * s, 0.011, 0.013],
        [0.017 * s, 0.019, 0.011],
        [0.038 * s, 0.001, 0.002],
      ],
      [0.003, 0.011, 0.009, 0],
      1,
    )
    if (hero)
      for (const [u, v] of [
        [0.082, -0.071],
        [0.093, -0.078],
        [0.104, -0.068],
      ]) {
        const depth = 0.016 + Math.sqrt(1 - (u / 0.151) ** 2) * 0.145 + 0.008
        ball(head, 0xc3744f, s * u, v, depth, 0.006, 0.006, 0.005, 6)
      }
  }
  ball(head, skin, 0, -0.067, 0.161, 0.038, 0.031, 0.031, 16)
  ball(head, 0xf2b087, 0, -0.064, 0.175, 0.015, 0.012, 0.005)
  sweep(
    head,
    0x79382b,
    [
      [-0.042, -0.093, 0.154],
      [-0.016, -0.112, 0.163],
      [0.017, -0.109, 0.163],
      [0.045, -0.089, 0.151],
    ],
    [0.001, 0.005, 0.004, 0.001],
    1,
    13,
  )
  sweep(
    head,
    0xca7252,
    [
      [-0.026, -0.103, 0.155],
      [-0.011, -0.115, 0.161],
      [0.016, -0.112, 0.159],
      [0.029, -0.101, 0.155],
    ],
    [0, 0.004, 0.005, 0],
    1,
    10,
  )
  return eyes
}

export function haircut(head, ward, hero, girl) {
  const base = 0x241a1b
  const c = [0x332122, 0x2b1f1e, 0x3b2720, 0x21181a, 0x2d1e1b]
  const short = hero && ward.hair === 1
  const high = ward.hat ? 0.79 : 1
  const scalp = group(head, 0, 0.035, -0.029)
  scalp.scale.y = high
  ball(scalp, base, 0, 0.043, -0.003, 0.365, 0.326, 0.382, 22)
  ball(scalp, base, 0, -0.033, -0.076, 0.322, 0.255, 0.27, 18)
  // Arcing, overlapping clumps wrap the crown. Stagger both depth and direction.
  const count = hero ? 24 : 16
  for (let i = 0; i < count; i++) {
    const a = 1.02 + (4.24 * i) / (count - 1)
    const l = group(scalp)
    l.rotation.y = a
    const bend = 0.039 * Math.sin(3 * a + 1.21)
    const y = -0.064 + 0.074 * Math.cos(a) + 0.031 * Math.cos(i * 3.9)
    const tip = short ? y * 0.66 : y - (girl ? 0.036 : 0) - 0.018 * Math.cos(i * 5)
    sweep(
      l,
      c[i % 5],
      [
        [0.051, 0.181, 0],
        [0.075, 0.127, 0.183],
        [-0.066, 0.026, 0.23],
        [bend, tip, 0.166],
      ],
      [0.008, 0.082, 0.064, 0],
      0.85,
      hero ? 11 : 7,
    )
    if (hero && !short) {
      sweep(
        l,
        c[(i + 2) % 5],
        [
          [0.02, 0.184, 0.016],
          [-0.084, 0.142, 0.155],
          [0.034, 0.039, 0.217],
          [0.056 + bend, 0.02 + 0.032 * Math.cos(i * 5), 0.19],
        ],
        [0.006, 0.059, 0.034, 0],
        0.8,
        10,
      )
    }
  }
  for (let i = 0; i < 6; i++) {
    const f = i / 5
    const top = short ? 0.132 : 0.192
    sweep(
      scalp,
      c[(i + 1) % 5],
      [
        [0.115 - f * 0.061, 0.11, 0.045],
        [0.037, top + 0.092 * f, 0.166],
        [-0.107 - f * 0.063, 0.087 + 0.054 * f, 0.214 - f * 0.037],
        [-0.077 - 0.117 * f, short ? 0.048 : 0.002 + f * 0.068, 0.159 - f * 0.054],
      ],
      [0.019, 0.082, 0.059, 0],
      0.8,
      13,
    )
  }
  for (let i = 0; i < 4; i++) {
    const f = i / 3
    sweep(
      scalp,
      c[i],
      [
        [0.045, 0.105, 0.044],
        [0.117, 0.242 - 0.061 * f, 0.126],
        [0.119 + f * 0.048, 0.105, 0.19 - 0.042 * f],
        [0.087 + f * 0.091, -0.008 - f * 0.034, 0.151 - f * 0.058],
      ],
      [0.013, 0.057, 0.049, 0],
      0.8,
      11,
    )
  }
  if (!short && !ward.hat) {
    sweep(
      scalp,
      c[2],
      [
        [-0.017, 0.156, 0.03],
        [0.013, 0.285, 0.018],
        [0.069, 0.284, -0.019],
        [0.093, 0.241, -0.036],
      ],
      [0.011, 0.033, 0.019, 0],
      0.73,
    )
    sweep(
      scalp,
      c[1],
      [
        [0.011, 0.172, 0.017],
        [-0.048, 0.271, 0.003],
        [-0.1, 0.256, -0.046],
        [-0.127, 0.228, -0.051],
      ],
      [0.014, 0.031, 0.018, 0],
      0.8,
    )
  }
}
