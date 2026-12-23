import { CatmullRomCurve3, Vector3 as V } from 'three'
export const length = 3850,
  segments = 1100,
  step = length / segments
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const wrap = (s) => ((s % length) + length) % length

// Map 0: Classic Figure-8 Overpass (Kampung Melati / Piala Jakarta)
const melati = [
  [-440, 12, 40], [-440, 12, -155], [-405, 16, -285], [-282, 21, -362],
  [-165, 17, -360], [-92, 2, -315], [-114, -9, -234], [-122, -9, -149],
  [0, 0, 0], [146, 8, 158], [255, 30, 279], [408, 35, 305],
  [500, 34, 202], [467, 25, 119], [333, 14, 106], [279, 8, 51],
  [325, 6, -18], [471, 2, -130], [503, 9, -225], [456, 22, -322],
  [356, 34, -347], [261, 30, -288], [155, 27, -166], [0, 26, 0],
  [-127, 19, 152], [-142, 12, 253], [-212, 8, 336], [-310, 15, 340],
  [-407, 11, 271], [-440, 12, 171],
]

// Map 1: Flowing S-Curves & Wide Sweepers (Lintasan Sawah Pagi / Gang Pasar Baru)
const sawah = [
  [-460, 4, 80], [-450, 8, -160], [-360, 14, -310], [-180, 18, -350],
  [20, 12, -260], [170, 6, -340], [360, 10, -320], [470, 16, -180],
  [460, 12, 20], [340, 6, 130], [220, 4, 60], [100, 8, 160],
  [210, 14, 300], [90, 18, 380], [-110, 14, 350], [-220, 6, 230],
  [-360, 8, 290], [-455, 6, 210],
]

// Map 2: Fast Straights & Technical Chicanes (Taman Kota Loop / Jalan Sudirman Sore)
const taman = [
  [-480, 2, 120], [-480, 2, -220], [-400, 6, -350], [-140, 10, -350],
  [80, 8, -340], [260, 14, -290], [440, 18, -310], [510, 14, -170],
  [440, 6, -40], [340, 4, 20], [450, 8, 130], [470, 12, 280],
  [310, 16, 350], [80, 10, 320], [-90, 4, 210], [-230, 8, 310],
  [-400, 10, 320], [-480, 4, 240],
]

// Map 3: Twisty Night Market Technical Circuit (Sirkuit Pasar Malam / Bundaran HI Malam)
const malam = [
  [-430, 6, 60], [-430, 10, -140], [-320, 18, -280], [-160, 12, -220],
  [-40, 16, -340], [140, 22, -350], [260, 14, -220], [410, 18, -250],
  [490, 12, -100], [410, 4, 40], [270, 8, 10], [170, 14, 140],
  [330, 20, 240], [260, 16, 360], [60, 8, 350], [-60, 4, 220],
  [-180, 10, 340], [-360, 14, 310], [-440, 8, 190],
]

// Map 4: Grand Championship Mountain GP (Puncak Nusantara GP / Monas Grand Circuit)
const puncak = [
  [-470, 16, 100], [-470, 22, -180], [-380, 34, -340], [-190, 42, -370],
  [-20, 28, -290], [120, 18, -370], [320, 28, -360], [480, 38, -240],
  [510, 26, -60], [380, 14, 60], [460, 10, 210], [360, 22, 340],
  [170, 30, 320], [20, 16, 200], [-130, 10, 320], [-310, 20, 350],
  [-450, 24, 260],
]

