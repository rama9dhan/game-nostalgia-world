import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Duel,forward,winAt,duration,arsenal} from '../src/pletokan/duel.js'
import {slide,inside,spawns,radius,boxes,clear} from '../src/pletokan/floorplan.js'
let seed=5021
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const input=()=>({side:0,forward:0,lift:0,yaw:0,pitch:0,skills:[]})
assert(spawns.every(p=>!inside(p)))
for(const p of spawns){
 for(let i=0;i<400;i++){
  const a=p.clone(),v=new Vector3(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(1000)
  slide(a,v,.24);assert(!inside(a))
 }
}
const events={}
const sim=new Duel(0,(k,...args)=>events[k]=(events[k]||0)+1,rnd)
const me=sim.me,foe=sim.units[4]
me.inv=foe.inv=0
me.p.set(0,5,4);foe.p.set(0,5,-3)
assert(clear(me.p,foe.p))
assert(sim.skill(me,1));assert(!sim.skill(me,1))
sim.fire(foe,forward(Math.PI))
for(let j=0;j<46;j++)sim.bullets(1/90)
assert.equal(me.blocks,1);assert.equal(me.hp,100);assert(foe.hp<100)
assert(sim.skill(me,2));assert(!sim.skill(me,2))
const prev=foe.hp
for(let j=0;j<80;j++)sim.fields(1/90)
assert(foe.hp<prev&&foe.v.y>0)
assert(sim.skill(me,0));assert(!sim.skill(me,0));assert.equal(me.dashDir.z,-1)
sim.hit(foe,me,150,'vortex')
assert.equal(foe.dead,3.25);assert.equal(me.kills,1)
for(let j=0;j<300;j++)sim.step(1/90,input())
assert(!foe.dead&&foe.inv>0)
const burst=new Duel(1,()=>{},rnd),fire=input()
fire.fire=true
for(let j=0;j<26;j++){burst.step(1/90,fire);fire.fire=false}
assert.equal(burst.me.ammo,15)
let collisions=0,frames=0
const times=[]
for(let i=0;i<6;i++){
 const events={},match=new Duel(i%2,k=>events[k]=(events[k]||0)+1,rnd)
 const c=input()
 while(!match.end){
  c.yaw+=.006;c.pitch=Math.sin(match.time)*.65;c.forward=1;c.side=Math.cos(match.time);c.lift=Math.sin(match.time*1.7)
  if(frames%210===0)c.skills.push(Math.floor(rnd()*3))
  c.fire=true
  match.step(1/90,c)
  frames++
  for(const a of match.units)if(inside(a.p))collisions++
 }
 assert(match.time>=duration||Math.max(...match.score)===winAt)
 assert.equal(match.score[0]+match.score[1],match.units.reduce((n,a)=>n+a.deaths,0))
 times.push([Math.round(match.time),...match.score,events.block||0])
}
console.log('boxes',boxes.length,'collisions',collisions,'unit-steps',frames*8,'matches [seconds,blue,red,blocks]',times)
assert.equal(collisions,0)

// Reproduce recovery timings without interference from teammates.
const clinic=new Duel(0),pilot=clinic.me,enemy=clinic.units[4]
clinic.bot=()=>{}
const tick=n=>{while(n-->0)clinic.step(.01,input())}
pilot.inv=0
clinic.hit(pilot,enemy,70,'karet')
tick(499)
assert.equal(pilot.hp,30)
tick(101)
assert(Math.abs(pilot.hp-36)<.07)
assert.equal(clinic.pickups.length,2)
for(const med of clinic.pickups){
 assert(!inside(med.p))
 pilot.p.copy(med.p)
 clinic.hit(pilot,enemy,pilot.hp-15,'karet')
 tick(1)
 assert.equal(pilot.hp,50)
 assert.equal(med.wait,20)
 pilot.p.copy(spawns[0])
 tick(1999)
 assert(med.wait>0)
 tick(2)
 assert.equal(med.wait,0)
 assert.equal(pilot.hp,100)
}
clinic.nextKind=1
assert.equal(pilot.kind,0)
clinic.hit(pilot,enemy,130,'karet')
tick(470)
assert(!pilot.dead)
assert.equal(pilot.kind,1)
console.log('Regen, both 35 HP pickups, 20s cooldowns and weapon swap on respawn OK')
