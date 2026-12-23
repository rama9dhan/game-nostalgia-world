import { catalog } from './catalog.js'
// Each activity position is relative to the area's center. +Z points down the lane.
export const zones = [
  ['home', 'Rumahku', 'Home', 0, 0, { air: [-2, -1], gimbot: [1.9, -1] }],
  ['shop', 'Warung Bu Sari', 'Corner Store', 14, 0, { congklak: [-2.3, 0] }],
  [
    'field',
    'Lapangan',
    'Playing Field',
    0,
    13,
    { kelereng: [-3, 0], gasing: [0.4, 1], layangan: [3, -2], karung: [4, 2.5] },
  ],
  [
    'post',
    'Pos Ronda',
    'Watch Post',
    -14,
    0,
    { catur: [-4, 0], domino: [-1.4, 0], remi: [1.4, 0], karambol: [4, 0] },
  ],
  [
    'school',
    'SD Tunas Jaya',
    'Primary School',
    -14,
    13,
    { sos: [-3, 0], tutup: [0, 0], ulartangga: [3, 0] },
  ],
  ['toys', 'Toko Mainan', 'Toy Store', 14, 13, { beyblade: [-2, 0], gearclash: [2, 0] }],
  [
    'fair',
    'Pasar Malam',
    'Night Market',
    0,
    26,
    { botol: [-4.5, 0], gelang: [-1.5, 0], kaleng: [1.5, 0], wadah: [4.5, 0] },
  ],
  [
    'club',
    'Pusat Hiburan',
    'Game Center',
    14,
    26,
    { bebek: [-4, 0], buaya: [-1.65, 0], hockey: [1, 0], billiard: [4, 0] },
  ],
].map(([id, idn, en, x, z, spots]) => ({ id, title: [idn, en], x, z, spots }))
const duo =
  'karung kelereng karambol congklak hockey ulartangga sos gasing beyblade gearclash billiard remi domino catur'.split(
    ' ',
  )
export const games = catalog.map((g) => {
  const [zone] = zones.filter((v) => g.id in v.spots)
  const [x, z] = zone.spots[g.id]
  const marble = g.id === 'kelereng'
  return {
    ...g,
    zone: zone.id,
    x: zone.x + x,
    z: zone.z + z,
    menu: marble ? 'levels' : g.id + 'Menu',
    view: marble ? 'game' : g.id,
    duo: duo.includes(g.id),
  }
})
if (
  new Set(games.map((g) => g.id)).size !== 24 ||
  zones.flatMap((z) => Object.keys(z.spots)).length !== 24
)
  throw Error('Invalid v242 registry')

// The trusted v242 catalog stays separate from native games.
export const mini = {
  id: 'mini4wd', title: ['Mini 4WD · Balap Pensil', 'Mini 4WD · Pencil Racing'],
  x: -14.4, z: 26.1, zone: 'fair', img: '/mini4wd-sketch.webp', native: true,
}
export const bajajGame = {
  id: 'bajaj', title: ['Balap Bajaj Jakarta', 'Jakarta Bajaj Racing'],
  x: -10.2, z: 26.1, zone: 'fair', img: '/bajaj-sketch.webp', native: true,
}
export const activities = [mini, bajajGame, ...games]
