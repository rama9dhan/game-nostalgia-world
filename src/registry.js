import { catalog } from './catalog.js'
// Each activity position is relative to the area's center. +Z points down the lane.
export const zones = [
  ['home', 'Rumahku', 'Home', 0, 0, {}],
  ['shop', 'Warung Nostalgia', 'Nostalgia Stall', 14, 0, { congklak: [-2.3, 0] }],
  [
    'field',
    'Lapangan',
    'Playing Field',
    0,
    13,
    { layangan:[-4.9,2.65], kelereng: [-3, 0], gasing: [0.4, 1], karung: [4, 2.5] },
  ],
  [
    'post',
    'Pos Ronda',
    'Night Watch Post',
    -14,
    0,
    { catur: [-4, 0], domino: [-1.4, 0], remi: [1.4, 0], karambol: [4, 0] },
  ],
  [
    'school',
    'SD Nostalgia',
    'Nostalgia Elementary',
    -14,
    13,
    { sos: [-3, 0], tutup: [0, 0], ulartangga: [3, 0] },
  ],
  ['toys', 'Toko Mainan', 'Toy Store', 14, 13, { air:[-1.28,2.45],gimbot:[1.28,2.45],beyblade: [-2, 0], gearclash: [2, 0] }],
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
export const gameAreas = zones
const duo =
  'karung kelereng karambol congklak hockey ulartangga sos gasing beyblade gearclash billiard remi domino catur'.split(
    ' ',
  )
export const games = catalog.map((g) => {
  const zone = gameAreas.find((v) => g.id in v.spots)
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
  gameAreas.flatMap((z) => Object.keys(z.spots)).length !== 24
)
  throw Error('Invalid v242 registry')

// The trusted v242 catalog stays separate from native games.
export const mini = {
  id: 'mini4wd', title: ['Mini 4WD', 'Mini 4WD'],
  x: -14.4, z: 26.1, zone: 'fair', img: '/mini4wd-sketch.webp', native: true,
}
export const bajajGame = {
  id: 'bajaj', title: ['Bajaj Express', 'Bajaj Express'],
  x:18.35,z:10.45,zone:'toys', img: '/bajaj-sketch.webp', native: true,
}
export const metroGame={id:'metro',title:['Metro Mini Drift','Metro Mini Drift'],native:true,side:true,img:'/metromini-sketch.webp',x:-10.2,z:26.1,zone:'fair'}
export const clash={id:'pletokan',title:['Pletokan Clash','Pletokan Clash'],native:true,side:true,img:'/pletokan-sketch.webp',x:-14,z:15.82,zone:'school'}
export const activities=[mini,bajajGame,metroGame,clash,...games]
export const quickGames=[clash,mini,bajajGame,metroGame,
 {id:'speedboat',title:['Speedboat','Speedboat'],img:'/speedboat-sketch.webp',zone:'beach',side:true,native:true},
 {id:'ketapel',title:['Ketapel Buah','Fruit Slingshot'],img:'/ketapel-sketch.webp',zone:'field',side:true,native:true},
 ...games]
export const tokoSpots=[{...mini,x:9.13,z:10.5,zone:'toys',routeId:'mini4wd-shop'}]
