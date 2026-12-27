import '../tests/stub.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {bicycle} from '../src/bicycle.js'
import {cradle} from '../src/cradle.js'
const bytes=await readFile(new URL('../public/models/player.glb',import.meta.url))
const size=bytes.readUInt32LE(12)
const json=JSON.parse(bytes.subarray(20,20+size))
json.materials=json.materials.map(()=>({}))
bytes.write(JSON.stringify(json).padEnd(size),20)
const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const actors=new T.Scene(),root=new T.Group(),joints={}
actors.add(root)
root.add(scene)
const bike=bicycle(actors,(x,z)=>.21*z,()=>true)
bike.set(true)
actors.updateMatrixWorld(true)
root.traverse(b=>{if(b.isBone)joints[b.name.replace('mixamorig','')]={bone:b}})
const rig=cradle(root,joints)
const mixer=new T.AnimationMixer(scene)
mixer.clipAction(animations.find(c=>c.name==='Idle')).play()
const hip=new T.Vector3(),knee=new T.Vector3(),foot=new T.Vector3(),front=new T.Vector3()
let max=0,min=1,clear=1,frames=0
const pedals=[new T.Vector3(),new T.Vector3()]
for(const steer of [-.35,-.18,0,.18,.35]){
 for(let phase=0;phase<360;phase+=2){
  rig.restore()
  mixer.update(1/60)
  root.position.set(0,0,0)
  Object.assign(bike,{crankAngle:phase*Math.PI/180,steer,bank:-steer*.48,speed:4.5,powering:true})
  bike.place(0,0,phase*Math.PI/90)
  rig.update({cycle:bike},1/60,0)
  root.updateMatrixWorld(true)
  max=Math.max(max,bike.seatError,...bike.errors)
  for(const [i,side] of ['Left','Right'].entries()){
   for(const [joint,point] of [['UpLeg',hip],['Leg',knee],['Foot',foot]]){
    bike.frame.worldToLocal(joints[side+joint].bone.getWorldPosition(point))
   }
   // Verify knee direction in the moving frame and lateral clearance from the top tube.
   min=Math.min(min,knee.z-front.lerpVectors(hip,foot,.5).z)
   clear=Math.min(clear,Math.abs(knee.x)-.022)
   bike.frame.worldToLocal(bike.pedals[i].getWorldPosition(pedals[i]))
  }
  assert(Math.abs(pedals[0].y+pedals[1].y-.57)<1e-5)
  assert(Math.abs(pedals[0].z+pedals[1].z+.068)<1e-5)
  frames++
 }
}
console.log({frames,maxAnchorError:max,minForwardKnee:min,minKneeAxisToTube:clear})
assert(max<.001&&min>0&&clear>.055)
