import { sculptFace, haircut, finishModel, sweep } from './sculpt.js'
import * as T from 'three'
import { group, bake, pole, ball, box, shadow, hoop, pi } from './art.js'

import { complexions, appearance, hairColors, exprNames } from './wardrobe.js'
import { motionRig } from './pose.js'
// Each horizontal section is [height, half width, half depth, forward offset, lateral offset].
// Independent contours allow tapered limbs, asymmetrical locks, a chin and a back of the skull.
function form(parent, color, sections, sides = 18) {
  const positions = [],
    idx = []
  for (const [j, [y, w, d, z = 0, x = 0]] of sections.entries()) {
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * pi) / sides
      positions.push(x + w * Math.sin(angle), y, z + d * Math.cos(angle))
      if (j) {
        const a = (j - 1) * sides + i,
          b = (j - 1) * sides + ((i + 1) % sides)
        idx.push(a, b, a + sides, b, b + sides, a + sides)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, null)
  mesh.userData.tint = new T.Color(color)
  parent.add(mesh)
  return mesh
}
// Pleated skirt contour mesh with soft vertical pleats and inner underside cap.
function pleatedForm(parent, color, sections, pleats = 16, amp = 0.011, sides = 48) {
  const positions = [],
    idx = []
  for (const [j, [y, w, d, z = 0, pScale = 1]] of sections.entries()) {
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * pi) / sides
      const wave = 1 + (amp * pScale * Math.sin(angle * pleats)) / Math.max(0.05, w)
      positions.push(w * wave * Math.sin(angle), y, z + d * wave * Math.cos(angle))
      if (j) {
        const a = (j - 1) * sides + i,
          b = (j - 1) * sides + ((i + 1) % sides)
        idx.push(a, b, a + sides, b, b + sides, a + sides)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, null)
  mesh.userData.tint = new T.Color(color)
  parent.add(mesh)
  return mesh
}
const hair = 0x251c1c,
  sole = 0x35262a
const outfits = [
  [0x367da1, 0xece0c8, 0x3c4745],
  [0xc4573c, 0xf4b574, 0x673938],
  [0xe5917b, 0x8f383b, 0x4b6d81],
  [0x477468, 0x294338, 0x433a3a],
  [0xf4c365, 0xe88844, 0x303450],
  [0x424a5e, 0x962f31, 0x4a535a],
  [0x478161, 0xeee0af, 0x3f3442],
  [0xfff1d7, 0xc49461, 0x9f3e35],
  [0xb06445, 0x684033, 0x303146],
  [0x8c688c, 0x693c60, 0x2a4143],
]
const tint = (c, k) => new T.Color(c).multiplyScalar(k)

function buildHijabHead(head, hijabColor, ciputColor, pinColor) {
  const shade = tint(hijabColor, 0.82)
  // Soft inner ciput framing the hairline & temples
  form(
    head,
    ciputColor,
    [
      [0.04, 0.165, 0.168, -0.008],
      [0.095, 0.172, 0.176, -0.012],
      [0.155, 0.156, 0.162, -0.014],
      [0.195, 0.105, 0.112, -0.016],
      [0.215, 0, 0, -0.015],
    ],
    26,
  )
  // Main outer hijab hood enveloping crown, ears, and back of skull
  form(
    head,
    hijabColor,
    [
      [-0.215, 0.118, 0.125, -0.055],
      [-0.165, 0.152, 0.158, -0.048],
      [-0.09, 0.188, 0.192, -0.042],
      [-0.01, 0.206, 0.205, -0.036],
      [0.075, 0.209, 0.21, -0.026],
      [0.145, 0.194, 0.198, -0.022],
      [0.202, 0.145, 0.154, -0.02],
      [0.236, 0.068, 0.078, -0.018],
      [0.244, 0, 0, -0.016],
    ],
    30,
  )
  // Sculpted front framing folds curving cleanly around the face & meeting under chin
  for (const s of [-1, 1]) {
    sweep(
      head,
      hijabColor,
      [
        [0, 0.185, 0.138],
        [s * 0.135, 0.15, 0.142],
        [s * 0.175, -0.02, 0.128],
        [s * 0.055, -0.172, 0.112],
      ],
      [0.036, 0.044, 0.042, 0.03],
      0.74,
      16,
    )
    // Inner fold accent line
    sweep(
      head,
      shade,
      [
        [s * 0.02, 0.168, 0.152],
        [s * 0.12, 0.132, 0.152],
        [s * 0.158, -0.025, 0.136],
        [s * 0.035, -0.168, 0.122],
      ],
      [0.008, 0.012, 0.012, 0.009],
      0.8,
      14,
    )
  }
  // Under-chin wrap & cute golden pin
  sweep(
    head,
    hijabColor,
    [
      [-0.09, -0.155, 0.09],
      [-0.03, -0.188, 0.124],
      [0.03, -0.188, 0.124],
      [0.09, -0.155, 0.09],
    ],
    [0.028, 0.036, 0.036, 0.028],
    0.85,
    12,
  )
  ball(head, pinColor, 0, -0.178, 0.145, 0.024, 0.024, 0.014, 10)
}

