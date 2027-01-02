import {records} from '../storage.js'
import { MAPS } from './track.js'

export const levels = ['Easy', 'Medium', 'Hard', 'Extra Hard']
export const names = ['Kilat Biru', 'Bayu Hijau', 'Garuda Merah']
export const paints = ['#f4f7fc', '#2378f7', '#ec2b35']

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

// Mini 4WD racing machines
// Each machine carries recognizable color-blocking, silhouette archetype, stat tuning & signature Boost VFX!
export const MINI_SKINS = [
  {
    id: 'magnum_saber', nameId: 'Kilat Biru', nameEn: 'Blue Bolt', series: 'Aero Pro',
    shell: 0, paint: 0, rim: 0, archetype: 'saber', cost: 0,
    hex: '#1c6be8', body: '#f4f7fc', accent: '#1c6be8', trim: '#e62e38', wheel: '#39e639', canopy: '#16243d',
    statMod: { top: 3, force: 1, grip: 0.0, turn: 0.0, nitroPower: 2 },
    boostFx: { family: 'magnum', primary: '#2aa4ff', secondary: '#ff3b4a', ring: '#9be2ff', label: 'Kilat Jet Biru' },
  },
  {
    id: 'sonic_saber', nameId: 'Bayu Hijau', nameEn: 'Emerald Wind', series: 'Aero Pro',
    shell: 1, paint: 0, rim: 0, archetype: 'saber', cost: 0,
    hex: '#1fb85a', body: '#f5f8f5', accent: '#1fb85a', trim: '#e62e38', wheel: '#ffe629', canopy: '#162e22',
    statMod: { top: 1, force: 2, grip: 0.08, turn: 0.08, nitroCharge: -0.6 },
    boostFx: { family: 'sonic', primary: '#2ee872', secondary: '#ffe63b', ring: '#a8ffcb', label: 'Cincin Angin Hijau' },
  },
  {
    id: 'dash_1_emperor', nameId: 'Garuda Merah', nameEn: 'Crimson Garuda', series: 'Street Classic',
    shell: 2, paint: 0, rim: 0, archetype: 'buggy', cost: 0,
    hex: '#e83428', body: '#f7f4ec', accent: '#e83428', trim: '#1d5fd6', wheel: '#ffb81c', canopy: '#1d2433',
    statMod: { top: 2, force: 2, grip: 0.04, turn: 0.02, nitroPower: 1.5 },
    boostFx: { family: 'fire', primary: '#ff641a', secondary: '#ffd83b', ring: '#ffae52', label: 'Jejak Api Garuda' },
  },
  {
    id: 'tridagger_x', nameId: 'Belati Ungu X', nameEn: 'Violet Fang X', series: 'Aero Pro',
    shell: 2, paint: 2, rim: 2, archetype: 'needle', cost: 35,
    hex: '#6d35b8', body: '#221d2b', accent: '#7c3aed', trim: '#c7d0de', wheel: '#9f6bff', canopy: '#140f1c',
    statMod: { top: 4, force: 1, grip: 0.02, turn: 0.05, nitroPower: 2.2 },
    boostFx: { family: 'dark', primary: '#9b4dff', secondary: '#ff42c6', ring: '#d7b3ff', label: 'Tebasan Petir Ungu' },
  },
  {
    id: 'spin_axe', nameId: 'Kapak Merah', nameEn: 'Crimson Blade', series: 'Aero Pro',
    shell: 0, paint: 0, rim: 2, archetype: 'armored', cost: 40,
    hex: '#d92626', body: '#d92626', accent: '#1f2026', trim: '#858b99', wheel: '#f5b800', canopy: '#14151a',
    statMod: { top: 1, force: 2, grip: 0.1, turn: 0.1, nitroCharge: -0.7 },
    boostFx: { family: 'dark', primary: '#ff3333', secondary: '#ffaa22', ring: '#ff8a8a', label: 'Pusaran Bilah Merah' },
  },
  {
    id: 'dash_2_burning_sun', nameId: 'Surya Membara', nameEn: 'Blazing Sol', series: 'Street Classic',
    shell: 2, paint: 0, rim: 0, archetype: 'buggy', cost: 45,
    hex: '#f5be18', body: '#ffd229', accent: '#e63222', trim: '#242329', wheel: '#e63222', canopy: '#241c14',
    statMod: { top: 2, force: 3, grip: 0.03, turn: 0.0, nitroPower: 2.0 },
    boostFx: { family: 'fire', primary: '#ff8811', secondary: '#fff04d', ring: '#ffd56b', label: 'Solar Blaze Halo' },
  },
  {
    id: 'dash_3_shooting_star', nameId: 'Bintang Jatuh', nameEn: 'Comet Runner', series: 'Street Classic',
    shell: 1, paint: 0, rim: 1, archetype: 'buggy', cost: 50,
    hex: '#2b7be8', body: '#f4f7fc', accent: '#2575e6', trim: '#e63535', wheel: '#dce7f5', canopy: '#152540',
    statMod: { top: 3, force: 1, grip: 0.05, turn: 0.04, nitroCharge: -0.5 },
    boostFx: { family: 'star', primary: '#45b7ff', secondary: '#fff599', ring: '#b8e8ff', label: 'Comet Star Burst' },
  },
  {
    id: 'dash_4_cannon_ball', nameId: 'Meriam Baja', nameEn: 'Iron Mortar', series: 'Street Classic',
    shell: 0, paint: 0, rim: 1, archetype: 'armored', cost: 55,
    hex: '#1c3570', body: '#1c3570', accent: '#c9d4e3', trim: '#f7c825', wheel: '#f7c825', canopy: '#0f1c3d',
    statMod: { top: 2, force: 3, grip: 0.08, turn: -0.02, nitroPower: 2.4 },
    boostFx: { family: 'dark', primary: '#3d7eff', secondary: '#ffd53d', ring: '#9cc0ff', label: 'Shock Cannon Pulse' },
  },
  {
    id: 'geo_emperor', nameId: 'Raja Nusantara', nameEn: 'Terra Sovereign', series: 'Street Classic',
    shell: 2, paint: 0, rim: 0, archetype: 'buggy', cost: 60,
    hex: '#e03a2b', body: '#f6f5f0', accent: '#e03a2b', trim: '#2260d4', wheel: '#ffd229', canopy: '#1b2230',
    statMod: { top: 3, force: 2, grip: 0.06, turn: 0.02, nitroPower: 2.2 },
    boostFx: { family: 'fire', primary: '#ff7b24', secondary: '#f5d042', ring: '#ffb878', label: 'Seismic Quake Boost' },
  },
  {
    id: 'proto_saber_jb', nameId: 'Surya Emas MK-1', nameEn: 'Golden Striker MK-1', series: 'Aero Pro',
    shell: 1, paint: 0, rim: 0, archetype: 'saber', cost: 65,
    hex: '#d9a426', body: '#f5f5f2', accent: '#e0ab24', trim: '#1f5ed6', wheel: '#e6b82e', canopy: '#1a2233',
    statMod: { top: 3, force: 2, grip: 0.05, turn: 0.06, nitroCharge: -0.6 },
    boostFx: { family: 'golden', primary: '#ffd23b', secondary: '#ffffff', ring: '#fff0a6', label: 'Holy Golden Spiral' },
  },
  {
    id: 'beak_spider', nameId: 'Laba-Laba Giok', nameEn: 'Jade Arachnid', series: 'Aero Pro',
    shell: 2, paint: 1, rim: 2, archetype: 'needle', cost: 70,
    hex: '#146b5e', body: '#125e53', accent: '#f0cf24', trim: '#1b1d22', wheel: '#f0cf24', canopy: '#0c2924',
    statMod: { top: 3, force: 2, grip: 0.07, turn: 0.09, nitroPower: 2.0 },
    boostFx: { family: 'venom', primary: '#2ce68a', secondary: '#d9ff3b', ring: '#99ffcb', label: 'Venom Web Burst' },
  },
  {
    id: 'ray_stinger', nameId: 'Sengat Petir', nameEn: 'Volt Stinger', series: 'Aero Pro',
    shell: 2, paint: 0, rim: 2, archetype: 'needle', cost: 75,
    hex: '#f2c718', body: '#f5cb1b', accent: '#1e1f24', trim: '#e6352b', wheel: '#262830', canopy: '#18181f',
    statMod: { top: 4, force: 1, grip: 0.04, turn: 0.08, nitroCharge: -0.8 },
    boostFx: { family: 'plasma', primary: '#ffe129', secondary: '#ffffff', ring: '#fff499', label: 'Stinger Plasma Bolt' },
  },
  {
    id: 'brocken_gigant', nameId: 'Raksasa Baja', nameEn: 'Titan Breaker', series: 'Aero Pro',
    shell: 0, paint: 0, rim: 1, archetype: 'armored', cost: 80,
    hex: '#2059b8', body: '#f0f3f7', accent: '#1d56b5', trim: '#e63329', wheel: '#e8b923', canopy: '#1a202c',
    statMod: { top: 2, force: 4, grip: 0.1, turn: -0.01, nitroPower: 2.8 },
    boostFx: { family: 'dark', primary: '#ff5226', secondary: '#cfd9e8', ring: '#ffad8a', label: 'Armored Ram Shock' },
  },
  {
    id: 'gun_bluster_xto', nameId: 'Badai Biru XTO', nameEn: 'Cobalt Tempest XTO', series: 'Aero Pro',
    shell: 1, paint: 0, rim: 1, archetype: 'aero', cost: 85,
    hex: '#1b47b3', body: '#1a42a8', accent: '#f2f5fa', trim: '#e62e38', wheel: '#e8eef7', canopy: '#0f1f4a',
    statMod: { top: 4, force: 2, grip: 0.05, turn: 0.03, nitroPower: 2.2 },
    boostFx: { family: 'plasma', primary: '#2e90ff', secondary: '#b8ecff', ring: '#85c8ff', label: 'Plasma Muzzle Pulse' },
  },
  {
    id: 'victory_magnum', nameId: 'Kilat Juara V2', nameEn: 'Victory Bolt V2', series: 'Grand Prix',
    shell: 0, paint: 0, rim: 0, archetype: 'aero', cost: 90,
    hex: '#1460eb', body: '#f5f8fc', accent: '#1460eb', trim: '#eb2632', wheel: '#2de346', canopy: '#122240',
    statMod: { top: 4, force: 2, grip: 0.04, turn: 0.04, nitroPower: 2.6 },
    boostFx: { family: 'magnum', primary: '#1e90ff', secondary: '#ff3647', ring: '#8cd4ff', label: 'Jet V-Juara' },
  },
  {
    id: 'vanguard_sonic', nameId: 'Bayu Garda V2', nameEn: 'Vanguard Wind V2', series: 'Grand Prix',
    shell: 1, paint: 0, rim: 0, archetype: 'aero', cost: 90,
    hex: '#18b84e', body: '#f4f8f5', accent: '#18b84e', trim: '#e82a34', wheel: '#ffea2b', canopy: '#112e1d',
    statMod: { top: 2, force: 3, grip: 0.11, turn: 0.11, nitroCharge: -0.9 },
    boostFx: { family: 'sonic', primary: '#22e66a', secondary: '#fff042', ring: '#9effc4', label: 'Gelombang Bayu' },
  },
  {
    id: 'cyclone_magnum', nameId: 'Topan Biru GP', nameEn: 'Azure Cyclone GP', series: 'Grand Prix',
    shell: 0, paint: 0, rim: 0, archetype: 'aero', cost: 105,
    hex: '#0f73ff', body: '#f7f9fc', accent: '#0f73ff', trim: '#f02936', wheel: '#32e83c', canopy: '#132545',
    statMod: { top: 5, force: 2, grip: 0.05, turn: 0.05, nitroPower: 3.0 },
    boostFx: { family: 'magnum', primary: '#26b0ff', secondary: '#ffffff', ring: '#a3e4ff', label: 'Tornado Topan' },
  },
  {
    id: 'hurricane_sonic', nameId: 'Angin Ribut GP', nameEn: 'Emerald Gale GP', series: 'Grand Prix',
    shell: 1, paint: 0, rim: 0, archetype: 'aero', cost: 105,
    hex: '#12c458', body: '#f6faf7', accent: '#12c458', trim: '#ed2b38', wheel: '#ffeb26', canopy: '#10301c',
    statMod: { top: 3, force: 3, grip: 0.13, turn: 0.12, nitroCharge: -1.1 },
    boostFx: { family: 'sonic', primary: '#24f078', secondary: '#b8ffdf', ring: '#8affc0', label: 'Sayap Badai' },
  },
  {
    id: 'beat_magnum_trf', nameId: 'Deru Merah TRF', nameEn: 'Scarlet Pulse TRF', series: 'Grand Prix',
    shell: 0, paint: 0, rim: 0, archetype: 'aero', cost: 115,
    hex: '#e62936', body: '#f7f7fa', accent: '#e62936', trim: '#1765eb', wheel: '#30e642', canopy: '#1a2033',
    statMod: { top: 5, force: 3, grip: 0.06, turn: 0.04, nitroPower: 3.1 },
    boostFx: { family: 'magnum', primary: '#ff3644', secondary: '#33a3ff', ring: '#ff9ca3', label: 'TRF Turbo Pulse' },
  },
  {
    id: 'buster_sonic', nameId: 'Tebas Zamrud', nameEn: 'Emerald Buster', series: 'Grand Prix',
    shell: 1, paint: 0, rim: 0, archetype: 'saber', cost: 115,
    hex: '#15bd52', body: '#f5f8f6', accent: '#15bd52', trim: '#e82936', wheel: '#ffe31f', canopy: '#122c1d',
    statMod: { top: 4, force: 3, grip: 0.12, turn: 0.1, nitroPower: 2.8 },
    boostFx: { family: 'sonic', primary: '#1ce868', secondary: '#ff4242', ring: '#9effc2', label: 'Tusukan Zamrud' },
  },
  {
    id: 'neo_tridagger_zmc', nameId: 'Neo-Belati ZMC', nameEn: 'Neo-Fang ZMC', series: 'Grand Prix',
    shell: 2, paint: 2, rim: 2, archetype: 'needle', cost: 125,
    hex: '#572b9c', body: '#2c273b', accent: '#6d32c9', trim: '#e84393', wheel: '#c4cdd9', canopy: '#130e21',
    statMod: { top: 5, force: 2, grip: 0.06, turn: 0.08, nitroPower: 3.2 },
    boostFx: { family: 'dark', primary: '#b34dff', secondary: '#ff3d9e', ring: '#e0b3ff', label: 'ZMC Tri-Beam Warp' },
  },
  {
    id: 'gun_bluster_cusco', nameId: 'Badai Samudra', nameEn: 'Ocean Tempest', series: 'Grand Prix',
    shell: 1, paint: 0, rim: 1, archetype: 'aero', cost: 130,
    hex: '#1c6be8', body: '#1a65de', accent: '#f5f8fc', trim: '#ffd026', wheel: '#f5f8fc', canopy: '#11254d',
    statMod: { top: 4, force: 3, grip: 0.09, turn: 0.07, nitroCharge: -1.0 },
    boostFx: { family: 'plasma', primary: '#33a3ff', secondary: '#ffe14d', ring: '#a6dcff', label: 'Arus Plasma Biru' },
  },
  {
    id: 'max_breaker', nameId: 'Pemecah Kilat', nameEn: 'Apex Breaker', series: 'Hyper MAX',
    shell: 2, paint: 0, rim: 1, archetype: 'needle', cost: 140,
    hex: '#92a8c9', body: '#dfe6f0', accent: '#1f6ae6', trim: '#e82938', wheel: '#c4d2e6', canopy: '#142038',
    statMod: { top: 6, force: 2, grip: 0.07, turn: 0.08, nitroPower: 3.3 },
    boostFx: { family: 'plasma', primary: '#4dd2ff', secondary: '#ff3b52', ring: '#ccf2ff', label: 'Break Laser Slash' },
  },
  {
    id: 'great_magnum_r', nameId: 'Rajawali Biru R', nameEn: 'Royal Falcon R', series: 'Hyper MAX',
    shell: 0, paint: 0, rim: 0, archetype: 'aero', cost: 155,
    hex: '#0e5ce6', body: '#f7f9fc', accent: '#0e5ce6', trim: '#ed2434', wheel: '#38eb46', canopy: '#122447',
    statMod: { top: 6, force: 3, grip: 0.08, turn: 0.06, nitroPower: 3.5 },
    boostFx: { family: 'magnum', primary: '#2699ff', secondary: '#ff8a24', ring: '#b8e0ff', label: 'Phoenix Royal Overboost' },
  },
  {
    id: 'great_blastsonic', nameId: 'Rajawali Hijau R', nameEn: 'Aurora Wind R', series: 'Hyper MAX',
    shell: 1, paint: 0, rim: 0, archetype: 'aero', cost: 155,
    hex: '#10bf54', body: '#f5faf7', accent: '#10bf54', trim: '#eb2636', wheel: '#ffeb24', canopy: '#102e1c',
    statMod: { top: 5, force: 3, grip: 0.14, turn: 0.13, nitroCharge: -1.2, nitroPower: 3.2 },
    boostFx: { family: 'sonic', primary: '#24f27a', secondary: '#6ef2ff', ring: '#b0ffd1', label: 'Green Aurora Blast' },
  },
  {
    id:'merapi27', nameId:'Merapi RS', nameEn:'Merapi RS', series:'Nusantara',
    shell:0, paint:0, rim:0, archetype:'sprint', cost:0,
    hex:'#ee3521',body:'#bf190f',accent:'#ffba38',trim:'#111429',wheel:'#eac476',canopy:'#22283f',
    statMod:{top:3,force:1,turn:.04,grip:.03,nitroPower:1},
    boostFx:{ family:'magnum',primary:'#ff4816',secondary:'#ffc021',ring:'#fff4b1',label:'Lahar Merapi' }
  },
]