export const MAPS = [
  {
    id: 'melati',
    nameId: 'Sirkuit Kampung Melati',
    nameEn: 'Melati Circuit',
    bajajNameId: 'Piala Jakarta',
    bajajNameEn: 'Jakarta Cup',
    tagId: 'Jembatan 8 · Siang Cerah',
    tagEn: 'Figure-8 Bridge · Sunny',
    sky: '#a9cef0',
    fog: '#e9e6d9',
    bajajSky: '#fc996e',
    bajajFog: '#f59b74',
    course: melati,
    hasBridge: true,
  },
  {
    id: 'sawah',
    nameId: 'Lintasan Sawah Pagi',
    nameEn: 'Morning Ricefield',
    bajajNameId: 'Gang Pasar Baru',
    bajajNameEn: 'Pasar Baru Lane',
    tagId: 'Tikungan S · Pagi Hangat',
    tagEn: 'Flowing S-Curves · Morning',
    sky: '#c2e2f7',
    fog: '#f4ecd4',
    bajajSky: '#f7c58a',
    bajajFog: '#f4d9b0',
    course: sawah,
    hasBridge: false,
  },
  {
    id: 'taman',
    nameId: 'Taman Kota Loop',
    nameEn: 'City Park Loop',
    bajajNameId: 'Jalan Sudirman Sore',
    bajajNameEn: 'Sudirman Sunset',
    tagId: 'Trek Lurus Cepat · Sore',
    tagEn: 'High-Speed Straights · Sunset',
    sky: '#f2b07e',
    fog: '#f5cfa6',
    bajajSky: '#e87e58',
    bajajFog: '#eda07c',
    course: taman,
    hasBridge: false,
  },
  {
    id: 'malam',
    nameId: 'Sirkuit Pasar Malam',
    nameEn: 'Night Market GP',
    bajajNameId: 'Bundaran HI Malam',
    bajajNameEn: 'HI Night Circuit',
    tagId: 'Teknis Berliku · Malam',
    tagEn: 'Technical Twists · Night',
    sky: '#2c3d69',
    fog: '#3a4d7a',
    bajajSky: '#243259',
    bajajFog: '#354570',
    course: malam,
    hasBridge: false,
  },
  {
    id: 'puncak',
    nameId: 'Puncak Nusantara GP',
    nameEn: 'Nusantara Peak GP',
    bajajNameId: 'Monas Grand Circuit',
    bajajNameEn: 'Monas Grand Circuit',
    tagId: 'Tanjakan Pro · Kejuaraan',
    tagEn: 'Pro Elevation · Championship',
    sky: '#88bde8',
    fog: '#d7e7f5',
    bajajSky: '#86b5e0',
    bajajFog: '#d2e2f2',
    course: puncak,
    hasBridge: false,
  },
]

let active
export let nodes
export function selectCourse(course = melati) {
  if (active === course) return
  active = course
  const points = course.map((p) => new V(...p))
  const path = new CatmullRomCurve3(points, true)
  path.arcLengthDivisions = 6000
  const scale = length / path.getLength()
  points.forEach((v) => v.multiplyScalar(scale))
  path.updateArcLengths()
  nodes = Array.from({ length: segments }, (_, i) => {
    const p = path.getPointAt(i / segments),
      f = path.getTangentAt(i / segments)
    return { p, f }
  })
  for (let i = 0; i < segments; i++) {
    const n = nodes[i],
      a = nodes[(i + segments - 3) % segments].f,
      b = nodes[(i + 3) % segments].f
    n.k = (a.x * b.z - a.z * b.x) / (6 * step)
    n.r = new V(-n.f.z, 0, n.f.x).normalize().applyAxisAngle(n.f, clamp(n.k * 11, -0.14, 0.14))
    n.up = n.r.clone().cross(n.f).normalize()
    n.bridge = course === melati && n.p.y > 15 && Math.hypot(n.p.x, n.p.z) < 75
  }
}
selectCourse()
export const node = (s) => nodes[Math.floor(wrap(s) / step) % segments]
export function at(s, d = 0, y = 0, out = new V()) {
  const t = wrap(s) / step,
    i = Math.floor(t)
  const a = nodes[i % segments],
    b = nodes[(i + 1) % segments],
    u = t - i
  return out
    .copy(a.p)
    .lerp(b.p, u)
    .addScaledVector(a.r, d * (1 - u))
    .addScaledVector(b.r, d * u)
    .addScaledVector(a.up, y * (1 - u))
    .addScaledVector(b.up, y * (1 - u))
}
export const gap = (a, b) => wrap(a - b + length / 2) - length / 2
