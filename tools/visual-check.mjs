import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const glyph=/[\u2190-\u21ff\u2300-\u23ff\u25a0-\u27ff\uFE0F\u{1F000}-\u{1FAFF}]/u
let count=0
for(const dir of ['src','public/legacy'])for(const f of readdirSync(dir,{recursive:true})){
 if(!/\.(js|css|html|json)$/.test(f))continue
 const code=read(dir+'/'+f)
 assert.ok(!glyph.test(code),'Unexpected pictograph '+f)
 count++
}
const camera=read('src/camera.js'),world=read('src/world.js')
assert.doesNotMatch(camera,/shoulderOffset|escapeDir|escapeAngles|rotateZ\(/)
assert.doesNotMatch(read('src/cinema.js'),/sign\(root|approach\s*=/)
assert.doesNotMatch(read('src/land.js'),/leaves\.add\(a,\s*\.184/)
const clips=world.split('\n').filter(l=>l.includes('player.animate('))
assert.ok(clips.length>=8&&clips.every(l=>l.includes('night:curNight')||l.includes('facing,state')||l.includes('yaw,state')&&world.includes("const state={flight:f,mood:'happy',night:curNight}")))
const files=readdirSync('public/models',{recursive:true}).filter(f=>f.endsWith('.glb'))
assert.equal(files.length,50)
console.log(count,'source and legacy UI files checked,',files.length,'models,',clips.length,'player updates')