const LEGACY_SKIN_MAP = {
  red: 'magnum_saber',
  blue: 'victory_magnum',
  gold: 'ray_stinger',
  mint: 'sonic_saber',
  orchid: 'tridagger_x',
  blaze: 'dash_1_emperor',
}

export function getMiniSkin(p) {
  const raw = p?.equippedSkin || ''
  const id = LEGACY_SKIN_MAP[raw] || raw
  return MINI_SKINS.find((s) => s.id === id) || MINI_SKINS[p?.shell % MINI_SKINS.length] || MINI_SKINS[0]
}

export const color = (p) => {
  if (p?.equippedSkin) {
    const sk = getMiniSkin(p)
    if (sk) return sk.hex
  }
  return [paints[p.shell % paints.length], '#18c8a3', '#bc53ec', '#ff772c'][p.paint] || '#1c6be8'
}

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
    diff: (seed % 2) + 1,
    laps: 3,
    rewardCoins: 65,
    rewardStars: 3,
  }
}

export function stats(p) {
  const upE = p.upEngine || 0
  const upG = p.upGrip || 0
  const upN = p.upNitro || 0
  const mod = !p.tour ? getMiniSkin(p)?.statMod || {} : {}
  const top = 89 + [0, -9, 6][p.motor] + [0, 6, -8][p.gear] + [0, -3, 3][p.tire] - p.pad + upE * 3.2 + (mod.top || 0)
  const force = 13 + [0, 3, -2][p.motor] + [0, -2, 3][p.gear] + [0, 1, -1][p.frame] - 0.5 * p.roller + upE * 0.9 + (mod.force || 0)
  return {
    top,
    force,
    grip: ([1, 1.19, 0.87][p.tire] * [1, 0.94, 1.1][p.frame]) * (1 + upG * 0.06 + (mod.grip || 0)),
    turn: [1, 1.18, 0.87][p.frame] * (1 + upG * 0.04 + (mod.turn || 0)),
    brake: 24 + 7 * p.pad,
    wall: p.roller ? 0.82 : 0.65,
    nitroCharge: Math.max(4.5, 10 - upN * 1.35 + (mod.nitroCharge || 0)),
    nitroPower: 15 + upN * 2.2 + (mod.nitroPower || 0),
  }
}

