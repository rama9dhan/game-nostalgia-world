import * as T from 'three'
import {doorPair} from './bajaj-doors.js'
import { chassis } from './bicycle.js'
import { group,pole } from './art.js'
import { loadRaceModel,raceRig } from './pencil/race-model.js'
export function bajaj(parent,floorY,free){
 const frame=group(parent),shell=group(frame),fork=group(frame,0,0,.56),rear=group(frame,0,.269,-.72),front=group(fork,0,.269,.29)
 frame.userData.environment=true
 shell.rotation.y=Math.PI
 const grips=[],pedals=[]
 for(const s of [1,-1]){
  grips.push(group(fork,s*.226,1.037,-.174))
  pedals.push(group(frame,s*.154,.337,.428))
  pole(fork,0x30232a,[.16*s,1.037,-.174],[.294*s,1.037,-.174],.05)
 }
 pole(fork,0x8895a2,[-.296,1.037,-.174],[.296,1.037,-.174],.023)
 const cab=chassis(parent,floorY,free,{frame,fork,rear,front,grips,pedals,R:.269,half:.786,motor:true})
 cab.id='bajaj';cab.seat.set(0,.766,.112)
cab.doors=doorPair(frame);cab.open=0
 let rig
 loadRaceModel(true).then(asset=>{
  if(!asset)return
  rig=raceRig(asset,shell,shell,{},'')
  shell.traverse(o=>{o.layers.mask=parent.layers.mask;o.castShadow=o.receiveShadow=true})
  cab.hubs=rig.wheels;cab.loaded=true;cab.onModel?.(shell)
 }).catch(()=>{})
 cab.sync=()=>{
  if(!rig)return
  for(let i=0;i<rig.wheels.length;i++)rig.wheels[i].rotation.x=-cab.roll
  rig.fork.rotation.y=cab.steer
  if(rig.bar)rig.bar.rotation.y=cab.steer
 }
 return cab
}
