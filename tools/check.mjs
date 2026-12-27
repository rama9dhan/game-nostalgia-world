import { games,quickGames } from '../src/registry.js'
import fs from 'node:fs'
if(quickGames.length!==30||new Set(quickGames.map(g=>g.id)).size!==30)throw Error('Quick Play')
for (const g of quickGames) fs.accessSync('public'+g.img)
for (const f of ['hills-day.webp','leaf.webp','surfaces.webp','audio/pletokan-bgm.mp3']) fs.accessSync('public/'+f)
for(const f of ['src/pletokan/music0.js','src/pletokan/music1.js'])if(fs.existsSync(f))throw Error('Embedded arena audio')
console.log('Quick Play 30/30, static art, arena audio and legacy scripts available')
for (const g of games)
  for (const f of [g.img, '/legacy/js/games/' + g.id + '.js']) fs.accessSync('public' + f)