const key = 'gnw:mini4wd:2'
export function load(quality = 'mid', minimal = false, storage = key) {
  const defaults = {
    ...stock,
    level: 0,
    ai27: 1, laps27: 0,
    auto: 0,
    sensitivity: 1,
    mute: 0,
    motion: +minimal,
    quality: Math.max(0, ['low', 'mid', 'high'].indexOf(quality)),
    touch: 0,
    mode: 'campaign',
    campaignLevel: 1,
    unlockedLevel: 1,
    stars: {},
    coins: 80,
    endlessMap: 0,
    endlessBestLaps: 0,
    dailyDone: '',
    ownedSkins: ['merapi27', 'magnum_saber', 'sonic_saber', 'dash_1_emperor', 'oranye-klasik'],
    equippedSkin: storage === key ? 'merapi27' : '',
    upEngine: 0,
    upGrip: 0,
    upNitro: 0,
    hubTab: 'levels',
  }
  const counts = { level: storage===key?4:3, ai27:4, laps27:100, sensitivity: 3, quality: 3, endlessMap: MAPS.length, upEngine: 4, upGrip: 4, upNitro: 4 }
  let data = {}
  try {
    data = JSON.parse(records.getItem(storage)) || {}
  } catch {}
  for (const k in defaults) {
    const v = data[k]
    if (k === 'stars' && v && typeof v === 'object') {
      defaults.stars = v
    } else if (k === 'ownedSkins' && Array.isArray(v)) {
      const mapped = v.map((id) => LEGACY_SKIN_MAP[id] || id)
      defaults.ownedSkins = Array.from(new Set([...defaults.ownedSkins, ...mapped]))
    } else if (['mode', 'dailyDone', 'equippedSkin', 'hubTab'].includes(k) && typeof v === 'string') {
      defaults[k] = k === 'equippedSkin' ? LEGACY_SKIN_MAP[v] || v : v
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
    records.setItem(p.tour?.key || key, JSON.stringify(clean))
  } catch {}
}
