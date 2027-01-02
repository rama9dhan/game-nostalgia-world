import assert from 'node:assert/strict'
import {readFileSync, readdirSync, existsSync} from 'node:fs'
const files = readdirSync('public/models',{recursive:true}).filter(s=>s.endsWith('.glb'))
assert.equal(files.length,53)
for(const name of ['arcadeseat','bloom','sunflowers','tembikar','turtle','ray','crab','fanpalm','coconut','garden','sapu','telepon','idol','regal','butterfly','chromis']){
 const data=readFileSync('public/models/'+name+'.glb')
 assert.equal(data.toString('ascii',0,4),'glTF')
 assert.equal(data.readUInt32LE(8),data.byteLength)
 const jsonEnd=20+data.readUInt32LE(12)
 const gltf=JSON.parse(data.toString('utf8',20,jsonEnd))
 for(const key of ['EXT_meshopt_compression','EXT_texture_webp'])assert.ok(gltf.extensionsRequired.includes(key),name+' '+key)
 assert.ok(gltf.bufferViews.some(b=>b.extensions?.EXT_meshopt_compression))
 assert.ok(gltf.images.length>0)
 for(const tex of gltf.images){
  assert.equal(tex.mimeType,'image/webp')
  const info=gltf.bufferViews[tex.bufferView], p=jsonEnd+8+(info.byteOffset||0)
  assert.equal(data.toString('ascii',p+8,p+12),'WEBP')
 }
 assert.ok(gltf.meshes.length&&data.length<300000)
 console.log(name, data.length, 'bytes',gltf.meshes.length,'meshes',gltf.images.length,'WebP')
}
for(const f of ['src/pixel-world.js','src/pencil/hobby.js'])assert.ok(!existsSync(f))
console.log(files.length,'GLBs including 16 V24–V26 Meshopt models')

