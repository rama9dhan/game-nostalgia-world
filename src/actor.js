import {
  group,
  bake,
  box,
  cyl,
  ball,
  pole,
  shadow,
  white,
  red,
  blue,
  yellow,
  teal,
  dark,
  wood,
  ink,
  pi,
} from './art.js'
export function actor(scene, look = -1) {
  const player = look === -1,
    adult = [1, 3, 4, 5].includes(look),
    girl = [1, 2, 4, 7].includes(look)
  const skin = [0xbc6938, 0xeb955c, 0xfeae67, 0xbc7044][(look + 3) % 4],
    hair = 0x2b2029
  const shirt = [blue, 0xef6b53, 0xfd707a, 0x53968c, 0xf4bb7a, 0x9368a6, teal, white][look] || yellow
  const pants = look === 7 ? red : player ? 0x167581 : 0x354367
  const root = group(scene),
    body = group(root),
    head = group(body, 0, 1.28, 0.02)
  root.scale.setScalar(player ? 1.12 : adult ? 1.23 : 0.98)
  shadow(root, 0, 0, 1.17, 0.79, 0.035)
  ball(head, skin, 0, 0, 0, 0.86, 0.81, 0.79, 24)
  ball(head, hair, 0, 0.1, -0.07, 0.93, 0.9, 0.86, 20)
  for (let i = -2; i <= 2; i++) {
    const tuft = ball(
      head,
      hair,
      i * 0.15,
      0.289 - Math.abs(i) * 0.049,
      0.29 - Math.abs(i) * 0.035,
      0.235,
      0.33,
      0.196,
      12,
    )
    tuft.rotation.z = -0.62 + i * 0.35
  }
  const eyes = []
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.405, -0.064, 0, 0.163, 0.184, 0.113)
    ball(head, hair, s * 0.38, 0.104, 0.115, 0.139, 0.29, 0.18).rotation.z = 0.13 * s
    const e = group(head, s * 0.161, -0.02, 0.362)
    e.rotation.y = s * 0.39
    ball(e, 0x301d24, 0, 0, 0, 0.09, 0.144, 0.041, 14)
    ball(e, 0xffffff, -0.013, 0.032, 0.023, 0.032)
    bake(e, false)
    eyes.push(e)
    ball(head, 0xf67f57, s * 0.222, -0.116, 0.299, 0.126, 0.055, 0.053).rotation.y = s * 0.64
    ball(head, hair, s * 0.163, 0.08, 0.348, 0.118, 0.029, 0.04).rotation.z = s * 0.08
    if (girl) ball(head, hair, s * 0.36, -0.057, -0.22, 0.34, 0.43, 0.37)
  }
  for (let i = -2; i < 2; i++)
    pole(
      head,
      0x6d3327,
      [i * 0.035, -0.18 + i * i * 0.006, 0.353],
      [(i + 1) * 0.035, -0.18 + (i + 1) ** 2 * 0.006, 0.353],
      0.018,
    )
  if (player || look === 6) {
    const cap = group(head, 0, 0.23, -0.015)
    cap.rotation.x = -0.24
    ball(cap, player ? red : blue, 0, 0.08, 0, 1, 0.63, 0.97, 24)
    ball(cap, player ? white : yellow, 0, 0.135, 0.327, 0.62, 0.418, 0.322, 20)
    ball(cap, player ? red : blue, 0, 0.005, 0.365, 0.89, 0.087, 0.67, 22)
    ball(cap, dark, 0, 0.4, 0, 0.09, 0.062, 0.09)
    for (let i = 0; i < 5; i++)
      cyl(
        cap,
        yellow,
        Math.sin(i * 1.257) * 0.047,
        0.164 + Math.cos(i * 1.257) * 0.047,
        0.487,
        0.088,
        0.16,
        0,
        5,
      ).rotation.z = -i * 1.257
  } else if (look === 3) box(head, ink, 0, 0.37, 0, 0.84, 0.33, 0.79, 0.24)
  else if (girl) ball(head, yellow, 0.365, 0.295, 0.15, 0.17)
  head.rotation.x = -0.18
  bake(head, false)
  cyl(body, skin, 0, 0.946, 0, 0.23, 0.21)
  cyl(body, shirt, 0, 0.719, 0, 0.541, 0.448, 0.81, 18)
  cyl(body, white, 0, 0.72, 0, 0.5, 0.092, 0.96, 18)
  cyl(body, pants, 0, 0.51, 0, 0.49, 0.145)
  if (player) {
    pole(body, dark, [-0.206, 0.92, 0.1], [0.265, 0.552, 0.208], 0.077)
    box(body, wood, 0.29, 0.53, 0.106, 0.227, 0.235, 0.269, 0.2)
    box(body, 0xcf7838, 0.29, 0.558, 0.243, 0.211, 0.135, 0.045, 0.18)
    ball(body, yellow, 0.29, 0.54, 0.277, 0.043)
  }
  const arms = [],
    legs = []
  for (const s of [-1, 1]) {
    const a = group(body, s * 0.259, 0.869, 0)
    arms.push(a)
    a.rotation.z = s * 0.21
    ball(a, shirt, 0, -0.069, 0, 0.206, 0.247, 0.23)
    cyl(a, skin, 0, -0.249, 0, 0.132, 0.21)
    ball(a, skin, 0, -0.376, 0.018, 0.18, 0.199, 0.18)
    ball(a, skin, 0, -0.355, 0.089, 0.097)
    bake(a, false)
    const l = group(body, s * 0.132, 0.498, 0)
    legs.push(l)
    cyl(l, pants, 0, -0.07, 0, 0.243, 0.215, 0.92)
    cyl(l, skin, 0, -0.241, 0, 0.146, 0.201)
    cyl(l, white, 0, -0.317, 0, 0.16, 0.097)
    box(l, player ? red : ink, 0, -0.39, 0.038, 0.219, 0.151, 0.317, 0.39)
    box(l, white, 0, -0.453, 0.04, 0.232, 0.077, 0.33, 0.28)
    box(l, white, 0, -0.38, 0.158, 0.214, 0.11, 0.104, 0.4)
    bake(l, false)
  }
  bake(body, false)
  let stride = 0,
    blend = 0,
    wave = 0
  return {
    root,
    greet() {
      wave = 1
    },
    animate(t, dt, speed, angle) {
      const diff = angle - root.rotation.y
      root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-17 * dt))
      stride += speed * dt * (speed > 3.6 ? 3.35 : 4.25)
      blend += (Math.min(1, speed / 4.6) - blend) * (1 - Math.exp(-19 * dt))
      const swing = Math.sin(stride) * blend,
        breath = Math.sin(t * 3 + look)
      body.position.y =
        0.012 * breath * (1 - blend) + blend * (0.102 * Math.abs(Math.sin(stride)) - 0.045)
      body.rotation.x = blend * 0.18
      body.rotation.y = swing * 0.15
      head.rotation.x = -0.21 + 0.024 * breath - 0.1 * blend
      head.rotation.y = -swing * 0.14 + 0.1 * Math.sin(t * 1.65 + look) * (1 - blend)
      eyes.forEach((e) => (e.scale.y = (t * 1.3 + look + 3) % 4 < 0.145 ? 0.14 : 1))
      wave = Math.max(0, wave - dt)
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1
        arms[i].rotation.x = s * swing * 0.94
        arms[i].rotation.z =
          s * (0.21 + 0.045 * breath + (i ? Math.min(1, wave * 6) * (2.2 + Math.sin(t * 18) * 0.32) : 0))
        legs[i].rotation.x = -s * swing * 0.93
        legs[i].position.y = 0.498 + 0.07 * blend * Math.max(0, -s * Math.cos(stride))
      }
    },
  }
}
