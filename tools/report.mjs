import { games, zones } from '../src/registry.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = (k) => JSON.parse(fs.readFileSync('evidence/' + k + '.json'))
const resources = read('resources').out
const flows = read('flows')
const skins = {
  karung: 'sacks and costumes',
  kelereng: 'shooter',
  congklak: 'seeds',
  air: 'case',
  kaleng: 'ball',
  karambol: 'striker',
  layangan: 'kite',
  gasing: 'top',
  bebek: 'gun',
  hockey: 'theme',
  gelang: 'ring',
  botol: 'rod',
  buaya: 'mallet',
  tutup: 'disc',
  wadah: 'ball',
}
let audit = '',
  qa = ''
assert.equal(flows.length, 48)
for (const g of games) {
  const [q, w] = ['quick', 'world'].map((p) => flows.find((r) => r.path === p && r.id === g.id))
  for (const r of [q, w]) {
    assert(r.returned && !r.failure && !r.errors && r.action && r.menu === g.menu && r.view === g.view)
  }
  assert.equal(w.at.zone, g.zone)
  const deps = q.engines.filter((id) => id !== g.id).join(', ') || '—'
  const engine = ['gimbot', 'beyblade', 'gearclash', 'billiard', 'catur', 'sos', 'ulartangga'].includes(
    g.id,
  )
    ? 'V14'
    : 'classic'
  const feature = g.duo
    ? ['karambol', 'domino', 'remi', 'ulartangga'].includes(g.id)
      ? '2–4P'
      : '2P'
    : 'solo'
  audit += `| ${g.id} | ${g.menu} → ${g.view} | ${deps} | LDE, ${feature}, ${skins[g.id] || 'skins'} | card → ${engine} | H | S | F | 2/2 |\n`
  const extra = [
    q.tutorial ? 'guide skipped' : '',
    resources.some((r) => r.id === g.id && r.count) ? 'shop' : '',
    ['karung', 'kelereng'].includes(g.id) ? '2P picker' : '',
  ]
    .filter(Boolean)
    .join(', ')
  qa += `| ${g.title[0]} | Pass | ${zones.find((z) => z.id === g.zone).title[0]} · Pass | ${q.action} | ${w.at.x}, ${w.at.z} | ${extra} |\n`
}
for (const [name, rows] of [
  ['LEGACY_INTEGRATION', audit],
  ['QA_REPORT', qa],
]) {
  const file = name + '.md',
    s = fs.readFileSync(file, 'utf8')
  fs.writeFileSync(
    file,
    s.split('<!-- rows -->')[0] + '<!-- rows -->\n' + rows + '<!-- end -->' + s.split('<!-- end -->')[1],
  )
}
