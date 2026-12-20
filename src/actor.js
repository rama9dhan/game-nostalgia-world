import { sculptFace, haircut, finishModel, sweep } from './sculpt.js'
import * as T from 'three'
import { group, bake, pole, ball, box, shadow, hoop, pi } from './art.js'

import { complexions, appearance } from './wardrobe.js'
import { motionRig } from './pose.js'
// Each horizontal section is [height, half width, half depth, forward offset, lateral offset].
// Independent contours allow tapered limbs, asymmetrical locks, a chin and a back of the skull.
function form(parent, color, sections, sides = 12) {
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
function face(head, look, skin, adult, girl, ward) {
  const hero = look < 0
  const eyeLids = sculptFace(head, form, skin, hero, adult, girl)
  haircut(head, ward, hero, girl)
  if (look === 3 || look === 8)
    for (const s of [-1, 1])
      ball(head, hair, 0.022 * s, -0.089, 0.155, 0.053, 0.012, 0.011).rotation.z = -0.18 * s
  if (hero && ward.glasses) {
    const rim = ward.glasses === 1 ? 0x322127 : 0xbb8845
    for (const s of [-1, 1]) {
      const lens = hoop(head, rim, 0.066 * s, -0.026, 0.171, 0.055, 0.005, true)
      lens.rotation.y = s * 0.29
      pole(head, rim, [0.115 * s, -0.02, 0.139], [0.156 * s, -0.011, 0.014], 0.008)
    }
    pole(head, rim, [-0.016, -0.022, 0.18], [0.016, -0.022, 0.167], 0.006)
  }
  if (hero ? ward.hair >= 2 : girl) {
    for (const s of [-1, 1]) {
      const x = adult || ward.hair === 3 ? 0.071 : 0.19
      ball(head, 0xc9844e, s * x, 0.046, -0.166, 0.095)
      ball(head, hair, s * x, 0.005, -0.206, 0.166, adult ? 0.181 : 0.289, 0.157)
    }
    ball(head, 0xeec057, 0.133, 0.081, 0.108, 0.066)
  }
  if (hero && ward.hair === 3) ball(head, hair, 0, 0.181, -0.165, 0.234, 0.199, 0.227, 14)
  if (girl) {
    for (const s of [-1, 1]) ball(head, 0xd39b55, 0.162 * s, -0.082, 0.012, 0.026, 0.032, 0.023, 7)
  }
  if (look === 3 || look === 6 || (hero && ward.hat)) {
    form(
      head,
      look === 3 || ward.hat === 3 ? 0x27292c : ward.hat === 2 ? 0x264367 : 0xa33b2d,
      [
        [0.065, 0.212, 0.24, -0.015],
        [0.198, 0.198, 0.222, -0.024],
        [0.247, 0.139, 0.166, -0.028],
        [0.277, 0, 0],
      ],
      16,
    )
    if (look === 6 || ward.hat === 1 || ward.hat === 2)
      ball(head, ward.hat === 2 ? 0x27507b : 0xac4535, 0, 0.083, 0.164, 0.345, 0.023, 0.236)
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
const tint = (c, k) => new T.Color(c).multiplyScalar(k)
function sunHood(body, shirt, trim) {
  const butter = 0xffedbd,
    edge = tint(trim, 0.68),
    binding = tint(shirt, 0.57)
  // Gathered hood with a curved rolled edge behind the collar.
  form(
    body,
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
    body,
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
  // A stitched sun patch on the heart side.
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
function shoes(ankle, shirt, trim, s) {
  const cream = 0xffebc8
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
  head.scale.setScalar(adult ? 0.938 : 1.173)
  if (player && girl) {
    head.scale.x = 1.128
    for (const s of [-1, 1]) ball(head, 0xe9a840, s * 0.143, 0.078, 0.099, 0.047, 0.061, 0.039)
  }
  const eyes = face(head, look, skin, adult, girl, ward)
  form(body, skin, [
    [1.106, 0.079, 0.074],
    [1.196, 0.066, 0.062, 0.005],
    [1.279, 0.074, 0.066, 0.011],
  ])
  form(
    body,
    shirt,
    [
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
    ],
    18,
  )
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
  const bag = player && ward.bag === 0 ? satchel(body) : null
  if (player) {
    if (heroStyle) sunHood(body, shirt, trim)
    if (ward.suit === 1 || ward.suit === 3)
      for (const s of [-1, 1]) {
        pole(body, trim, [s * 0.094, 1.155, 0.069], [s * 0.031, 1.045, 0.117], 0.054, 0.25)
      }
    if (ward.suit === 2)
      form(body, trim, [
        [0.921, 0.165, 0.111, 0.006],
        [0.968, 0.174, 0.122, 0.006],
      ])
    for (const s of [-1, 1]) pole(body, trim, [0.087 * s, 1.153, -0.043], [0.161 * s, 1.024, -0.053], 0.011)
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
      [0.92, 0.165, 0.11, 0.006],
      [0.982, 0.176, 0.121, 0.006],
    ])
  const joints = []
  for (const s of [-1, 1]) {
    const arm = group(body, s * 0.18, 1.09, 0)
    form(arm, heroStyle ? shirt : trim, [
      [-0.172, 0.079, 0.085],
      [-0.159, 0.084, 0.091],
      [-0.135, 0.086, 0.096],
      [-0.066, 0.081, 0.092],
      [0.008, 0.073, 0.085],
      [0.039, 0.063, 0.074, 0, -s * 0.009],
      [0.062, 0.044, 0.06, 0, -s * 0.018],
      [0.071, 0, 0, 0, -s * 0.028],
    ])
    form(arm, heroStyle ? trim : shirt, [
      [-0.189, 0.038, 0.04],
      [-0.188, 0.061, 0.064],
      [-0.184, 0.082, 0.089],
      [-0.158, 0.087, 0.096],
      [-0.153, 0.081, 0.087],
    ])
    form(arm, skin, [
      [-0.254, 0.044, 0.043],
      [-0.193, 0.047, 0.053],
      [-0.136, 0.053, 0.055],
    ])
    const elbow = group(arm, 0, -0.24, 0)
    form(elbow, skin, [
      [-0.216, 0, 0],
      [-0.195, 0.029, 0.033],
      [-0.128, 0.034, 0.038],
      [-0.053, 0.046, 0.047],
      [0.007, 0.046, 0.042],
      [0.032, 0, 0],
    ])
    if (heroStyle && s === -1) {
      form(elbow, 0x393545, [
        [-0.18, 0.035, 0.037],
        [-0.154, 0.038, 0.041],
      ])
      ball(elbow, 0xc88d36, -0.034, -0.165, 0, 0.019, 0.052, 0.054)
      ball(elbow, 0xfcecc6, -0.042, -0.165, 0, 0.009, 0.038, 0.04)
    }
    const hand = group(elbow, 0, -0.195, 0)
    form(hand, skin, [
      [-0.081, 0.022, 0.033],
      [-0.067, 0.032, 0.048],
      [-0.029, 0.032, 0.044],
      [0.014, 0.027, 0.035],
    ])
    for (let i = -1.5; i < 2; i++)
      ball(
        hand,
        skin,
        -s * 0.008,
        -0.081 + 0.005 * Math.abs(i),
        i * 0.022,
        0.031,
        0.066 - 0.01 * Math.abs(i),
        0.024,
        7,
      ).rotation.z = -s * 0.26
    ball(hand, skin, -s * 0.018, -0.043, 0.045, 0.032, 0.064, 0.03, 7).rotation.x = -0.28
    bake(hand, false)
    bake(elbow, false)
    bake(arm, false)
    const thigh = group(pelvis, s * 0.096, 0, 0)
    const length = adult ? 0.345 : 0.238
    form(thigh, shorts, [
      [-length, 0.081, 0.098],
      [-length + 0.034, 0.086, 0.103],
      [-length + 0.048, 0.084, 0.098],
      [-0.162, 0.091, 0.111],
      [-0.124, 0.096, 0.118],
      [-0.081, 0.096, 0.116],
      [-0.052, 0.093, 0.108],
      [0.022, 0.074, 0.078],
      [0.04, 0, 0],
    ])
    form(thigh, player ? tint(shorts, 1.58) : trim, [
      [-length - 0.004, 0.075, 0.089],
      [-length, 0.086, 0.105],
      [-length + 0.017, 0.089, 0.109],
      [-length + 0.033, 0.089, 0.107],
      [-length + 0.038, 0.082, 0.098],
    ])
    if (player) {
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
      [-0.364, 0.05, 0.048],
      [-0.317, 0.053, 0.059],
      [-0.214, 0.067, 0.073],
    ])
    const knee = group(thigh, 0, -0.323, 0)
    form(knee, adult ? shorts : skin, [
      [-0.307, 0.037, 0.04],
      [-0.23, 0.039, 0.04, -0.005],
      [-0.113, 0.056, 0.053, -0.015],
      [-0.049, 0.052, 0.049],
      [0.017, 0.053, 0.056],
      [0.038, 0, 0],
    ])
    if (adult)
      form(knee, shorts, [
        [-0.299, 0.074, 0.078],
        [-0.17, 0.072, 0.081, -0.012],
        [0.044, 0.087, 0.112],
      ])
    const ankle = group(knee, 0, -0.302, 0)
    if (heroStyle) shoes(ankle, shirt, trim, s)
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
    joints.push({ s, arm, elbow, hand, thigh, knee, ankle })
  }
  bake(body, false)
  finishModel(root)
  return motionRig({ root, pelvis, torso, head, eyes, joints, shade, bag, look })
}
