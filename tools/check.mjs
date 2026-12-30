import { games,quickGames } from '../src/registry.js'
import fs from 'node:fs'
if(quickGames.length!==28||new Set(quickGames.map(g=>g.id)).size!==28)throw Error('Quick Play')
if(quickGames.some(g=>['bajaj','metro'].includes(g.id)))throw Error('Removed game in launcher')
for(const [name,limit] of [['player',2500000],['deer',500000],['duck',500000],['coral',400000],['hibiscus',400000]]){
 const file=fs.readFileSync('public/models/'+name+'.glb')
 const meta=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
 if(file.length>=limit||(['player','deer','duck'].includes(name)&&!meta.skins?.length)||!meta.extensionsRequired.includes('EXT_meshopt_compression')||meta.images.some(i=>i.mimeType!=='image/webp'))throw Error(name)
 if(name==='player'&&meta.skins[0].joints.length!==22)throw Error(name+' skeleton')
 if(name==='player'&&!['Walking','Running','Idle'].every(n=>meta.animations.some(a=>a.name===n)))throw Error(name+' clips')
}
for (const g of quickGames) fs.accessSync('public'+g.img)
for (const f of ['hills-day.webp','leaf.webp','surfaces.webp','audio/pletokan-bgm.mp3']) fs.accessSync('public/'+f)
for(const f of ['src/pletokan/music0.js','src/pletokan/music1.js'])if(fs.existsSync(f))throw Error('Embedded arena audio')
console.log('Quick Play 28/28, static art, arena audio and legacy scripts available')
for (const g of games)
  for (const f of [g.img, '/legacy/js/games/' + g.id + '.js']) fs.accessSync('public' + f)
