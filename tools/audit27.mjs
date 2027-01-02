import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {race,tick} from '../src/pencil/race.js'
import {load,levels,save} from '../src/pencil/setup.js'
import {beach,relief27} from '../src/island.js'
const p=load(), times=[]
assert.equal(levels.length,4)
assert.equal(p.equippedSkin,'merapi27')
for(let i=0;i<levels.length;i++){
  const r=race({...p,ai27:i,laps27:1})
  assert.equal(r.level,i)
  assert.equal(r.targetLaps,1)
  for(let j=0;j<11000 && !r.cars.every(c=>c.finish);j++)tick(r)
  const bots=r.cars.slice(1)
  assert.ok(bots.every(c=>Number.isFinite(c.finish)&&c.finish>0&&c.laps.length===1))
  times.push(bots.reduce((s,c)=>s+c.finish,0)/bots.length)
  console.log(levels[i],times.at(-1).toFixed(2))
}
assert.ok(times.slice(1).every((v,i)=>v<times[i]))
p.laps27=99;p.ai27=3;save(p)
assert.equal(race(p).targetLaps,99)
assert.equal(race({...p,mode:'endless'}).targetLaps,Infinity)
assert.notEqual(race({...p,tour:{}}).targetLaps,99)
let slope=0
for(let x=-31;x<50;x+=.3)for(let z=-19;z<46;z+=.3){
  const d=beach(x,z)
  assert.ok(Number.isFinite(d))
  const h=relief27(x,z)
  slope=Math.max(slope,Math.hypot(h-relief27(x+.01,z),h-relief27(x,z+.01))/.01)
}
console.log('Peak grade',slope.toFixed(4))
assert.ok(slope<.25)
for(const name of ['mini27','vespa_biru','coconut','fanpalm',...['Bed_Single','Bookshelf','Light_Desk','furniture-kit__desk','furniture-kit__computerScreen','bird','butterfly','mini-arcade__air-hockey','mini-arcade__arcade-machine','mini-skate__skateboard'].map(f=>'village/'+f)]){
  const b=readFileSync('public/models/'+name+'.glb')
  const g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  assert.ok(g.bufferViews.some(v=>v.extensions?.EXT_meshopt_compression),name)
  assert.ok(g.images.length&&g.images.every(m=>m.mimeType==='image/webp'),name)
  if(!['coconut','fanpalm'].includes(name))assert.ok(g.materials.some(m=>m.normalTexture&&m.pbrMetallicRoughness.metallicRoughnessTexture),name)
  if(name==='vespa_biru'){
    const tris=g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+g.accessors[p.indices].count/3,0)
    assert.ok(tris>8000&&tris<10000)
  }
}
for(const n of ['Houseplant_3','Chair_2'])assert.equal(existsSync('public/models/village/'+n+'.glb'),false)
console.log('V27 checks passed')
