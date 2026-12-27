import { games,quickGames } from '../src/registry.js'
import fs from 'node:fs'
if(quickGames.length!==29||new Set(quickGames.map(g=>g.id)).size!==29)throw Error('Quick Play')
for (const g of quickGames) fs.accessSync('public'+g.img)
for (const f of ['awan','gaya-melati','gaya-cinema']) fs.accessSync('public/'+f+'.webp')
for (const g of games)
  for (const f of [g.img, '/legacy/js/games/' + g.id + '.js']) fs.accessSync('public' + f)
