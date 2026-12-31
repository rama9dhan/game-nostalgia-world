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
const p=new T.Vector3(),attr=mesh.geometry.attributes.position,foot=[],pants=[]
for(let j=0;j<attr.count;j++){
 if(attr.getY(j)<.036)foot.push(j)
 if(attr.getY(j)>.41&&attr.getY(j)<.68&&Math.abs(attr.getX(j))<.13)pants.push(j)
}
function pose(f){
 player.root.position.set(0,0,0)
 player.animate(f.age,1/60,0,0,{flight:f})
 parent.updateMatrixWorld(true);mesh.skeleton.update()
}
const hips=player.joints.Hips.bone
const f={age:0,weight:0,lean:0,lag:0,bank:0,press:0}
let lo=3,hi=-1
for(let i=0;i<65;i++){
 f.age=i/180
 f.press=Math.sin(T.MathUtils.smoothstep(f.age,0,.51)*Math.PI)
 pose(f)
 let y=[1,1]
 for(const j of foot){
  const side=attr.getX(j)>0?0:1
  mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld)
  y[side]=Math.min(y[side],p.y)
 }
 lo=Math.min(lo,...y);hi=Math.max(hi,...y)
 if(i%22===0)console.log('copter',i,y,hips.getWorldPosition(p).toArray())
}
f.broom=new T.Group();parent.add(f.broom);f.pitch=0;f.straddle=1;f.errors=[0,0];f.press=0
let worst=0
for(let i=0;i<90;i++){
 f.age+=1/60;f.weight=1;f.lean=1.3*i/89;f.lag=f.lean;f.pitch=.27*Math.sin(i*.08)
 f.broom.rotation.set(f.pitch,i*.1,Math.sin(i*.24)*.51,'YXZ')
 f.broom.position.set(0,.56,0);pose(f)
 let low=1
 for(const j of pants){
   f.broom.worldToLocal(mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld))
   if(Math.abs(p.x)<.024&&Math.abs(p.z)<.11)low=Math.min(low,p.y)
 }
 assert.ok(low>.021&&low<.032,'broom saddle surface '+low)
 if(i%29===0)console.log('broom',i,f.errors,f.seatError,low)
 worst=Math.max(worst,...f.errors)
 assert.ok(f.seatError<1e-5)
}
console.log({lo,hi,worst})
assert.ok(worst<.003&&lo>-.005&&hi<.007)