function buildHijabDrape(body, hijabColor, pinColor) {
  const edge = tint(hijabColor, 0.84)
  // Modest draped shawl over shoulders and chest
  form(
    body,
    hijabColor,
    [
      [0.91, 0, 0, 0.015],
      [0.925, 0.195, 0.152, 0.01],
      [0.975, 0.212, 0.158, 0.006],
      [1.045, 0.222, 0.156, 0.002],
      [1.115, 0.205, 0.14, 0],
      [1.168, 0.148, 0.118, 0.004],
      [1.215, 0.105, 0.095, 0.008],
      [1.255, 0.085, 0.082, 0.01],
    ],
    28,
  )
  // Decorative hem piping along the draped shawl edge
  sweep(
    body,
    edge,
    [
      [-0.195, 0.96, 0.02],
      [-0.12, 0.925, 0.15],
      [0.12, 0.925, 0.15],
      [0.195, 0.96, 0.02],
    ],
    [0.006, 0.009, 0.009, 0.006],
    0.9,
    16,
  )
  // Cute shoulder brooch pin in signature trim color
  ball(body, pinColor, -0.088, 1.075, 0.148, 0.026, 0.026, 0.012, 12)
  ball(body, 0xfff6db, -0.088, 1.075, 0.154, 0.012, 0.012, 0.008, 8)
}

