import { games } from '../src/registry.js'
import fs from 'node:fs'
for (const g of games)
  for (const f of [g.img, '/legacy/js/games/' + g.id + '.js']) fs.accessSync('public' + f)
