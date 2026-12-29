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
for(let type of ['bar','bajaj','boat','sea','torch','phone']){
 const parent=new T.Group(),p=playerActor(parent,{}),h=new T.Group()
 parent.add(h)
 if(type==='bajaj'){
  parent.scale.setScalar(1.46)
  p.root.position.set(0,.182,-.287);p.root.rotation.y=Math.PI;p.root.scale.setScalar(.96)
 } else if(type==='boat'){
  p.root.position.set(0,.045,-.336);p.root.scale.setScalar(1.19);h.position.set(0,1.091,.111)
 } else if(type==='sea'){
  p.root.position.set(0,.005,-.251);h.scale.setScalar(.8);h.position.set(0,1.091*.8,.111*.8)
 } else if(type==='bar'){p.root.position.set(0,-.016,-.201)}
 let worst=0,worstSide=0,worstTurn=0
 for(let i=0;i<301;i++){
  const t=i/60,turn=Math.sin(t*3)
  const state={sit:true,handle:h}
  if(type==='bajaj'){
   h.rotation.y=Math.PI-.255*turn;h.position.set(.09*Math.sin(-.255*turn),1.077,-.572+.09*Math.cos(.255*turn))
   p.root.rotation.z=turn*.065
   state.bajaj=true;state.drive={turn}
  }else if(type==='bar')state.wheel=true
  else if(type==='boat'){p.root.rotation.set(.05,0,0);h.rotation.z=.245*turn;state.drive={turn}}
  else if(type==='sea'){
   h.rotation.z=.24*turn;state.water='boat';state.lean=.2*turn;state.depth=1;state.stroke=0
   const rot=new T.Quaternion().setFromEuler(new T.Euler(.026*Math.sin(t),t,.2*turn+.038*Math.cos(2*t),'YXZ'))
   state.hull={quaternion:rot}
   p.root.position.set(0,.005,-.251).applyQuaternion(rot)
   h.position.set(0,.8*1.091,.8*.111).applyQuaternion(rot)
   h.rotation.set(0,0,.24*turn)
   h.quaternion.premultiply(rot)
  }
  else if(type==='torch'){state.handle=null;state.sit=false;state.torch=true}
  else if(type==='phone'){state.handle=null;state.sit=false;state.phone=true}
  p.animate(t,i?.016:.6,type==='torch'?4:0,type==='bajaj'?Math.PI:0,state)
  const contacts=p.root.userData.handContact
  assert.equal(contacts.filter(Number.isFinite).length,type==='torch'?1:2)
  contacts.forEach((d,s)=>{if(d>worst){worst=d;worstSide=s;worstTurn=turn}})
 }
 console.log(type,'301 poses, max error (mm)',(worst*1000).toFixed(5))
 assert(worst<.0005,type+' contact, hand '+worstSide+' at steering '+worstTurn)
 p.dispose()
}

