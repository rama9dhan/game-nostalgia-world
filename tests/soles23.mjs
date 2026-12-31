import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import assert from 'node:assert/strict'
const fake=new Proxy({}, {get(){return ()=>fake}})
globalThis.document={createElement:()=>fake}
globalThis.window={devicePixelRatio:1}
globalThis.self=globalThis
const b=readFileSync('public/models/player.glb'),end=b.readUInt32LE(12)+20
const gltf=JSON.parse(b.subarray(20,end))
assert.equal(gltf.skins[0].joints.length,22)
assert.equal(gltf.animations.flatMap(a=>a.channels).length,132)
assert.ok(gltf.images.every(i=>i.mimeType==='image/webp'))
gltf.images=[];gltf.textures=[];gltf.materials=[{}]
gltf.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(end+8).toString('base64')
globalThis.ProgressEvent??=class{}
const asset=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(JSON.stringify(gltf),'')
asset.scene.traverse(o=>{if(o.isMesh)o.material.map=new T.Texture()})
GLTFLoader.prototype.loadAsync=async()=>asset
const {playerActor,preloadPlayer}=await import('../src/player.js')
await preloadPlayer()
const parent=new T.Group(),player=playerActor(parent,{}),mesh=player.root.getObjectByName('Mesh_0')
const deck=new T.Group(),board={deck,top:.120,push:0,phase:0,turn:0,errors:[0,0]}
parent.add(deck)
const p=new T.Vector3(),inv=new T.Matrix4(),feet=[]
const {position}=mesh.geometry.attributes
for(let j=0;j<position.count;j++)if(position.getY(j)<.036)feet.push(j)
let high=-10,low=10,ground=10,bad=10
for(let k=0;k<=100;k++){
 const phase=k/100,push=k>0&&k<100?1:0
 board.phase=phase;board.push=push
 board.turn=2.6*Math.sin(phase*2*Math.PI)
 deck.rotation.set(0,1.18,-board.turn*.023,'YXZ')
 player.root.position.set(0,0,0)
 player.animate(k/60,1/60,3,1.18,{skate:1,board,kickOff:push*Math.sin(Math.PI*phase)**2,carve:board.turn})
 parent.updateMatrixWorld(true)
 mesh.skeleton.update()
 inv.copy(deck.matrixWorld).invert().multiply(mesh.matrixWorld)
 let y=[1,1],edge=10
 for(const j of feet){
  const side=position.getX(j)>0?0:1
  mesh.getVertexPosition(j,p).applyMatrix4(inv)
  y[side]=Math.min(y[side],p.y)
  if(Math.abs(p.x)<.143&&Math.abs(p.z)<.344)edge=Math.min(edge,p.y)
 }
 if(k%10===0)console.log(k,y.map(x=>x.toFixed(4)),edge.toFixed(4),board.errors.map(n=>n.toFixed(3)))
 high=Math.max(high,y[1],push?-10:y[0]);low=Math.min(low,y[1],push?10:y[0])
 ground=Math.min(ground,...y);bad=Math.min(bad,edge)
}
console.log({low,high,ground,bad})
assert.ok(low>=.1205&&high<.123&&bad>=.1205&&ground>0)