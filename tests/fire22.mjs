import assert from 'node:assert/strict'
import * as T from 'three'
import {bonfire} from '../src/fire.js'
globalThis.document={createElement:()=>({dataset:{},append(){},setAttribute(){},remove(){}})}
const flight={id:'flying',bird:true,air:true,x:0,z:1,rig:{root:new T.Group()}}
const scene=new T.Scene(),actors=new T.Group(),sites=[]
scene.add(actors)
const fire=bonfire(scene,actors,document.createElement(),{free:()=>true},sites,()=>[flight])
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
fire.tick(.1,actor,true,'rain',false)
assert.ok(fire.on&&!camp.lit&&fire.stats().handLive)
const lamps=scene.children.filter(o=>o.isPointLight)
assert.equal(lamps.length,2)
assert.ok(lamps.every(l=>!l.visible&&l.intensity===0))
fire.tick(.14,actor,true,'clear',false,.9)
assert.ok(lamps[0].visible&&lamps[0].intensity>.01&&!lamps[1].visible)
fire.tick(.18,actor,true,'clear',false,0)
assert.ok(lamps.every(l=>!l.visible&&l.intensity===0))
fire.thaw?.()
fire.select('thaw');assert.equal(fire.stats().frozen,0)
fire.dispose()
console.log('Ground frost deduplication, limit, aim, bird exclusion, rain, reset and thaw OK')
