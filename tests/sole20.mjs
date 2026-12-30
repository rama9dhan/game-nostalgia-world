// Sweep each steering joint using the supplied player mesh, skeleton and
// animation clips. Ignore images only in this Node test.
import './stub.mjs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
globalThis.window=globalThis

GLTFLoader.prototype.loadAsync=async function(path){
 const b=await readFile(new URL('../public'+path,import.meta.url)),l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l));j.materials=j.materials.map(()=>({}));b.write(JSON.stringify(j).padEnd(l),20)
 const gltf=await this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 gltf.scene.getObjectByName('Mesh_0').material.map=new T.Texture()
 return gltf
}
const {playerActor,preloadPlayer}=await import('../src/player.js')
await preloadPlayer()
const parent=new T.Group(),p=playerActor(parent,{}),deck=new T.Group()
parent.add(deck)
const board={deck,errors:[0,0],push:1,turn:0},mesh=p.root.getObjectByName('Mesh_0')
const v=new T.Vector3(),feet=[]
const attr=mesh.geometry.attributes.position
for(let i=0;i<attr.count;i++)if(attr.getY(i)<.125)feet.push(i)
let worst=0,under=0,ground=0
for(let i=0;i<=180;i++){
 const phase=(i%61)/60
 board.phase=phase
 board.turn=2.59*Math.sin(i*.072)
 deck.rotation.set(0,i/36,-board.turn*.023,'YXZ')
 deck.position.y=.003*Math.abs(board.turn)
 p.root.position.set(0,0,0)
 p.animate(i/60,1/60,4,deck.rotation.y,{skate:1,kickOff:Math.sin(Math.PI*phase)**2,carve:board.turn,board})
 parent.updateMatrixWorld(true)
 let low=1
 for(const id of feet){
   mesh.getVertexPosition(id,v);mesh.localToWorld(v);ground=Math.min(ground,v.y)
   deck.worldToLocal(v)
   if(Math.abs(v.x)<.144&&Math.abs(v.z)<.438)low=Math.min(low,v.y-.117-1.81*Math.max(0,Math.abs(v.z)-.31)**2)
 }
 under=Math.min(under,low)
 worst=Math.max(worst,...board.errors)
 if(i<61&&i%5===0)console.log(i,low.toFixed(5),...board.errors.map(x=>x.toFixed(4)))
}
console.log({worst,under,ground,vertices:feet.length})
assert.ok(feet.length>10&&under>=-.0001&&worst<.003&&ground>-.002)
