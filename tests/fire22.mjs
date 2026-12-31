import assert from 'node:assert/strict'
import * as T from 'three'
import {bonfire} from '../src/fire.js'
globalThis.document={createElement:()=>({dataset:{},append(){},setAttribute(){},remove(){}})}
const flight={id:'flying',bird:true,air:true,x:0,z:1,rig:{root:new T.Group()}}
const deer={model:true,x:41,z:4.84,panic:0}
const scene=new T.Scene(),actors=new T.Group(),sites=[]
scene.add(actors)
const fire=bonfire(scene,actors,document.createElement(),{free:()=>true},sites,()=>[flight,deer])
fire.select('ice')
for(let i=0;i<40;i++){fire.near(0,0,0);fire.shoot()}
assert.equal(fire.stats().frozen,1)
assert.ok(!flight.frozen)
for(let i=0;i<40;i++){fire.near(i*1.2,0,0);fire.shoot()}
assert.equal(fire.stats().frozen,24)
const camp={id:'tree',name:'pohon',x:40,z:4.33,w:.51,d:.51,h:4}
sites.push(camp)
fire.select('flame');fire.near(40,0,0)
assert.equal(fire.stats().target,'tree')
fire.shoot();assert.ok(camp.lit)
fire.select('reset')
assert.ok(fire.on&&!camp.lit)
fire.light(camp)
const actor={root:new T.Group(),joints:{RightHand:{bone:new T.Group()}}}
fire.tick(.05,actor,false,'clear',true)
assert.ok(deer.panic>0&&deer.dangerX===camp.x&&deer.dangerZ===camp.z)
fire.tick(.1,actor,true,'rain',false)
assert.ok(fire.on&&!camp.lit&&fire.stats().handLive)
fire.thaw?.()
fire.select('thaw');assert.equal(fire.stats().frozen,0)
fire.dispose()
console.log('Ground frost deduplication, limit, aim, bird exclusion, panic, rain, reset and thaw OK')