function face(head, look, skin, adult, girl, ward, shirt, trim, shorts) {
  const hero = look < 0
  const hijab = hero && ward.hat >= 4 && ward.hat <= 6
  const heroHairColor = hero ? hairColors[ward.hairColor] || 0x301e21 : hair
  const eyeLids = sculptFace(head, form, skin, hero, adult, girl)
  eyeLids.hair = haircut(head, ward, hero, girl, look)
  if (look === 3 || look === 8)
    for (const s of [-1, 1])
      ball(head, hair, 0.022 * s, -0.089, 0.155, 0.053, 0.012, 0.011).rotation.z = -0.18 * s
  if (hero && ward.glasses) {
    const rim = ward.glasses === 1 ? 0x322127 : ward.glasses === 2 ? 0xbb8845 : 0x7c2a3a
    for (const s of [-1, 1]) {
      const lens = hoop(head, rim, 0.066 * s, -0.026, 0.171, 0.055, 0.005, true)
      lens.rotation.y = s * 0.29
      if (ward.glasses === 3) {
        // Cat-eye outer corner wing accent
        pole(head, rim, [0.102 * s, -0.002, 0.162], [0.128 * s, 0.016, 0.146], 0.009)
      }
      pole(head, rim, [0.115 * s, -0.02, 0.139], [0.156 * s, -0.011, 0.014], 0.008)
    }
    pole(head, rim, [-0.016, -0.022, 0.18], [0.016, -0.022, 0.167], 0.006)
  }
  if (!hijab && (hero ? ward.hair === 2 || ward.hair === 3 : girl)) {
    for (const s of [-1, 1]) {
      const x = adult || ward.hair === 3 ? 0.071 : 0.19
      ball(head, 0xc9844e, s * x, 0.046, -0.166, 0.095)
      sweep(
        head,
        heroHairColor,
        [
          [s * x, 0.063, -0.157],
          [s * (x + 0.056), 0.047, -0.234],
          [s * (x + 0.072), -0.116, -0.22],
          [s * (x - 0.01), adult ? -0.112 : -0.172, -0.186],
        ],
        [0.047, 0.123, 0.064, 0],
        0.91,
        16,
      )
      sweep(
        head,
        tint(heroHairColor, 1.25),
        [
          [s * x, 0.062, -0.147],
          [s * (x + 0.013), 0.024, -0.193],
          [s * (x + 0.048), -0.089, -0.18],
          [s * (x - 0.042), -0.132, -0.162],
        ],
        [0.021, 0.051, 0.056, 0],
        0.9,
        12,
      )
    }
    ball(head, 0xeec057, 0.133, 0.081, 0.108, 0.066)
  }
  if (!hijab && hero && ward.hair === 3 && !(ward.hat >= 1 && ward.hat <= 3))
    ball(head, heroHairColor, 0, 0.181, -0.165, 0.234, 0.199, 0.227, 14)
  if (girl && !hijab) {
    for (const s of [-1, 1]) ball(head, 0xd39b55, 0.162 * s, -0.082, 0.012, 0.026, 0.032, 0.023, 7)
  }
  if (hijab) {
    const hijabColor = ward.hat === 4 ? shirt : ward.hat === 5 ? 0xf6ead4 : shorts
    const ciputColor = ward.hat === 5 ? 0x6f5547 : 0xfff4df
    buildHijabHead(head, hijabColor, ciputColor, trim)
  } else if (hero && ward.hat === 7) {
    // Hair ribbon headband with bow
    sweep(
      head,
      trim,
      [
        [-0.175, 0.02, 0.02],
        [-0.155, 0.215, 0.05],
        [0.155, 0.215, 0.05],
        [0.175, 0.02, 0.02],
      ],
      [0.012, 0.016, 0.016, 0.012],
      0.55,
      18,
    )
    const bow = group(head, 0.09, 0.205, 0.08)
    bow.rotation.set(-0.2, 0.28, -0.35)
    ball(bow, trim, -0.052, 0.012, 0, 0.072, 0.048, 0.026, 12)
    ball(bow, trim, 0.052, 0.012, 0, 0.072, 0.048, 0.026, 12)
    ball(bow, shirt, 0, 0.008, 0.01, 0.03, 0.032, 0.028, 10)
  } else if (hero && ward.hat === 8) {
    // Jasmine (Melati) flower crown headband
    sweep(
      head,
      0x2f6b47,
      [
        [-0.175, 0.03, 0.03],
        [-0.15, 0.215, 0.06],
        [0.15, 0.215, 0.06],
        [0.175, 0.03, 0.03],
      ],
      [0.009, 0.012, 0.012, 0.009],
      0.7,
      18,
    )
    for (let i = -2; i <= 2; i++) {
      const ang = i * 0.36
      const fx = Math.sin(ang) * 0.165
      const fy = 0.205 - Math.abs(i) * 0.024
      const fz = 0.075 + Math.cos(ang) * 0.04
      for (let p = 0; p < 5; p++) {
        const pa = (p * pi * 2) / 5
        ball(head, 0xfffcf2, fx + Math.cos(pa) * 0.018, fy + Math.sin(pa) * 0.018, fz, 0.022, 0.022, 0.012, 8)
      }
      ball(head, 0xffc83d, fx, fy, fz + 0.008, 0.016, 0.016, 0.012, 8)
    }
  } else if (look === 3 || look === 6 || (hero && ward.hat >= 1 && ward.hat <= 3)) {
    form(
      head,
      look === 3 || ward.hat === 3 ? 0x27292c : ward.hat === 2 ? 0x264367 : 0xa33b2d,
      [
        [0.059, 0.202, 0.234, -0.008],
        [0.063, 0.218, 0.249, -0.006],
        [0.085, 0.218, 0.248, -0.006],
        [0.146, 0.216, 0.248, -0.011],
        [0.198, 0.198, 0.222, -0.024],
        [0.247, 0.139, 0.166, -0.028],
        [0.277, 0, 0],
      ],
      16,
    )
    if (look === 6 || ward.hat === 1 || ward.hat === 2) {
      const color = ward.hat === 2 ? 0x27507b : 0xac4535
      ball(head, color, 0, 0.08, 0.188, 0.373, 0.032, 0.259, 20)
      ball(head, 0xffdda1, 0, 0.135, 0.24, 0.066, 0.069, 0.013, 14)
      ball(head, color, 0, 0.136, 0.246, 0.037, 0.039, 0.011, 12)
      ball(head, color, 0, 0.275, -0.015, 0.051, 0.026, 0.051)
    }
  }
  bake(head, false)
  return eyeLids
}
function satchel(torso) {
  const strap = 0x75462d
  // Continuous canvas sling over the right shoulder and around the opposite hip.
  for (const s of [-1, 1]) {
    const pts = [
      [0.108, 1.184, 0],
      [0.098, 1.146, s * 0.086],
      [0.032, 1.037, s * 0.126],
      [-0.073, 0.88, s * 0.128],
      [-0.136, 0.791, s * 0.122],
      [-0.194, 0.728, s * 0.084],
      [-0.208, 0.718, 0],
    ]
    for (let i = 1; i < pts.length; i++) {
      pole(torso, strap, pts[i - 1], pts[i], 0.042)
      pole(
        torso,
        0xb58153,
        pts[i - 1].map((a, k) => a + [0.013, 0, s * 0.016][k]),
        pts[i].map((a, k) => a + [0.013, 0, s * 0.016][k]),
        0.005,
      )
    }
  }
  const bag = group(torso, -0.171, 0.691, -0.135)
  bag.rotation.set(-0.09, 0.64, 0.082)
  form(
    bag,
    0x71412a,
    [
      [-0.117, 0, 0],
      [-0.11, 0.084, 0.038],
      [-0.077, 0.119, 0.059],
      [0.023, 0.125, 0.058],
      [0.094, 0.117, 0.048],
      [0.106, 0.097, 0.038],
      [0.112, 0, 0],
    ],
    18,
  )
  form(
    bag,
    0x985d37,
    [
      [-0.056, 0, 0, -0.061],
      [-0.047, 0.078, 0.013, -0.061],
      [-0.027, 0.113, 0.026, -0.049],
      [0.055, 0.126, 0.041, -0.025],
      [0.107, 0.106, 0.038, -0.016],
      [0.119, 0, 0],
    ],
    18,
  )
  for (const s of [-1, 1]) {
    box(bag, strap, s * 0.073, -0.026, -0.065, 0.029, 0.09, 0.009)
    ball(bag, 0xe1ae55, s * 0.073, -0.044, -0.073, 0.021, 0.022, 0.012, 8)
  }
  bake(bag, false)
  return bag
}
function miniBackpack(torso, trim) {
  const leather = 0x7d4b31
  const pack = group(torso, 0, 0.91, -0.175)
  form(
    pack,
    leather,
    [
      [-0.15, 0, 0],
      [-0.14, 0.12, 0.065],
      [-0.08, 0.145, 0.08],
      [0.05, 0.142, 0.078],
      [0.13, 0.12, 0.064],
      [0.165, 0.075, 0.042],
      [0.175, 0, 0],
    ],
    18,
  )
  // Front flap & brass clasp
  box(pack, 0x9b623f, 0, -0.035, -0.078, 0.19, 0.115, 0.032, 0.25)
  ball(pack, trim, 0, -0.015, -0.098, 0.026, 0.026, 0.014, 10)
  for (const s of [-1, 1]) {
    pole(torso, 0x653a24, [s * 0.115, 1.155, -0.07], [s * 0.118, 1.12, 0.075], 0.022)
    pole(torso, 0x653a24, [s * 0.118, 1.12, 0.075], [s * 0.135, 0.84, 0.085], 0.02)
    pole(torso, 0x653a24, [s * 0.135, 0.84, 0.085], [s * 0.12, 0.81, -0.12], 0.02)
  }
  bake(pack, false)
  return null
}
function sunHood(body, shirt, trim, skipHood) {
  const butter = 0xffedbd,
    edge = tint(trim, 0.68),
    binding = tint(shirt, 0.57)
  if (!skipHood) {
    const hood = group(body, 0, 1.116, -0.061)
    const fabric = group(hood, 0, -1.116, 0.061)
    // Gathered hood with a curved rolled edge behind the collar.
    form(
      fabric,
      trim,
      [
        [0.884, 0, 0, -0.128],
        [0.895, 0.048, 0.044, -0.139],
        [0.924, 0.094, 0.064, -0.13],
        [0.981, 0.151, 0.084, -0.124],
        [1.056, 0.171, 0.09, -0.111],
        [1.124, 0.176, 0.079, -0.107],
        [1.161, 0.155, 0.074, -0.086],
        [1.195, 0.112, 0.054, -0.074],
        [1.207, 0, 0, -0.066],
      ],
      26,
    )
    sweep(
      fabric,
      edge,
      [
        [0, 0.896, -0.181],
        [0, 0.961, -0.214],
        [0, 1.068, -0.227],
        [0, 1.167, -0.156],
      ],
      [0.002, 0.004, 0.005, 0.003],
      0.93,
      18,
    )
    for (const side of [-1, 1]) {
      sweep(
        fabric,
        edge,
        [
          [side * 0.02, 0.924, -0.193],
          [side * 0.057, 0.939, -0.196],
          [side * 0.113, 0.953, -0.171],
          [side * 0.123, 0.991, -0.166],
        ],
        [0, 0.005, 0.009, 0],
        0.86,
      )
      sweep(
        fabric,
        tint(trim, 1.25),
        [
          [side * 0.015, 0.954, -0.211],
          [side * 0.049, 0.967, -0.218],
          [side * 0.098, 0.975, -0.204],
          [side * 0.126, 0.991, -0.176],
        ],
        [0, 0.006, 0.01, 0],
        0.76,
      )
    }
    bake(hood, false)
    body.userData.hood = hood
  }
  // Contrast piping and the opening of the kangaroo pocket.
  sweep(
    body,
    binding,
    [
      [-0.103, 0.839, 0.119],
      [-0.044, 0.87, 0.147],
      [0.044, 0.87, 0.147],
      [0.103, 0.839, 0.119],
    ],
    [0.003, 0.005, 0.005, 0.003],
  )
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.019
    pole(
      body,
      butter,
      [x, 0.709, 0.164 - 1.94 * x * x],
      [x + 0.009, 0.709, 0.164 - 1.94 * (x + 0.009) ** 2],
      0.003,
    )
  }
  if (!skipHood) {
    form(
      body,
      trim,
      [
        [1.104, 0.113, 0.116],
        [1.116, 0.13, 0.13],
        [1.135, 0.131, 0.123],
        [1.153, 0.123, 0.111],
        [1.166, 0.092, 0.086],
      ],
      28,
    )
    for (const s of [-1, 1]) {
      sweep(
        body,
        trim,
        [
          [0, 1.023, -0.205],
          [s * 0.208, 1.012, -0.188],
          [s * 0.195, 1.177, -0.057],
          [s * 0.018, 1.121, 0.106],
        ],
        [0.012, 0.053, 0.055, 0.019],
        0.84,
        16,
      )
      sweep(
        body,
        edge,
        [
          [0, 1.013, -0.211],
          [s * 0.206, 1.014, -0.202],
          [s * 0.221, 1.188, -0.051],
          [s * 0.018, 1.132, 0.119],
        ],
        [0.004, 0.006, 0.004, 0.003],
        1,
        15,
      )
      const x = s * 0.037
      ball(body, 0x503a25, x, 1.113, 0.127, 0.024, 0.023, 0.013)
      sweep(
        body,
        butter,
        [
          [x, 1.112, 0.132],
          [x * 0.57, 1.064, 0.147],
          [x * 1.18, 1.012, 0.141],
          [x * 0.79, 0.986, 0.127],
        ],
        [0.008, 0.006, 0.006, 0.006],
        1,
      )
      ball(body, edge, x * 0.79, 0.987, 0.128, 0.016, 0.031, 0.016)
      sweep(
        body,
        binding,
        [
          [s * 0.142, 0.757, 0.104],
          [s * 0.123, 0.803, 0.111],
          [s * 0.11, 0.823, 0.098],
          [s * 0.081, 0.849, 0.092],
        ],
        [0.004, 0.011, 0.009, 0.003],
        1,
      )
    }
  }
  form(
    body,
    binding,
    [
      [0.644, 0.208, 0.166],
      [0.648, 0.216, 0.175],
      [0.675, 0.217, 0.175],
      [0.686, 0.21, 0.17],
    ],
    26,
  )
  form(
    body,
    trim,
    [
      [0.65, 0.218, 0.176],
      [0.656, 0.218, 0.176],
    ],
    26,
  )
  // A stitched sun patch on the heart side (visible when not covered by hijab).
  if (!skipHood) {
    const patch = group(body, -0.096, 1.024, 0.109)
    patch.rotation.y = -0.38
    ball(patch, 0x105651, 0, 0, 0, 0.113, 0.113, 0.018, 20)
    hoop(patch, butter, 0, 0, 0.008, 0.052, 0.003, true)
    ball(patch, trim, 0, 0, 0.012, 0.042, 0.042, 0.012, 16)
    for (let i = 0; i < 10; i++) {
      const pt = (r) => [r * Math.sin((i * pi) / 5), r * Math.cos((i * pi) / 5), 0.014]
      pole(patch, trim, pt(0.028), pt(0.042), 0.007, 0.63)
    }
  }
}
function shoes(ankle, shirt, trim, s, girl) {
  const cream = 0xffebc8
  if (girl) {
    // Cute Mary-Jane strap canvas shoes with white ankle socks in matching signature palette
    form(
      ankle,
      cream,
      [
        [-0.079, 0, 0, 0.052],
        [-0.077, 0.065, 0.125, 0.052],
        [-0.065, 0.071, 0.132, 0.052],
        [-0.046, 0.072, 0.132, 0.052],
      ],
      20,
    )
    form(
      ankle,
      shirt,
      [
        [-0.05, 0.072, 0.133, 0.052],
        [-0.02, 0.071, 0.131, 0.052],
        [0.004, 0.065, 0.121, 0.046],
        [0.024, 0.056, 0.08, 0.018],
      ],
      20,
    )
    // White ankle sock with cute scalloped cuff
    form(
      ankle,
      0xfff9ee,
      [
        [0.012, 0.047, 0.052],
        [0.088, 0.049, 0.052],
        [0.112, 0.054, 0.056],
        [0.122, 0.045, 0.047],
      ],
      16,
    )
    // Signature yellow Mary-Jane instep strap + button
    pole(ankle, trim, [-0.06, 0.012, 0.05], [0.06, 0.012, 0.05], 0.012)
    ball(ankle, trim, s * 0.062, 0.012, 0.048, 0.018, 0.018, 0.018, 8)
    ball(ankle, cream, 0, -0.025, 0.126, 0.128, 0.068, 0.114, 16)
    return
  }
  form(
    ankle,
    cream,
    [
      [-0.079, 0, 0, 0.054],
      [-0.077, 0.069, 0.131, 0.054],
      [-0.067, 0.076, 0.138, 0.054],
      [-0.04, 0.078, 0.14, 0.054],
      [-0.029, 0.071, 0.138, 0.054],
    ],
    20,
  )
  form(
    ankle,
    0x394752,
    [
      [-0.071, 0.076, 0.136, 0.054],
      [-0.064, 0.078, 0.139, 0.054],
    ],
    20,
  )
  form(
    ankle,
    shirt,
    [
      [-0.043, 0.077, 0.139, 0.054],
      [-0.013, 0.078, 0.138, 0.054],
      [0.013, 0.074, 0.133, 0.05],
      [0.04, 0.068, 0.086, 0.019],
      [0.071, 0.061, 0.066, 0.002],
      [0.073, 0.041, 0.046, 0.002],
    ],
    20,
  )
  form(
    ankle,
    cream,
    [
      [0.054, 0.045, 0.048],
      [0.102, 0.05, 0.051],
      [0.106, 0.04, 0.044],
    ],
    16,
  )
  form(
    ankle,
    trim,
    [
      [0.051, 0.064, 0.073, 0.006],
      [0.07, 0.065, 0.068, 0.004],
      [0.074, 0.061, 0.064, 0.004],
    ],
    16,
  )
  ball(ankle, cream, 0, -0.019, 0.135, 0.142, 0.077, 0.126, 16)
  for (let i = 0; i < 3; i++)
    pole(
      ankle,
      cream,
      [-0.035, 0.054 - i * 0.011, 0.079 + i * 0.019],
      [0.035, 0.054 - i * 0.011, 0.079 + i * 0.019],
      0.009,
    )
  ball(ankle, trim, s * 0.071, 0.002, 0.011, 0.017, 0.047, 0.056)
}
export function actor(scene, look = -1, config) {
  const ward = appearance(config)
  const player = look === -1,
    adult = [1, 3, 4, 5, 8, 9].includes(look),
    girl = player ? ward.gender === 1 : [1, 2, 4, 7, 9].includes(look)
  const hijab = player && ward.hat >= 4 && ward.hat <= 6
  const bottomMode = player ? (ward.bottom === 0 ? (girl ? 3 : 1) : ward.bottom) : 1
  const wearsSkirt = player && (bottomMode === 3 || bottomMode === 4)
  const longPants = player && bottomMode === 2
  const skin = player ? complexions[ward.skin] : [0xc47d52, 0xdc9765, 0xe1a678, 0xab6542][(look + 2) % 4]
  const [shirt, trim, shorts] = outfits[look] || ward.tint
  const heroStyle = player && ward.suit === 0
  const root = group(scene),
    pelvis = group(root, 0, 0.7, 0),
    torso = group(pelvis),
    body = group(torso, 0, -0.7, 0)
  root.scale.setScalar(player ? 1 : adult ? 1.16 : 0.94)
  const shade = shadow(root, 0, 0, 0.89, 0.67, 0.024)
  shadow(root, 0, 0.025, 0.55, 0.45, 0.023)
  const head = group(body, 0, adult ? 1.36 : 1.395, 0.035)
  head.scale.setScalar(adult ? 1.005 : 1.26)
  if (player && girl) {
    head.scale.x = 1.19
    if (!hijab && ward.hat !== 7 && ward.hat !== 8)
      for (const s of [-1, 1]) ball(head, 0xe9a840, s * 0.143, 0.078, 0.099, 0.047, 0.061, 0.039)
  }
  if (!player) {
    head.scale.x *= 0.945 + 0.044 * (look % 4)
    root.scale.y *= 0.967 + 0.023 * (look % 4)
    body.scale.x = look === 8 ? 1.15 : look === 4 ? 0.93 : 1
    if (look === 1 || look === 8) {
      // Crossed apron ties and a turned-up pocket for the stall keepers.
      for (const s of [-1, 1]) pole(body, trim, [s * 0.114, 1.137, 0.068], [s * 0.086, 1.014, 0.12], 0.029)
      form(body, trim, [
        [0.668, 0.222, 0.175],
        [0.704, 0.214, 0.165],
        [0.777, 0.193, 0.144],
        [1.026, 0.19, 0.127, 0.004],
      ])
      box(body, shirt, 0, 0.82, 0.143, 0.162, 0.095, 0.021, 0.22)
      pole(body, 0xffe4aa, [-0.082, 0.863, 0.157], [0.082, 0.863, 0.157], 0.009)
    }
    if (look === 4 || look === 5) {
      for (const s of [-1, 1])
        hoop(head, 0x613423, s * 0.067, -0.025, 0.174, 0.049, 0.005, true).rotation.y = s * 0.24
      pole(head, 0x613423, [-0.02, -0.022, 0.187], [0.02, -0.022, 0.187], 0.007)
    }
    if (look === 0 || look === 2 || look === 7) {
      for (let i = 0; i < 2; i++)
        form(body, trim, [
          [0.804 + i * 0.038, 0.193, 0.14],
          [0.819 + i * 0.038, 0.193, 0.14],
        ])
    }
  }
  const eyes = face(head, look, skin, adult, girl, ward, shirt, trim, shorts)
  form(body, skin, [
    [1.106, 0.079, 0.074],
    [1.196, 0.066, 0.062, 0.005],
    [1.279, 0.074, 0.066, 0.011],
  ])
  // Differentiated feminine vs masculine torso silhouette
  const torsoSections =
    player && girl
      ? [
          [0.651, 0, 0],
          [0.652, 0.214, 0.172],
          [0.668, 0.208, 0.168],
          [0.714, 0.192, 0.152],
          [0.745, 0.178, 0.138],
          [0.785, 0.162, 0.122],
          [0.835, 0.156, 0.118, 0.002],
          [0.895, 0.162, 0.116, 0.004],
          [0.985, 0.172, 0.118, 0.007],
          [1.085, 0.168, 0.105],
          [1.135, 0.156, 0.086],
          [1.16, 0.098, 0.076],
          [1.169, 0.064, 0.06],
        ]
      : [
          [0.651, 0, 0],
          [0.652, 0.217, 0.173],
          [0.668, 0.214, 0.171],
          [0.714, 0.204, 0.16],
          [0.741, 0.202, 0.15],
          [0.763, 0.184, 0.128],
          [0.79, 0.19, 0.139, 0.003],
          [0.811, 0.186, 0.132, 0.001],
          [0.825, 0.19, 0.136, 0.003],
          [0.86, 0.184, 0.124, 0.001],
          [0.889, 0.18, 0.118],
          [0.999, 0.185, 0.119, 0.006],
          [1.096, 0.184, 0.107],
          [1.139, 0.177, 0.088],
          [1.16, 0.103, 0.078],
          [1.169, 0.066, 0.062],
        ]
  form(body, shirt, torsoSections, 18)
  form(
    body,
    trim,
    [
      [1.149, 0.101, 0.088],
      [1.173, 0.084, 0.079],
      [1.176, 0.069, 0.062],
    ],
    18,
  )
  if (hijab) {
    const hijabColor = ward.hat === 4 ? shirt : ward.hat === 5 ? 0xf6ead4 : shorts
    buildHijabDrape(body, hijabColor, trim)
  }
  const bag = player && ward.bag === 0 ? satchel(body) : player && ward.bag === 2 ? miniBackpack(body, trim) : null
  if (player) {
    if (heroStyle) sunHood(body, shirt, trim, hijab)
    if (!hijab && (ward.suit === 1 || ward.suit === 3))
      for (const s of [-1, 1]) {
        pole(body, trim, [s * 0.094, 1.155, 0.069], [s * 0.031, 1.045, 0.117], 0.054, 0.25)
      }
    if (!hijab && ward.suit === 2)
      form(body, trim, [
        [0.921, 0.185, 0.124, 0.006],
        [0.968, 0.191, 0.127, 0.006],
      ])
    if (!hijab) for (const s of [-1, 1]) pole(body, trim, [0.087 * s, 1.153, -0.043], [0.161 * s, 1.024, -0.053], 0.011)
    if (!heroStyle)
      form(
        body,
        0xc1a477,
        [
          [0.657, 0.218, 0.174],
          [0.662, 0.218, 0.174],
        ],
        20,
      )
  } else if (adult) {
    for (let i = 0; i < 4; i++) ball(body, trim, 0, 1.11 - i * 0.073, 0.112, 0.018)
    for (const s of [-1, 1]) pole(body, trim, [s * 0.084, 1.15, 0.07], [s * 0.031, 1.054, 0.113], 0.046, 0.33)
  } else
    form(body, trim, [
      [0.92, 0.185, 0.125, 0.006],
      [0.982, 0.191, 0.126, 0.006],
    ])

  // Procedural Skirt (Rok lipit / Rok panjang) attached to pelvis so it moves cleanly with hips
  let skirt = null
  if (wearsSkirt) {
    skirt = group(pelvis, 0, 0.01, 0)
    if (bottomMode === 3) {
      // Rok lipit (Pleated skirt) — crisp pleats with signature trim hem stripe
      pleatedForm(
        skirt,
        shorts,
        [
          [-0.275, 0.252, 0.215, -0.004, 1.25],
          [-0.23, 0.244, 0.208, -0.003, 1.1],
          [-0.14, 0.226, 0.192, -0.002, 0.85],
          [-0.04, 0.206, 0.172, 0, 0.45],
          [0.03, 0.194, 0.162, 0, 0.15],
        ],
        16,
        0.013,
        48,
      )
      pleatedForm(
        skirt,
        trim,
        [
          [-0.264, 0.255, 0.218, -0.004, 1.25],
          [-0.246, 0.252, 0.215, -0.004, 1.2],
        ],
        16,
        0.013,
        48,
      )
      // Waistband
      form(
        skirt,
        tint(shorts, 0.85),
        [
          [-0.005, 0.202, 0.168],
          [0.032, 0.198, 0.165],
        ],
        24,
      )
    } else {
      // Rok panjang (Long graceful A-line skirt)
      pleatedForm(
        skirt,
        shorts,
        [
          [-0.535, 0.268, 0.232, -0.006, 1.15],
          [-0.44, 0.256, 0.222, -0.005, 1.05],
          [-0.31, 0.238, 0.204, -0.004, 0.9],
          [-0.17, 0.218, 0.184, -0.002, 0.65],
          [-0.05, 0.204, 0.17, 0, 0.35],
          [0.03, 0.194, 0.162, 0, 0.15],
        ],
        12,
        0.01,
        48,
      )
      pleatedForm(
        skirt,
        trim,
        [
          [-0.525, 0.271, 0.235, -0.006, 1.15],
          [-0.503, 0.268, 0.232, -0.006, 1.1],
        ],
        12,
        0.01,
        48,
      )
      form(
        skirt,
        tint(shorts, 0.85),
        [
          [-0.005, 0.202, 0.168],
          [0.032, 0.198, 0.165],
        ],
        24,
      )
    }
    bake(skirt, false)
  }

  const joints = []
  const shoulderX = player && girl ? 0.164 : 0.18
  const armSlim = player && girl ? 0.92 : 1
  for (const s of [-1, 1]) {
    const arm = group(body, s * shoulderX, 1.09, 0)
    form(arm, heroStyle ? shirt : trim, [
      [-0.172, 0.079 * armSlim, 0.085 * armSlim],
      [-0.159, 0.084 * armSlim, 0.091 * armSlim],
      [-0.135, 0.086 * armSlim, 0.096 * armSlim],
      [-0.066, 0.081 * armSlim, 0.092 * armSlim],
      [0.008, 0.073 * armSlim, 0.085 * armSlim],
      [0.039, 0.063 * armSlim, 0.074 * armSlim, 0, -s * 0.009],
      [0.062, 0.044 * armSlim, 0.06 * armSlim, 0, -s * 0.018],
      [0.071, 0, 0, 0, -s * 0.028],
    ])
    form(arm, heroStyle ? trim : shirt, [
      [-0.189, 0.038 * armSlim, 0.04 * armSlim],
      [-0.188, 0.061 * armSlim, 0.064 * armSlim],
      [-0.184, 0.082 * armSlim, 0.089 * armSlim],
      [-0.158, 0.087 * armSlim, 0.096 * armSlim],
      [-0.153, 0.081 * armSlim, 0.087 * armSlim],
    ])
    if (heroStyle) {
      form(arm, 0xffebb1, [
        [-0.144, 0.087 * armSlim, 0.097 * armSlim],
        [-0.138, 0.088 * armSlim, 0.098 * armSlim],
      ])
      sweep(
        arm,
        tint(shirt, 0.67),
        [
          [s * 0.055, -0.035, 0.06],
          [s * 0.042, -0.077, 0.084],
          [s * 0.015, -0.095, 0.093],
          [-s * 0.023, -0.127, 0.083],
        ],
        [0, 0.006, 0.009, 0],
      )
    }
    // Modest long sleeves when wearing hijab
    const sleeveMat = hijab ? shirt : skin
    form(arm, sleeveMat, [
      [-0.282, 0, 0],
      [-0.273, 0.033 * armSlim, 0.033 * armSlim],
      [-0.249, 0.046 * armSlim, 0.045 * armSlim],
      [-0.193, 0.047 * armSlim, 0.053 * armSlim],
      [-0.136, 0.053 * armSlim, 0.055 * armSlim],
    ])
    const elbow = group(arm, 0, -0.24, 0)
    form(elbow, sleeveMat, [
      [-0.216, 0, 0],
      [-0.195, 0.029 * armSlim, 0.033 * armSlim],
      [-0.128, 0.034 * armSlim, 0.038 * armSlim],
      [-0.053, 0.046 * armSlim, 0.047 * armSlim],
      [0.007, 0.046 * armSlim, 0.042 * armSlim],
      [0.032, 0, 0],
    ])
    if (hijab) {
      form(elbow, trim, [
        [-0.192, 0.033 * armSlim, 0.036 * armSlim],
        [-0.175, 0.036 * armSlim, 0.039 * armSlim],
      ])
    } else if (heroStyle && s === -1 && !girl) {
      form(elbow, 0x393545, [
        [-0.18, 0.035, 0.037],
        [-0.154, 0.038, 0.041],
      ])
      ball(elbow, 0xc88d36, -0.034, -0.165, 0, 0.019, 0.052, 0.054)
      ball(elbow, 0xfcecc6, -0.042, -0.165, 0, 0.009, 0.038, 0.04)
    } else if (heroStyle && s === -1 && girl) {
      // Cute beaded bracelet for girl hero
      form(elbow, trim, [
        [-0.178, 0.034 * armSlim, 0.037 * armSlim],
        [-0.164, 0.035 * armSlim, 0.038 * armSlim],
      ])
    }
    const hand = group(elbow, 0, -0.195, 0)
    form(hand, skin, [
      [-0.081, 0.022, 0.033],
      [-0.067, 0.032, 0.048],
      [-0.029, 0.032, 0.044],
      [0.014, 0.027, 0.035],
    ])
    const fingers = group(hand, 0, -0.066, 0)
    for (let i = 0; i < 4; i++) {
      const z = (i - 1.5) * 0.023,
        l = [0.047, 0.061, 0.067, 0.062][i]
      const digit = group(fingers, 0, 0, z)
      digit.rotation.x = (1.5 - i) * 0.066
      sweep(
        digit,
        skin,
        [
          [0, 0.011, 0],
          [0, -l * 0.48, 0],
          [-s * 0.004, -l * 0.8, 0],
          [-s * 0.014, -l, 0],
        ],
        [0.014, 0.014, 0.012, 0.009],
        0.93,
        7,
      )
      ball(digit, skin, -s * 0.014, -l, 0, 0.018, 0.019, 0.017)
      if (player) ball(digit, 0xefaf91, s * 0.001, -l + 0.009, 0, 0.005, 0.015, 0.013)
    }
    sweep(
      hand,
      skin,
      [
        [-s * 0.013, -0.024, 0.025],
        [-s * 0.032, -0.038, 0.052],
        [-s * 0.045, -0.061, 0.048],
        [-s * 0.051, -0.071, 0.031],
      ],
      [0.019, 0.021, 0.016, 0.011],
      1,
    )
    ball(hand, skin, -s * 0.051, -0.071, 0.031, 0.023)
    bake(fingers, false)
    bake(hand, false)
    bake(elbow, false)
    bake(arm, false)
    const thigh = group(pelvis, s * 0.096, 0, 0)
    const length = adult || longPants ? 0.345 : wearsSkirt ? 0.145 : 0.238
    form(thigh, shorts, [
      [-length, wearsSkirt ? 0.07 : 0.081, wearsSkirt ? 0.082 : 0.098],
      [-length + 0.034, wearsSkirt ? 0.074 : 0.086, wearsSkirt ? 0.086 : 0.103],
      [-length + 0.048, wearsSkirt ? 0.074 : 0.084, wearsSkirt ? 0.085 : 0.098],
      [-0.124, wearsSkirt ? 0.08 : 0.096, wearsSkirt ? 0.096 : 0.118],
      [-0.081, wearsSkirt ? 0.082 : 0.096, wearsSkirt ? 0.096 : 0.116],
      [-0.052, wearsSkirt ? 0.08 : 0.093, wearsSkirt ? 0.092 : 0.108],
      [0.022, 0.074, 0.078],
      [0.04, 0, 0],
    ])
    if (!wearsSkirt) {
      form(thigh, player ? tint(shorts, 1.58) : trim, [
        [-length - 0.004, 0.075, 0.089],
        [-length, 0.086, 0.105],
        [-length + 0.017, 0.089, 0.109],
        [-length + 0.033, 0.089, 0.107],
        [-length + 0.038, 0.082, 0.098],
      ])
    }
    if (player && !wearsSkirt) {
      sweep(
        thigh,
        tint(shorts, 1.64),
        [
          [-0.061, -0.114, -0.092],
          [-0.057, -0.197, -0.113],
          [0.057, -0.197, -0.113],
          [0.061, -0.114, -0.092],
        ],
        [0.004, 0.004, 0.004, 0.004],
        1,
      )
      sweep(
        thigh,
        tint(shorts, 1.58),
        [
          [-0.061, -0.114, -0.092],
          [-0.027, -0.11, -0.132],
          [0.027, -0.11, -0.132],
          [0.061, -0.114, -0.092],
        ],
        [0.006, 0.006, 0.006, 0.006],
        0.85,
      )
      sweep(
        thigh,
        tint(shorts, 1.62),
        [
          [s * 0.09, -0.069, 0.002],
          [s * 0.103, -0.128, 0],
          [s * 0.094, -0.165, -0.01],
          [s * 0.084, -0.222, 0],
        ],
        [0.005, 0.004, 0.004, 0.005],
        1,
      )
    }
    form(thigh, skin, [
      [-0.366, 0, 0],
      [-0.352, 0.039, 0.039],
      [-0.332, 0.053, 0.055],
      [-0.317, 0.053, 0.059],
      [-0.214, 0.067, 0.073],
    ])
    const knee = group(thigh, 0, -0.323, 0)
    const lowerCovered = adult || longPants || (hijab && bottomMode === 4)
    form(knee, lowerCovered ? shorts : skin, [
      [-0.307, 0.037, 0.04],
      [-0.23, 0.039, 0.04, -0.005],
      [-0.113, 0.056, 0.053, -0.015],
      [-0.049, 0.052, 0.049],
      [0.017, 0.053, 0.056],
      [0.038, 0, 0],
    ])
    if (adult || longPants)
      form(knee, shorts, [
        [-0.299, 0.074, 0.078],
        [-0.17, 0.072, 0.081, -0.012],
        [0.044, 0.087, 0.112],
      ])
    const ankle = group(knee, 0, -0.302, 0)
    if (heroStyle || (player && girl)) shoes(ankle, shirt, trim, s, girl)
    else {
      ball(ankle, skin, 0, -0.026, 0.036, 0.111, 0.089, 0.221)
      ball(ankle, skin, 0, -0.039, 0.106, 0.124, 0.052, 0.124)
      form(ankle, sole, [
        [-0.077, 0, 0, 0.047],
        [-0.076, 0.059, 0.116, 0.047],
        [-0.063, 0.071, 0.126, 0.047],
        [-0.048, 0.069, 0.126, 0.047],
        [-0.046, 0, 0, 0.047],
      ])
      for (let i = -2; i < 3; i++)
        ball(ankle, skin, i * 0.021, -0.034, 0.152 - 0.003 * i * i, 0.024, 0.03, 0.036, 6)
      for (const side of [-1, 1])
        pole(ankle, player ? 0x503836 : trim, [0.053 * side, -0.047, 0.047], [0, -0.004, 0.119], 0.019)
    }
    bake(ankle, false)
    bake(knee, false)
    bake(thigh, false)
    joints.push({ s, arm, elbow, hand, fingers, thigh, knee, ankle })
  }
  bake(body, false)
  finishModel(root)
  return motionRig({
    root,
    pelvis,
    torso,
    head,
    eyes,
    joints,
    shade,
    bag,
    look,
    hood: body.userData.hood,
    defaultMood: player ? exprNames[ward.expr] || 'happy' : 'neutral',
    skirt,
  })
}
