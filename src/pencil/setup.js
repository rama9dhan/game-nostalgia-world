import { MAPS } from './track.js'

export const levels = ['Easy', 'Medium', 'Hard']
export const names = ['Blazing Arrow', 'Sonic Wave', 'Thunder Fang']
export const paints = ['#ec2b35', '#2378f7', '#ffd02a']

export const parts = {
  shell: ['Body', names, 'Choose a silhouette. Same performance.'],
  paint: ['Paint', ['Team', 'Mint', 'Orchid', 'Tangerine'], 'Changes the shell only.'],
  decal: ['Decals', ['Lightning', 'Twin stripe', 'Clean'], 'Livery only.'],
  rim: ['Rims', ['Team', 'Chrome', 'Carbon'], 'Wheel color only.'],
  motor: ['Motor', ['Sprint', 'Torque', 'Dash'], 'Trade launch force for maximum speed.'],
  gear: ['Fixed gear', ['4:1', '3.5:1', '5:1'], 'Lower ratio for straights, higher for exits.'],
  tire: ['Rubber', ['Sport', 'Soft', 'Hard'], 'Soft tires grip better with more drag.'],
  frame: ['Chassis', ['Standard', 'Feather', 'Reinforced'], 'Light turns quickly. Heavy holds its line.'],
  roller: ['Rollers', ['Single', 'Double'], 'Double rollers protect against wall friction but add mass.'],
  pad: ['Brake pads', ['Standard', 'Race'], 'Race pads stop faster with slight rolling drag.'],
}

export const stock = Object.fromEntries(Object.keys(parts).map((k) => [k, 0]))
export const color = (p) => [paints[p.shell], '#18c8a3', '#bc53ec', '#ff772c'][p.paint]

// 15 Campaign Levels across 5 Distinct Maps (3 Chapters: Pemula, Jagoan, Juara)
export const CAMPAIGN = Array.from({ length: 15 }, (_, idx) => {
  const num = idx + 1
  const chapter = Math.floor(idx / 5) // 0=Pemula, 1=Jagoan, 2=Juara
  const mapIdx = idx % MAPS.length
  const laps = chapter === 0 ? 2 : 3
  const diff = chapter // 0=Easy, 1=Medium, 2=Hard
  const aiBoost = 0.88 + idx * 0.015
  const reward = 25 + chapter * 15 + (idx % 5) * 5
  return { num, chapter, mapIdx, laps, diff, aiBoost, reward }
})

// Shop Skins for Mini 4WD (6 skins)
export const MINI_SKINS = [
  { id: 'red', nameId: 'Merah Kilat', nameEn: 'Blazing Red', shell: 0, paint: 0, rim: 0, hex: '#ec2b35', cost: 0 },
  { id: 'blue', nameId: 'Biru Petir', nameEn: 'Sonic Blue', shell: 1, paint: 0, rim: 1, hex: '#2378f7', cost: 40 },
  { id: 'gold', nameId: 'Kuning Turbo', nameEn: 'Thunder Gold', shell: 2, paint: 0, rim: 1, hex: '#f5b800', cost: 65 },
  { id: 'mint', nameId: 'Mint Melati', nameEn: 'Melati Mint', shell: 0, paint: 1, rim: 1, hex: '#18c8a3', cost: 90 },
  { id: 'orchid', nameId: 'Ungu Shadow', nameEn: 'Shadow Orchid', shell: 1, paint: 2, rim: 2, hex: '#bc53ec', cost: 120 },
  { id: 'blaze', nameId: 'Oranye Api', nameEn: 'Flame Orange', shell: 2, paint: 3, rim: 2, hex: '#ff772c', cost: 160 },
]

// Shop Skins for Bajaj (6 skins matching bajaj/model.js paints)
export const BAJAJ_SKINS = [
  { id: 'oranye-klasik', nameId: 'Oranye Klasik', nameEn: 'Classic Orange', hex: '#ee6b2b', cost: 0 },
  { id: 'biru-langit', nameId: 'Biru Langit', nameEn: 'Sky Blue', hex: '#2b88d8', cost: 40 },
  { id: 'merah-merdeka', nameId: 'Merah Merdeka', nameEn: 'Merdeka Red', hex: '#d83636', cost: 65 },
  { id: 'hijau-betawi', nameId: 'Hijau Betawi', nameEn: 'Betawi Green', hex: '#289c62', cost: 90 },
  { id: 'kuning-retro', nameId: 'Kuning Retro', nameEn: 'Retro Yellow', hex: '#eab308', cost: 120 },
  { id: 'ungu-malam', nameId: 'Emas Sultan', nameEn: 'Sultan Gold', hex: '#d97706', cost: 160, customColors: ['#eab308', '#3b2a1e', '#fff7d6'] },
]

