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
export function stats(p) {
  const top = 89 + [0, -9, 6][p.motor] + [0, 6, -8][p.gear] + [0, -3, 3][p.tire] - p.pad
  const force = 13 + [0, 3, -2][p.motor] + [0, -2, 3][p.gear] + [0, 1, -1][p.frame] - 0.5 * p.roller
  return {
    top,
    force,
    grip: [1, 1.19, 0.87][p.tire] * [1, 0.94, 1.1][p.frame],
    turn: [1, 1.18, 0.87][p.frame],
    brake: 24 + 7 * p.pad,
    wall: p.roller ? 0.82 : 0.65,
  }
}
const key = 'gnw:mini4wd:1'
export function load(quality = 'mid', minimal = false, storage = key) {
  const defaults = {
    ...stock,
    level: 0,
    auto: 0,
    sensitivity: 1,
    mute: 0,
    motion: +minimal,
    quality: ['low', 'mid', 'high'].indexOf(quality),
    touch: 0,
  }
  const counts = { level: 3, sensitivity: 3, quality: 3 }
  let data = {}
  try {
    data = JSON.parse(localStorage.getItem(storage)) || {}
  } catch {}
  for (const k in defaults) {
    const v = data[k]
    if (Number.isInteger(v) && v >= 0 && v < (parts[k]?.[1].length || counts[k] || 2)) defaults[k] = v
  }
  defaults.bests = levels.map((_, i) =>
    Array.isArray(data.bests?.[i])
      ? data.bests[i].filter((t) => Number.isFinite(t) && t > 0).slice(0, 5)
      : [],
  )
  return defaults
}
export function save(p) {
  try {
    localStorage.setItem(p.tour?.key || key, JSON.stringify(p))
  } catch {}
}
