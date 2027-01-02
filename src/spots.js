// The object anchor is often inside a collider. Use the same walkable point
// for navigation, marker placement and proximity, including the longer Bajaj.
export function approach(o) {
  if(o.kind==='pet'||o.kind==='cat')return .56
  if(o.kind==='ride')return .58
  if (o.kind) return 1
  if(o.id==='pletokan')return 1.88
  if(o.id==='kelereng')return 1.97
  if(o.id==='gasing')return 1.83
  if (o.id === 'layangan') return 1.04
  return 1.36
}

export function reach(o, x, z) {
  const dx = x - o.x, dz = z - o.z
  const direct = Math.hypot(dx, dz)
  if (o.kind || o.name) return direct
  return Math.min(direct, Math.hypot(dx, dz - approach(o)) + 0.64)
}

export function canPlayAt(o, x, z, free) {
  if (reach(o, x, z) > 2.14) return false
  const dx = o.x - x, dz = o.z + approach(o) - z
  // Test the path to the front of the table, not through the table itself.
  const n = Math.ceil(Math.hypot(dx, dz) / 0.16)
  for (let i = 1; i <= n; ++i)
    if (!free(x + dx * i / n, z + dz * i / n)) return false
  return true
}
