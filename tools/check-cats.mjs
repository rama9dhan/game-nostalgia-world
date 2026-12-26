import { readFile,readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Box3, AnimationMixer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
const url = new URL('../public/models/cats/',import.meta.url)
const files=(await readdir(url)).filter(n=>n.endsWith('.glb'))
assert.equal(files.length,5)
for (const name of files){
 const data=await readFile(new URL(name,url))
 assert(data.length<700000)
 const size=data.readUInt32LE(12)
 const doc=JSON.parse(data.subarray(20,20+size))
 for (const ext of ['EXT_meshopt_compression','EXT_texture_webp']) assert(doc.extensionsRequired.includes(ext))
 for(const image of doc.images){
   assert.equal(image.mimeType,'image/webp')
   const view=doc.bufferViews[image.bufferView]
   const imageData=data.subarray(28+size+(view.byteOffset||0))
   assert.equal(imageData.toString('ascii',8,16),'WEBPVP8 ')
   for (const offset of [26,28]) assert((imageData.readUInt16LE(offset)&16383)<=1024)
 }
 doc.materials=[{}]
 data.write(JSON.stringify(doc).padEnd(size),20)
 const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 const box=new Box3().setFromObject(scene,true)
 assert(Math.abs(box.min.y)<.0001 && Math.abs(box.max.y-.35)<.0001)
 const mixer=new AnimationMixer(scene)
 assert.deepEqual(animations.map(a=>a.name).sort(),['Carry','Idle','Walking'])
 for(const a of animations){
  mixer.stopAllAction()
  mixer.clipAction(a).play()
  for(let j=0;j<16;j++){
   mixer.setTime(a.duration*j/16)
   scene.updateMatrixWorld(true)
   box.setFromObject(scene,true)
   assert(box.min.y>-.02 && box.max.y<.45 && box.max.y>.26)
  }
 }
 console.log(name,data.length,'bytes, Y=0, 0.35m, WebP, Meshopt, Idle / Walking / Carry OK')
}
