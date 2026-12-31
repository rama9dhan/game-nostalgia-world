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

const {bonfire}=await import('../src/fire.js')
globalThis.document={createElement:()=>({dataset:{},append(){},setAttribute(){},remove(){}})}
const scene=new T.Scene(),actors=new T.Group()
scene.add(actors)
const fx=bonfire(scene,actors,document.createElement(),{free:()=>true},[],()=>[])
const avatar=playerActor(scene,{}),control=playerActor(scene,{})
const wrist=new T.Vector3(),other=new T.Vector3(),last=new T.Vector3()
const read=(a,n,v)=>a.root.worldToLocal(a.joints[n].bone.getWorldPosition(v))
const dt=1/60
let t=0,checked=0,maxDelta=0,maxStep=0
for (const mode of ['flame','water','ice']){
 fx.select(mode)
 for(const speed of [0,2.74,5.2]){
  for(let i=0;i<60;i++){
   const state={speed}
   fx.near(0,0,0)
   fx.pose(t,dt,state)
   avatar.animate(t,dt,speed,0,state)
   control.animate(t,dt,speed,0,{speed})
   fx.tick(t,avatar,true,'clear',false)
   assert.equal(state.torch,undefined)
   for(const part of ['LeftHand','RightHand','RightForeArm','RightShoulder']){
    const err=read(avatar,part,wrist).distanceTo(read(control,part,other))
    maxDelta=Math.max(err,maxDelta)
    assert.ok(err<1e-7)
   }
   t+=dt;checked++
  }
 }
}
console.log('Frames comparing idle, walk and run for all three elements:',checked,'max difference',maxDelta)
const frame=()=>{
 const s={}
 fx.near(0,0,0);fx.pose(t,dt,s);avatar.animate(t,dt,0,0,s);fx.tick(t,avatar,true,'clear',false);t+=dt
 read(avatar,'RightHand',wrist)
}
for(let i=0;i<48;i++)frame()
for(const mode of ['flame','water','ice']){
 fx.select(mode)
 for(const hold of [0,32]){
  frame()
  last.copy(wrist)
  assert.ok(fx.beginAim('KeyE'))
  for(let i=0;i<hold+80;i++){
   if(i===hold){
    if(hold)assert.ok(wrist.z>.21)
    assert.ok(fx.endAim('KeyE'));fx.shoot()
   }
   frame()
   maxStep=Math.max(maxStep,last.distanceTo(wrist))
   last.copy(wrist)
   if(i===hold+13)assert.ok(wrist.z>.21)
  }
  assert.ok(fx.on&&fx.stats().strength===0&&Math.abs(wrist.z)<.07)
 }
}
console.log('Largest wrist displacement per frame at 60 Hz:',maxStep)
assert.ok(maxStep<.083)
fx.dispose()