export const UPGRADES = [
  { id: 'upEngine', nameId: 'Mesin Turbo', nameEn: 'Turbo Engine', descId: '+kecepatan puncak', descEn: '+top speed', max: 3, costs: [45, 90, 150] },
  { id: 'upGrip', nameId: 'Ban Balap', nameEn: 'Racing Grip', descId: '+tikungan stabil', descEn: '+cornering grip', max: 3, costs: [40, 80, 140] },
  { id: 'upNitro', nameId: 'Tabung Nitro', nameEn: 'Nitro Tank', descId: '+isi & tenaga boost', descEn: '+boost charge & power', max: 3, costs: [50, 95, 160] },
]

export function dailySpec() {
  const d = new Date()
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()
  return {
    key,
    mapIdx: seed % MAPS.length,
    diff: (seed % 2) + 1, // Medium or Hard
    laps: 3,
    rewardCoins: 65,
    rewardStars: 3,
  }
}

export function stats(p) {
  const upE = p.upEngine || 0
  const upG = p.upGrip || 0
  const upN = p.upNitro || 0
  const top = 89 + [0, -9, 6][p.motor] + [0, 6, -8][p.gear] + [0, -3, 3][p.tire] - p.pad + upE * 3.2
  const force = 13 + [0, 3, -2][p.motor] + [0, -2, 3][p.gear] + [0, 1, -1][p.frame] - 0.5 * p.roller + upE * 0.9
  return {
    top,
    force,
    grip: ([1, 1.19, 0.87][p.tire] * [1, 0.94, 1.1][p.frame]) * (1 + upG * 0.06),
    turn: [1, 1.18, 0.87][p.frame] * (1 + upG * 0.04),
    brake: 24 + 7 * p.pad,
    wall: p.roller ? 0.82 : 0.65,
    nitroCharge: 10 - upN * 1.35, // seconds to full charge
    nitroPower: 15 + upN * 2.2,
  }
}

const key = 'gnw:mini4wd:2'
export function load(quality = 'mid', minimal = false, storage = key) {
  const defaults = {
    ...stock,
    level: 0,
    auto: 0,
    sensitivity: 1,
    mute: 0,
    motion: +minimal,
    quality: Math.max(0, ['low', 'mid', 'high'].indexOf(quality)),
    touch: 0,
    // Game Nostalgia progression state
    mode: 'campaign', // 'campaign' | 'endless' | 'daily'
    campaignLevel: 1, // 1..15
    unlockedLevel: 1,
    stars: {}, // { "1": 3, "2": 2, ... }
    coins: 30,
    endlessMap: 0,
    endlessBestLaps: 0,
    dailyDone: '',
    ownedSkins: ['red', 'oranye-klasik'],
    equippedSkin: '',
    upEngine: 0,
    upGrip: 0,
    upNitro: 0,
    hubTab: 'levels', // 'levels' | 'endless' | 'daily' | 'shop'
  }
  const counts = { level: 3, sensitivity: 3, quality: 3, endlessMap: MAPS.length, upEngine: 4, upGrip: 4, upNitro: 4 }
  let data = {}
  try {
    data = JSON.parse(localStorage.getItem(storage)) || {}
  } catch {}
  for (const k in defaults) {
    const v = data[k]
    if (k === 'stars' && v && typeof v === 'object') {
      defaults.stars = v
    } else if (k === 'ownedSkins' && Array.isArray(v)) {
      defaults.ownedSkins = Array.from(new Set([...defaults.ownedSkins, ...v]))
    } else if (['mode', 'dailyDone', 'equippedSkin', 'hubTab'].includes(k) && typeof v === 'string') {
      defaults[k] = v
    } else if (['coins', 'endlessBestLaps', 'campaignLevel', 'unlockedLevel'].includes(k) && Number.isFinite(v) && v >= 0) {
      defaults[k] = Math.floor(v)
    } else if (Number.isInteger(v) && v >= 0 && v < (parts[k]?.[1].length || counts[k] || 2)) {
      defaults[k] = v
    }
  }
  defaults.unlockedLevel = Math.max(1, Math.min(15, defaults.unlockedLevel))
  defaults.campaignLevel = Math.max(1, Math.min(defaults.unlockedLevel, defaults.campaignLevel))
  defaults.bests = levels.map((_, i) =>
    Array.isArray(data.bests?.[i])
      ? data.bests[i].filter((t) => Number.isFinite(t) && t > 0).slice(0, 5)
      : [],
  )
  return defaults
}
export function totalStars(p) {
  return Object.values(p.stars || {}).reduce((a, b) => a + (Number(b) || 0), 0)
}
export function save(p) {
  try {
    const clean = { ...p }
    delete clean.tour
    localStorage.setItem(p.tour?.key || key, JSON.stringify(clean))
  } catch {}
}
