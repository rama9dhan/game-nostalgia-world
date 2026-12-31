import {warmScene} from './renderer.js'
import {coastLife} from './littoral.js'
import {yard} from './yard.js'
import {prepareProps,prepareShoal} from './props24.js'
import {cinema} from './cinema.js'
import {balloonSite} from './island.js'
import {carnival,stations} from './carnival.js'
import {heights} from './altitude.js'
import {kite,copter} from './wind-toys.js'
import {rock,seabed} from './shoal.js'
import {garden as tropicalGarden} from './tropical.js'
function frameTimes(frames){
 const values=frames.slice().sort((a,b)=>a-b)
 const pct=p=>Math.round((values[Math.max(0,Math.ceil(values.length*p)-1)]||0)*10)/10
 return {medianMs:pct(.5),p95Ms:pct(.95)}
}
import {signStats,tr} from './island-language.js'
import {gate,passenger} from './wheel-ride.js'
import {words,ignite} from './actions18.js'
import { lampBounds } from './lamps.js'
import { rails as beachRails } from './shore.js'
import { islandRails as otherRails } from './island.js'
import {bonfire} from './fire.js'
import {vespa} from './vespa.js'
import {groundContact,loadSurfaces} from './surfaces.js'
import {shoreline,railJump} from './tides.js'
import {contactFX} from './footfall.js'
import {symbol} from './vectors.js'
import {beach as beachDistance} from './island.js'
import './island.css'
import {viewport} from './viewport.js'
import {bicycle} from './bicycle.js'
import {actions} from './skateboard.js'
import {coast,visits} from './coast.js'
import {weather} from './weather.js'
import {fauna} from './fauna.js'
import { assemble, loadSet } from './diorama.js'
import {bajaj} from './bajaj.js'
import { clash, tokoSpots } from './registry.js'
import { playthings } from './playthings.js'
import * as T from 'three'
import { terrain, garden } from './land.js'
import { wetRoads, sharpen } from './reflections.js'
import { createPass } from './renderer.js'
import { cameraRig } from './camera.js'
import { evening } from './evening.js'
import { fields, landmarks } from './sawah.js'
import {rotorWind} from './land.js'
import {shadow, loadArt as loadTextures, paint, batchScenery, atlas } from './art.js'
export const loadArt = (progress=()=>{}) => {
 let count=0
 return Promise.all([Promise.all([loadTextures(),loadSurfaces(),prepareProps()]),preloadPlayer(),loadSet(),Promise.all([loadCats(),prepare(['mini-skate__skateboard','mini-arcade__arcade-machine','mini-arcade__air-hockey'])])].map(p=>p.then(()=>progress(15+(++count)*18))))
}
import { details } from './details.js'
import { places } from './places.js'
import { loadCats,lightCats } from './cat-models.js'
import { snowfall } from './snow.js'
import { companions } from './companions.js'
import { warm } from './launcher.js'
import { playerActor, preloadPlayer } from './player.js'
import {prepare} from './village.js'
import { spawn, lane, valid, streets, input } from './motion.js'
import { mini, games, zones } from './registry.js'

import { gameMarkers } from './game-markers.js'
import { reach, canPlayAt } from './spots.js'
import { icon, menu } from './menu.js'
import { exprNames } from './wardrobe.js'
export function createWorld(opt, callbacks) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(47, 1, 0.052, 450)
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  // Draw nearby opaque surfaces first, so occluded stalls skip fragment work.
  renderer.setOpaqueSort((a,b) => a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder || a.z-b.z || a.id-b.id)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  renderer.outputColorSpace = T.SRGBColorSpace
  const canvas = renderer.domElement
  canvas.id = 'game'
  const hud = document.createElement('div')
  hud.id = 'hud'
  hud.innerHTML =
    '<div id="place" role="button" tabindex="0">' +
    icon('pin') +
    '<span></span></div><div class="hudtop"><button class="round" data-action="phone">' + icon('phone') + '</button><button class="round" data-action="camera">' +
    icon('camera') +
    '</button><button class="round" data-action="map">' +
    icon('map') +
    '</button><button class="round" data-action="quick">' +
    icon('quick') +
    '</button><button class="round" data-action="pause">' +
    icon('pause') +
    '</button></div><div id="stick"><i></i></div><button id="action" class="round">' +
    icon('play') +
    '</button><button id="prompt"></button><button id="hint"></button>'
  document.body.prepend(canvas, hud)
  const $ = (s) => hud.querySelector(s),
    placeEl = $('#place'),
    prompt = $('#prompt'),
    action = $('#action'),
    hint = $('#hint')
  placeEl.style.pointerEvents = 'auto'
  placeEl.style.cursor = 'pointer'
  placeEl.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();e.stopPropagation();placeEl.click()
    }
  }
  placeEl.title = tr('Ketuk untuk ubah waktu (Pagi / Siang / Sore / Malam)','Tap to change time (Morning / Noon / Evening / Night)')
  const street = streets(),
    detail = [],
    solids = []
  function obstacle(x, z, w, h, d) {
    solids.push(new T.Box3(new T.Vector3(x - w / 2, -0.1, z - d / 2), new T.Vector3(x + w / 2, h, z + d / 2)))
  }
  // Soft crowns shorten the camera boom only. They do not block a landing site.
  const crowns=solids.crowns=[]
  function crown(x,y,z,r){
    crowns.push(new T.Sphere(new T.Vector3(x,y,z),r))
  }
  function hide(g, r, h, base = 0) {
    const { x, z } = g.position
    solids.push(new T.Box3(new T.Vector3(x-r,base,z-r), new T.Vector3(x+r,h,z+r)))
  }
  const sky = evening(scene, renderer),
    sun = sky.sun
  const ao=groundContact(street)
  const sites=[],say=k=>words(opt,k)
  street.fuel=(name,x,z,w,d,h)=>sites.push({id:'fuel'+sites.length,kind:'fuel',title:ignite(name),name,x,z,w,d,h})
  const block=street.block
  street.block=(x,z,w,d)=>{
    block(x,z,w,d)
    if(w>0&&d>0&&w<5.3&&d<5.3&&!sites.some(o=>Math.hypot(o.x-x,o.z-z)<.23))
     street.fuel('properti',x,z,Math.max(.27,w),Math.max(.27,d),Math.min(2.1,Math.max(.81,w,d)))
  }
  const landscaping=(x,z,w,d,type,height)=>{
   block(x,z,w,d)
   if(type)street.fuel(type,x,z,w,d,height)
  }
  terrain(scene,ao.map)
  const foliageCtrl = garden(scene, landscaping, hide, detail, crown)
  foliageCtrl.setSeason(opt.season || 'spring')
  const boards = new T.Group()
  scene.add(boards)
  places(boards, street.block)
  batchScenery(boards)
  const fieldSigns=[]
  boards.traverse(o=>{if(o.userData.fieldBadge)fieldSigns.push(o)})
  const signPoint=new T.Vector3(),signRay=new T.Vector3()
  function clearForegroundSigns(){
    const p=player.root.position,eye=cam.position
    signRay.set(p.x-eye.x,p.y+1.11-eye.y,p.z-eye.z)
    const lengthSq=Math.max(.001,signRay.lengthSq())
    for(const label of fieldSigns){
      label.getWorldPosition(signPoint).sub(eye)
      const f=signPoint.dot(signRay)/lengthSq
      signPoint.addScaledVector(signRay,-f)
      const margin=label.visible?.69:.81
      label.visible=!player.root.visible||f<=0||f>1.03||Math.abs(signPoint.y)>.48||signPoint.lengthSq()>margin*margin
    }
  }
  const motion = details(scene, street.block)
  motion.push(fields(scene, street.block, detail))
  const set = assemble(scene,street,obstacle)

  const actors = new T.Group()
  scene.add(actors)
  const extras=yard(actors,block,obstacle,set.floorY,callbacks.effect,street.free)
const shoreLife=coastLife(actors,set.floorY,street.free)
  const midway=carnival(actors,block,obstacle,callbacks.effect)
  const sea=shoreline(actors)
  let vault=null
  const coastFrame=coast(scene,actors,street,crown)
  const theater=cinema(scene,street,hud,()=>{
    controls.enable(true);rig.enable(true);hud.hidden=false;previous=null
  },()=>{if(canWatch())use(cinemaVisit)})
  street.fuel('kereta',32.84,24.25,14.68,8.41,9)
  street.fuel('balon',balloonSite.x,balloonSite.z,balloonSite.w,balloonSite.d,6)
  street.fuel('cangkir',-10.2,25.65,3.1,3,3.6)
  const climate=weather(scene,actors,sky,opt,set.floorY)
  const flock=fauna(actors,street,set.floorY)
  let preview='',entry=0,selfie=false,lensAngle=0,lensPitch=-.06,lensLive=false
  const pad={x:0,z:0}
  const lens={zoom:1,capture:null,
   drag(dx,dy){lensAngle-=dx*.0065;lensPitch=T.MathUtils.clamp(lensPitch+dy*.005,selfie?-.52:-1.36,selfie?.7:1.32)},
   drive(a,b){pad.x=a;pad.z=b},
   open(front,active){
    if(active&&!lensLive){lensAngle=front?yaw:rig.az;lensPitch=front?.095:-.072;path=[];pickup=null;cancelBoarding()}
    if(active&&lensLive&&front!==selfie){lensAngle+=Math.PI;lensPitch=front?.095:-.072}
    if(active&&front&&(!selfie||!lensLive)){
      if(vertical.busy||bike.mounted||tricks.skating||sea.riding)lensAngle=yaw
      else if(!wheel.active)player.greet()
    }
    lensLive=active;selfie=front
    pad.x=pad.z=0
    controls.enable(active||!preview&&running)
   },
   get clock(){return sky.clock},
   get live(){return lensLive},
   get selfie(){return selfie}
  }
  const gear = companions(actors, street, () => callbacks.meow?.(), set.floorY)
  const toys = playthings(actors, street, callbacks.effect)
  ao.seal()
  for (const o of toys.items) {
    if (o.type === 'seat') obstacle(o.x, o.z, o.id === 'bench' ? 2 : 0.65, 0.96, 0.5)
    if (o.type === 'horn') obstacle(o.x, o.z, 1.8, 1.42, 0.73)
  }
  // Thin posts are used by pedestrian collision. They never redirect the lens.
  obstacle(15.84,1.67,.75,1.25,.7)
  const poles=[]
  lampBounds({block:(u,v)=>poles.push([u,v,.24])})
  for(const o of sites)if(o.name==='pohon')poles.push([o.x,o.z,.4])
  for(const u of [-19.6,-5.6,8.4,22.4,36.4]){
   poles.push([u,u< -19?-3.51:2.12,.24],[u,u>21?16.24:u< -19?16.9:15.12,.24],[u,32.15,.24])
  }
  for(const [x,z] of [[-24,6.98],[-24.55,11.45],[-24.12,25.6]])poles.push([x+.45,z-.81,.14])
  poles.push([-26.4,19.08,.16],[-32.12,16.42,.16],[-13.6,9.665,.15])
  // The eye may pass below the eaves but never through the thatch.
  for(const sx of [-1,1])for(const sz of [-1,1])poles.push([-24+sx*1.22,6.98+sz*1.38,.17])
  for(const [cx,cz,r,h] of [[-24,6.98,1.72,3.55],[-24.1,10.64,1.53,2.72],[-23.67,24.79,1.53,2.72]]){
    hide({position:{x:cx,z:cz}},r,h,1.91)
  }
  solids.poles=poles
  for (const box of solids) box.expandByScalar(0.055)
  let player = playerActor(actors, opt.avatar),
    memory = playerActor(actors, opt.avatar)
  const loads = document.createElement('div')
  loads.id = 'loads'
  hud.append(loads)
  const gearButtons = () => {
    loads.innerHTML=!gear.held&&!flock.held&&!toys.held&&['pet','cat'].includes(near?.kind)?
     '<button data-cat-extra="1">'+symbol(near.kind==='cat'?'wave':'cat')+(say(near.kind==='cat'?'pet':'cat'))+'</button>':''
  }
  const toggle = (o) => {
    if (!o) return
    mount(false)
    const prop = o.kind === 'prop'
    if (!prop && !o.active) yaw = Math.atan2(o.x-x,o.z-z)
    const ok = o.kind==='wild'?flock.toggle(o,x,z,yaw):prop ? toys.use(o, x, z, yaw) : gear.toggle(o, x, z, yaw)
    if (!ok) {
      hint.textContent = o.crab?tr('Lepaskan di pasir pantai','Release it on beach sand'):translate(['Cari tempat lebih lapang dulu', 'Find an open spot first']) + ' ×'
      hint.hidden = false
      return
    }
    hint.hidden = true
    if (prop && o.active && o.type === 'seat') yaw = o.id === 'bench' ? 0 : -0.2
    else if (prop && !['carry', 'seat'].includes(o.type)) {
      yaw = Math.atan2(o.x - x, o.z - z)
      if (o.type !== 'kick') player.greet()
    }
    path = []
    selected = null
    gearButtons()
    callbacks.save()
  }
  // Hero Polaroid poses
  function makeEmoteTex(glyph, borderHex, textHex) {
    return paint(64, 64, (c) => {
      c.clearRect(0, 0, 64, 64)
      c.fillStyle = 'rgba(255,250,240,0.94)'
      c.beginPath()
      c.arc(32, 30, 22, 0, Math.PI * 2)
      c.fill()
      c.strokeStyle = borderHex
      c.lineWidth = 3
      c.stroke()
      c.fillStyle = textHex
      c.font = 'bold 26px sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(glyph, 32, 31)
    })
  }
  const emoteWave = makeEmoteTex('Hi', '#d9902b', '#c46a14')
  const emotePeace = makeEmoteTex('V', '#e05688', '#c9386b')

  const heroPoseSprite = new T.Sprite(new T.SpriteMaterial({ map: emoteWave, transparent: true, depthWrite: false, opacity: 0 }))
  heroPoseSprite.scale.set(0.55, 0.55, 1)
  heroPoseSprite.position.set(0, 2.15, 0)
  heroPoseSprite.visible = false
  player.root.add(heroPoseSprite)
  let heroPoseTimer = 0

  const tricks=actions(actors,hud)
  function space(u,v,except,spots=garage){
   for(const k in spots){
    if(k===except)continue
    const p=spots[k],a=u-p.x,b=v-p.z
    if(Math.abs(a)>1.92||Math.abs(b)>1.92)continue
    const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
    const end=k==='bajaj'?.64:k==='board'?.24:.478
    if(Math.hypot(a*c-b*s,Math.max(0,Math.abs(a*s+b*c)-end))<(k==='bajaj'?.795:k==='board'?.257:k==='vespa'?.403:.323))return false
   }
   return true
  }
  const freeFor=k=>(u,v)=>street.free(u,v)&&space(u,v,k)
  const cycles={bajaj:bajaj(actors,set.floorY,freeFor('bajaj')),bike:bicycle(actors,set.floorY,freeFor('bike')),vespa:vespa(actors,set.floorY,freeFor('vespa'))}
  let bike=cycles.bike
  
  let pickup=null,stepOn=null
  const homeGarage={bajaj:{x:18.35,z:10.45,yaw:-.14},vespa:{x:-2.25,z:1.11,yaw:.68},bike:{x:1.22,z:2.42,yaw:1.22},board:{x:-1.27,z:2.11,yaw:1.18}}
  const garage={...homeGarage}
  const rideButtons=['bike','board','vespa','bajaj'].map(id=>({id,kind:'vehicle',x:0,z:0}))
  function remember(){
   const state={...garage,sapu:extras.save()}
    if(bike.mounted)state[bike.id]={x,z,yaw}
    if(tricks.skating)state.board={x,z,yaw}
    return state
  }
  function park(k,at){
    const p=garage[k]=at
    const fuel=sites.find(o=>o.parking===k)
    if(fuel&&!fuel.lit){fuel.x=p.x;fuel.z=p.z}
    if(cycles[k])cycles[k].park(p)
    else tricks.park(p,set.floorY(p.x,p.z))
  }
  // Test the complete snapshot, never yesterday's garage.
  function restoreGarage(rides){
    const next={}
    const keys=Object.keys(garage).sort((a,b)=>Number(!!rides?.[b])-Number(!!rides?.[a]))
    function fits(id,p){
      if(!valid(p)||!street.free(p.x,p.z))return false
      for(const f of [-1,0,1]){
        const r=f*(id==='board'?.235:.47)
        if(!space(p.x+Math.sin(p.yaw)*r,p.z+Math.cos(p.yaw)*r,id,next))return false
      }
      return true
    }
    for(const k of keys){
      let p=rides?.[k]||homeGarage[k]
      if(fits(k,p))next[k]=p
    }
    for(const k of keys)if(!next[k]){
      const p=valid(rides?.[k])?rides[k]:homeGarage[k]
      search:for(const center of [p,homeGarage[k]])for(let i=0;i<=16;i++)for(let j=0;j<16;j++){
        const q={x:center.x+i*.25*Math.sin(j*Math.PI/8),z:center.z+i*.25*Math.cos(j*Math.PI/8),yaw:center.yaw}
        if(fits(k,q)){next[k]=q;break search}
      }
    }
    for(const k of keys)park(k,next[k]||homeGarage[k])
  }
  const walkable=(u,v)=>street.free(u,v)&&space(u,v,'')
  const route=dest=>street.route(x,z,dest,walkable)
  const landingTarget=new T.Vector3(),scooterClear=freeFor('vespa')
function beside(p,cab=false){
    for(const r of cab?[1.03,1.2]:[.64,.79,.88,1.06])for(const a of cab?[1.57,-1.57]:[1.57,-1.57,2.3,-2.3,0,3.14]){
      const x=p.x+r*Math.sin(p.yaw+a),z=p.z+r*Math.cos(p.yaw+a)
      if(walkable(x,z)&&street.free((p.x+x)/2,(p.z+z)/2))return {x,z,parking:true}
    }
    return null
  }
  let blockedTimer
  function blockedRide(){
    clearTimeout(blockedTimer)
    const text=say('blocked')
    hint.hidden=false;hint.textContent=text
    blockedTimer=setTimeout(()=>{if(hint.textContent===text)hint.hidden=true},2400)
  }
function cancelBoarding(){
 if(!stepOn)return
 x=stepOn.ox;z=stepOn.oz
 if(stepOn.k==='bajaj'){
  const cab=cycles.bajaj
  cab.open=cab.doors(0,0);cab.exit=0;cab.brake=false
 }
    if(stepOn.k==='vespa'){cycles.vespa.exit=0;cycles.vespa.brake=false;cycles.vespa.bank=0}
    stepOn=null
}
  function requestRide(k){
    if(extras.calling)return
    if(fire.locked(k)){hint.hidden=false;hint.textContent=say('thaw');return}
    if(vertical.busy||sea.active||vault||crossing||gear.busy||gear.petting||gear.held||toys.held||flock.held||stepOn)return
    const riding=bike.mounted?bike.id:tricks.skating?'board':null
    if(riding){
if((riding==='vespa'||riding==='bajaj')&&k===riding){
        const p={x,z,yaw},spot=beside(p,k==='bajaj')
        if(!spot){blockedRide();return}
        if(spot){
         stepOn={k,exit:true,p,spot,ox:x,oz:z,u:0,speed:bike.speed}
         path=[];velX=velZ=0
        }
        return
      }
      if(!dismount())return
      if(k===riding)return
    }
    if(pickup===k){pickup=null;path=[];hint.hidden=true;return}
    tricks.reset();selected=null;stepHeight=null
    const stand=beside(garage[k],k==='bajaj')
    path=stand?route(stand):[]
    if(path.length&&Math.hypot(path.at(-1)[0]-garage[k].x,path.at(-1)[1]-garage[k].z)>(k==='bajaj'?1.57:.92))path=[]
    if(!path.length){hint.hidden=false;hint.textContent=say('blocked');return}
    pickup=k
    hint.textContent=k==='bajaj'?tr('Menuju Bajaj…','Walking to Bajaj…'):opt.lang==='en'?('Walking to '+(k==='board'?'skateboard':k==='vespa'?'Vespa':'bike')+'…'):k==='vespa'?'Menuju Vespa…':k==='bike'?'Menuju sepeda…':'Menuju skateboard…'
    hint.hidden=false
  }
  function dismount(){
    if(!bike.mounted&&!tricks.skating)return true
    const k=tricks.skating?'board':bike.id,old=garage[k]
    garage[k]={x,z,yaw}
    const spot=beside(garage[k])
    garage[k]=old
    if(!spot){blockedRide();return false}
    mount(false);tricks.reset()
    x=spot.x;z=spot.z;stepHeight=null
    player.root.position.set(x,set.floorY(x,z),z)
    path=[];velX=velZ=0
    return true
  }
  function mount(on){
    if(!on){
cycles.bajaj.open=cycles.bajaj.doors(0,0);cycles.bajaj.exit=0
      pickup=stepOn=null
      if(tricks.skating)park('board',{x,z,yaw})
      if(bike.mounted)garage[bike.id]={x,z,yaw}
    }
    if(on===bike.mounted)return
    if(on&&(gear.busy||gear.petting||gear.held||toys.held||flock.held||crossing))return
    path=[];velX=velZ=0;walking=0
    tricks.reset()
    player.root.scale.setScalar(1)
    player.root.position.set(x,set.floorY(x,z),z)
    player.root.rotation.set(0,yaw,0,'YXZ')
    player.contact.visible=!on
    brake(false)
    bike.set(on)
    if(!on)park(bike.id,garage[bike.id])
    else if(!bike.motor){bike.rest=1;bike.seat.set(.036,.621,-.001)}
    tricks.tools.classList.toggle('riding',on)
    const bikeKey=tricks.tools.querySelector('[data-emote='+bike.id+']')
    bikeKey?.setAttribute('aria-pressed',String(on))
    if(bikeKey)bikeKey.title=bike.motor?(on?'Turun (V)':'Vespa (V)'):on?'Turun (Q)':'Sepeda (Q)'
    bikeKey?.setAttribute('aria-label',bikeKey.title)
    hint.hidden=true
  }
  function bell(){
    if(!bike.mounted)return
    callbacks.effect(bike.id==='bajaj'?'bajajHorn':bike.motor?'vespaHorn':'cycleBell')
    bike.bells++
    tricks.tools.querySelector('[data-emote=cycleBell]').animate(
      [{transform:'rotate(-16deg)'},{transform:'rotate(16deg)'},{transform:'rotate(0)'}],{duration:160,iterations:2})
  }
  function brake(down){
    bike.brake=down&&bike.mounted
  }
  const aimEvents=new AbortController()
  const aimOptions={signal:aimEvents.signal}
  addEventListener('keyup',e=>{if(e.code==='KeyX')brake(false)},aimOptions)
  addEventListener('blur',()=>brake(false),aimOptions)
  let crossing=null,stepHeight=null
  const activities = [mini, clash, ...games, ...tokoSpots]
  const markers = gameMarkers(actors, cam, prompt, [...activities,...visits.filter(o=>o.id==='ketapel')])
  scene.traverse(o=>{
    if(!o.isMesh||o.material?.transparent||o.userData.snow||o.isSkinnedMesh)return
    if(!o.material?.isMeshStandardMaterial&&!o.material?.isMeshLambertMaterial)return
    let b=o
    while(b&&b!==actors&&!b.userData.environment)b=b.parent
    if(b!==actors)o.userData.snow=2
  })
  const snow = snowfall(scene, actors, sky.lanterns)
  const stepsFX=contactFX(actors)
  const mirror=wetRoads(actors,renderer)
  atlas.anisotropy=renderer.capabilities.getMaxAnisotropy()
  atlas.needsUpdate=true
  sharpen(scene,renderer)
  for(const [u,v,a,b] of [...otherRails,...beachRails.map(([a,b])=>[-21.06,a,-21.06,b])]){
   const sections=Math.ceil(Math.hypot(a-u,b-v)/3.15)
   for(let j=0;j<sections;j++){
    const f=(j+.5)/sections
    street.fuel('pagar',u+(a-u)*f,v+(b-v)*f,Math.abs(a-u)/sections+.11,Math.abs(b-v)/sections+.11,1.02)
   }
  }
  for(const [u,v,r] of poles)if(!sites.some(o=>Math.hypot(o.x-u,o.z-v)<.25))street.fuel('lampu',u,v,r,r,3)
  for(const u of [16,25,35])street.fuel('jembatan',u,7.24,2,3.4,.9)
  for(const u of [-26.7,-29.5,-32.3])street.fuel('dermaga',u,17.75,2.8,2.65,.76)
  for(const o of [...activities,...visits,...toys.items]){
    if(!Number.isFinite(o.x+o.z)||sites.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<.35))continue
    street.fuel(o.id==='portal'?'pintu':o.seat?'bangku':o.kind==='prop'?'properti':'meja',o.x,o.z,1.15,.81,1.04)
  }
  for(const k in garage){
    street.fuel('kendaraan',garage[k].x,garage[k].z,k==='bajaj'?1.46:.82,k==='bajaj'?2.52:1.36,k==='bajaj'?1.9:1)
    sites.at(-1).parking=k
    sites.at(-1).follow=()=>k===bike.id&&bike.mounted||k==='board'&&tricks.skating?{x,z}:garage[k]
  }
  const animals=[]
  function herd(){
    if(animals.length!==gear.all.length+flock.animals.length){
      animals.length=0;animals.push(...gear.all,...flock.animals)
    }
    return animals
  }
  const fire=bonfire(scene,actors,hud,street,sites,herd)
  const flowers=tropicalGarden(scene,group=>{snow.add(group);fire.bind(group)})
  cycles.bajaj.onModel=group=>{snow.add(group);fire.bind(group)}
  function handsFree(){return !vertical.busy&&!wheel.active&&!sea.active&&!bike.mounted&&!tricks.skating&&!tricks.seated&&!gear.held&&!gear.busy&&!gear.petting&&!toys.held&&!flock.held&&!preview&&!stepOn&&!vault&&!crossing&&!theater.active}
  function torchReady(){return fire.on&&(handsFree()||!!vertical.flight&&!preview&&!wheel.active&&!crossing)}
  const pass = createPass(renderer, scene, cam, actors, () => quality)
  // Reusable studio scene for 360-degree Wardrobe preview (avoids per-drag GPU allocations)
  const studio = new T.Scene()
  studio.background = new T.Color(0x3a4f46)
  const studioKey = new T.DirectionalLight(0xfff4e4, 1.55)
  studioKey.position.set(3, 5, 4)
  const studioRim = new T.DirectionalLight(0xffe8bd, 0.55)
  studioRim.position.set(-3, 3.2, -3.5)
  studio.add(studioKey, studioRim, new T.HemisphereLight(0xf6f8fc, 0x9aa896, 1.05))
  const studioLens = new T.PerspectiveCamera(36, 1, 0.05, 20)

  // Polaroid Photo Modal & Capture Engine (Kampung Melati · Nostalgia — zero year stamp!)
  const polaroidModal = document.createElement('div')
  polaroidModal.id = 'polaroid-modal'
  polaroidModal.hidden = true
  document.body.append(polaroidModal)

  function capturePolaroid() {
    callbacks.effect?.('shutter')
    markers.hide()
    pass.render(false)
    const W = 680, H = 800, pad = 34, bot = 148
    const cv = document.createElement('canvas')
    cv.width = W
    cv.height = H
    const c = cv.getContext('2d')
    // Warm cream Polaroid paper frame
    c.fillStyle = '#fbf6ec'
    c.fillRect(0, 0, W, H)
    c.strokeStyle = '#e5dccb'
    c.lineWidth = 4
    c.strokeRect(2, 2, W - 4, H - 4)
    // Center-crop WebGL canvas into square-ish photo window
    const pw = W - pad * 2, ph = H - pad - bot
    const srcW = canvas.width, srcH = canvas.height
    const srcAsp = srcW / Math.max(1, srcH), dstAsp = pw / ph
    let sx = 0, sy = 0, sw = srcW, sh = srcH
    if (srcAsp > dstAsp) { sw = srcH * dstAsp; sx = (srcW - sw) * 0.5 }
    else { sh = srcW / dstAsp; sy = (srcH - sh) * 0.5 }
    c.drawImage(canvas, sx, sy, sw, sh, pad, pad, pw, ph)
    // Subtle warm nostalgic film tint
    c.fillStyle = 'rgba(255, 224, 178, 0.09)'
    c.fillRect(pad, pad, pw, ph)
    c.strokeStyle = 'rgba(90, 68, 46, 0.18)'
    c.lineWidth = 2
    c.strokeRect(pad, pad, pw, ph)
    // Clean Polaroid frame without caption text

    const url = cv.toDataURL('image/png')
    const { t: tr } = menu(opt)
    polaroidModal.innerHTML =
      '<div class="polaroid-card">' +
      '<img src="' + url + '" alt="Polaroid" />' +
      '<div class="polaroid-actions">' +
      '<a class="gold" href="' + url + '" download="pulau-nostalgia.png">' + tr('savePhoto') + '</a>' +
      '<button type="button" data-pclose="1">' + tr('close') + '</button>' +
      '</div></div>'
    polaroidModal.hidden = false
    polaroidModal.onclick = (ev) => {
      if (ev.target === polaroidModal || ev.target.dataset.pclose) polaroidModal.hidden = true
    }
  }

  function onPhoto(kind) {
    if(kind==='live'){
      if(flock.held||toys.held){hint.hidden=false;hint.textContent=tr('Lepaskan dulu sebelum memakai hape ×','Put it down before using the phone ×');return}
      callbacks.open('phone');document.querySelector('#phone [data-live]')?.click();return
    }
    if (kind === 'snap') {
      capturePolaroid()
      return
    }
    if(!vertical.busy){
      yaw=rig.az
      player.greet()
      gear.poseBeside(x,z,rig.az)
    }
    heroPoseSprite.material.map = kind === 'peace' ? emotePeace : emoteWave
    heroPoseSprite.material.needsUpdate = true
    heroPoseTimer = 3.2
  }

  const rig = cameraRig(cam, hud, opt, solids, callbacks.save, onPhoto,set.floorY)

  const points = [gate,...stations,...activities, ...gear.items, ...gear.strays, ...toys.items,...visits]
  let x,
    z,
    yaw,
    fx,
    fz,
    near,
    zone,
    previous,
    raf,
    then,
    t = 0,
    velX = 0,
    velZ = 0,
    path = [],
    walking = 0,
    running = false,
    quality,
    frames = [],
    paused = false,
    curNight = 0
  const propeller=copter(actors),windKite=kite(actors)
  actors.traverse(o=>o.layers.mask=actors.layers.mask)
  let reef,immersed=false,wasPov=false
 let reefModule,reefp,diveWaiting=false
 function primeReef(){
  return reefp??=Promise.all([import('./reef.js'),prepareShoal()]).then(([m])=>{reefModule=m}).catch(()=>{reefp=null;diveWaiting=false})
 }
  const vertical=heights(hud,walkable,set.floorY,solids,toggleTravel,aimOptions)
  const canDive=()=>sea.active&&!sea.riding&&sea.depth>=.32&&!preview&&!wheel.active&&!theater.active&&!vertical.busy
  function toggleTravel(broom=false){
   if(extras.calling)return
    if(!running||preview||wheel.active||crossing||vault||stepOn||sea.riding||gear.busy||gear.petting)return
    if(vertical.flight){vertical.land();return}
    if(vertical.dive){vertical.dive.exit=true;return}
    if(gear.held||flock.held||toys.held||tricks.seated){
      hint.hidden=false;hint.textContent=tr('Berdiri dengan tangan kosong dulu ×','Stand up with empty hands first ×');return
    }
    if(!dismount())return
    path=[];velX=velZ=0;selected=pickup=near=previous=null;entry=0;hint.hidden=true
    gearButtons()
    if(sea.active){
     if(sea.depth<.32){hint.hidden=false;hint.textContent=tr('Berenang sedikit lebih jauh ×','Swim a little farther out ×');return}
    if(!reefModule){diveWaiting=true;primeReef()}else if(canDive())vertical.submerge()
    }else {
      vertical.launch(x,z,yaw)
      if(broom===true)extras.launch(vertical.flight,gear.cat)
    }
  }
  const wheel=passenger(hud,cam,set.spin,say,getOff,capturePolaroid,()=>callbacks.open('pause'),midway,()=>callbacks.open('phone'))
  function getOff(){
    if(!wheel.active)return
    wheel.finish()
    player.root.visible=player.contact.visible=true
    player.root.position.set(x,set.floorY(x,z),z)
    player.root.rotation.set(0,yaw,0)
    player.animate(t,.48,0,yaw,{night:curNight})
    fx=x;fz=z;rig.enable(true);controls.enable(true);rig.align(yaw)
    previous=null
    canvas.animate([{opacity:.1},{opacity:1}],325)
  }
  const pos = () => ({ x, z, yaw,...(vertical.flight?vertical.flight.safe:sea.active?sea.lastLand:vault?{x:vault.x,z:vault.z}:{}), cameraYaw: rig.az, zone: zone?.id, gear: gear.save(), props: toys.save(),rides:remember() })
  let selected = null,
    translate
  const controls = input(hud, code => {
    if(wheel.active||theater.active||vertical.busy&&(!torchReady()||code!=='KeyE'))return
    if (!rig.stop()) {
      if(preview)return
      if(near?.kind==='fuel'&&torchReady()){fire.beginAim(code);return}
      if (!near && toys.held) toggle(toys.held)
      else use(near)
    }
  },aimOptions)
  // Capture the release even when a thumb slides past the action button.
  // Keyboard actions outside the elemental mode still fire on keydown.
  const mayAim=()=>running&&!rig.filming&&!rig.clean&&torchReady()&&near?.kind==='fuel'
  let aimPointer=null
  for(const button of [action,prompt])button.addEventListener('pointerdown',e=>{
    if(e.button!==0||!mayAim()||aimPointer!==null)return
    if(fire.beginAim(e.pointerId)){
      aimPointer=e.pointerId
      if(button.hasPointerCapture(e.pointerId)||e.isTrusted)try{button.setPointerCapture(e.pointerId)}catch{}
    }
  },aimOptions)
  function liftPointer(e){
    if(e.pointerId!==aimPointer)return
    aimPointer=null
    if(fire.endAim(e.pointerId)&&e.type==='pointerup'&&mayAim())use(near)
  }
  addEventListener('pointerup',liftPointer,aimOptions)
  addEventListener('pointercancel',liftPointer,aimOptions)
  addEventListener('keyup',e=>{
    if(fire.endAim(e.code)&&mayAim())use(near)
  },aimOptions)
  function clearAim(){
    aimPointer=null;fire.cancelAim()
  }
  addEventListener('blur',clearAim,aimOptions)
  addEventListener('keydown', (e) => {
    if(theater.active)return
    if (!running || preview || e.ctrlKey || e.metaKey || rig.filming) return
    if(!wheel.active&&vertical.key(e))return
    if(e.repeat)return
    if(wheel.active){
      if(e.code==='KeyC'||e.code==='KeyY')wheel.switchView()
      if(['KeyE','Space'].includes(e.code))getOff()
      return
    }
    if(e.code==='KeyC'){rig.command('camera',yaw);return}
    if(e.code==='KeyY'){rig.command(rig.pov?'third':'pov',yaw);return}
    if(vertical.busy)return
    if(e.code==='KeyJ')return jump()
    if(sea.active||vault)return
    if(e.code==='KeyB'){requestRide('board');return}
    if(e.code==='KeyG'&&(bike.mounted||near?.kind!=='pet')){requestRide('bajaj');return}
    if(e.code==='KeyV'){requestRide('vespa');return}
    if(e.code==='KeyQ'){requestRide('bike');return}
    if(e.code==='KeyK'){bell();return}
    if(e.code==='KeyX'){brake(true);return}
    if(bike.mounted&&['KeyJ','KeyH'].includes(e.code))return
    if(e.code==='KeyH'&&!gear.held&&!toys.held&&!flock.held&&!crossing)
      tricks.act('wave',player)
    if(e.code==='KeyF'&&tricks.seated)tricks.act('sit',player)
    if(e.code==='KeyF'&&flock.held)toggle(flock.held)
    if (e.code === 'KeyF' && toys.held) toggle(toys.held)
    if (e.code === 'KeyF' && gear.held) toggle(gear.held)
    if (e.code === 'KeyG' && near?.kind === 'pet' && eligible(near)) toggle(near)
    if (e.code === 'KeyP' && near?.rig && (near.kind === 'cat' || near.kind === 'pet')) pet(near)
    if(e.code==='KeyR')rig.command('reset',yaw)
  },aimOptions)
  let oldW = 0,
    oldH = 0
  let renderRatio=1,adaptive=1,windowMs=0,windowCount=0,steady=0
  function resize(force=false) {
    const {width:innerWidth,height:innerHeight}=viewport()
    // A change to the drawing buffer must preserve held keys and touch drags.
    if (force!==true && oldW === innerWidth && oldH === innerHeight && quality === opt.quality) return
    oldW = innerWidth
    oldH = innerHeight
    const a = innerWidth / innerHeight,
      q = ['low', 'mid', 'high'].indexOf(opt.quality)
    cam.aspect = a
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(adaptive*(renderRatio=Math.min(
        devicePixelRatio,
        navigator.maxTouchPoints ? ((navigator.deviceMemory || 4) < 4 ? 1 : 1.44) : 2,
        [1, 1.55, 2][q],
        Math.sqrt([.80e6, 1.66e6, 4e6][q] / (innerWidth * innerHeight)),
      )))
    renderer.setSize(innerWidth, innerHeight,false)
    renderer.setViewport(0,0,innerWidth,innerHeight)
    if (quality !== opt.quality) {
      quality = opt.quality
      renderer.shadowMap.enabled = q !== 0
      if (sun.shadow.map) {
        sun.shadow.map.dispose()
        sun.shadow.map = null
      }
      sun.shadow.mapSize.setScalar(
        navigator.maxTouchPoints||q!==2 ? 1024 : 2048,
      )
      renderer.shadowMap.needsUpdate = true
      detail.forEach((o) => (o.visible = q > 0))
    }
  }
  const recover=()=>resize(true)
  addEventListener('nostalgia-layout',recover,aimOptions)
  const distance = (o) => Math.hypot(o.x - x, o.z - z)
  const cinemaVisit=visits.find(o=>o.id==='cinema')
  const canWatch=()=>!gear.held&&!flock.held&&!toys.held&&!stepOn&&!gear.busy&&eligible(cinemaVisit)
  const eligible = (o) => {
    if(o.frozen||fire.locked(o.id))return false
    if(o===extras.phone||o===extras.broom)return handsFree()&&distance(o)<(o===extras.broom?1.18:1.46)
    if(o===gate||o.kind==='ride')return !gear.busy&&!sea.active&&!gear.held&&!flock.held&&!toys.held&&distance(o)<1.57
    if(o.kind==='sea')return sea.near(x,z)===o
    if(vertical.busy||sea.active)return false
    if(o.kind==='vehicle')return !gear.held&&!toys.held&&!flock.held
    if (toys.held?.type === 'seat' || (o.kind && toys.held)) return false
    if(o.kind==='visit')return (o.id==='cinema'?Math.abs(x-12)<3.52&&z>29.66&&z<36.37:distance(o)<(o.id==='bedroom'?2.02:1.57)) && (o.id!=='bedroom'||z<.21)
    if(bike.mounted&&['cat','pet','wild'].includes(o.kind))return false
    if(o.crab&&(o.dropping||o.active))return false
    if(o.unreachable || o.kind==='wild'&&distance(o)>1.22)return false
    if ((gear.held||flock.held) && o.kind) return false
    if ((o.kind==='cat'||o.kind==='pet') && gear.busy) return false
    if ((o.kind === 'cat' || o.kind === 'pet') && distance(o)>.82) return false
    if (o.kind === 'prop' && o.type === 'seat' && z < o.z - 0.09) return false
    if (o.kind && o.active) return false
    if (!o.kind && !o.name) return canPlayAt(o, x, z, street.free)
    if (distance(o) > (o.name ? 1.9 : 2.14)) return false
    for (let i = 0.1; i < 1 - (o.name ? 0.15 : 1.15) / distance(o); i += 0.1)
      if (!street.free(x + (o.x - x) * i, z + (o.z - z) * i)) return false
    return true
  }
  function pet(o) {
    if (!eligible(o)) return
    mount(false)
    yaw = Math.atan2(o.x - x, o.z - z)
    gear.petStray(o, x, z)
    path = []
    hint.hidden = true
  }
  function jump(){
    if(sea.active||vault||crossing||stepOn||tricks.seated||bike.mounted||gear.held||gear.busy||toys.held||flock.held)return
    const rail=!tricks.skating&&railJump(x,z,street.free)
    if(!rail)return
    vault=rail;path=[];pickup=selected=null;velX=velZ=0
  }
  function use(o) {
    if(!running||vault||crossing||stepOn||theater.active)return
    if(!o){const held=gear.held||flock.held||toys.held;return held?toggle(held):jump()}
    if(o.kind==='fuel'){
      if(torchReady()){fire.near(x,z,yaw);fire.shoot()}
      return
    }
    if(!eligible(o))return
    if(o===extras.broom){toggleTravel(true);return}
    if(o===extras.phone){path=[];velX=velZ=0;yaw=Math.atan2(o.x-x,o.z-z);extras.call(t,hint);return}
    if(o===gate||o.kind==='ride'){
      if(!dismount())return
      if(fire.on)fire.toggle()
      rig.stop();rig.enable(false);controls.enable(false);entry=0
      path=[];velX=velZ=0;selected=null;pickup=null;tricks.reset()
      wheel.enter(o.id)
      return
    }
    if(o.kind==='sea'){
      path=[];pickup=selected=null;velX=velZ=0;stepHeight=null
      ;[x,z,yaw]=sea.use(o,x,z,yaw)
      sea.depth=sea.depthAt(x,z)
      callbacks.effect?.('splash');previous=null;return
    }
    if(o.kind==='vehicle'){requestRide(o.id);return}
    if(o.id==='cinema'){
      if(!dismount())return
      if(fire.on)fire.toggle()
      pickup=selected=null;entry=0;tricks.reset()
      rig.stop();controls.enable(false);rig.enable(false);path=[];velX=velZ=0;hud.hidden=true
      theater.open();return
    }
    mount(false)
    if(o.seat){
     if(gear.held||flock.held)return
     path=[];velX=velZ=0;tricks.act('sit',player,o);return
    }
    if(o.id==='bedroom'){
     path=[];tricks.reset();velX=velZ=0
     import('./bedroom.js').catch(()=>{});crossing={x,z,u:0,door:o}
     return
    }
    if(o.kind==='visit'){path=[];callbacks.use(o);return}
    if(tricks.skating||tricks.seated)tricks.reset()
    if (o.kind === 'pet') return pet(o)
    if (o.kind) return toggle(o)
    player.greet()
    path = []
    hint.hidden = true
    callbacks.use(o)
  }
  const beach={id:'beach',title:['Area Pantai','Beach']}
  function focus() {
    const next = beachDistance(x,z)<5.7?beach:z>20.6&&x<7.5?zones.find(a=>a.id==='fair'):[...zones, ...landmarks].reduce((best, v) => (distance(v) < distance(best) ? v : best))

    const label = translate
    if (zone !== next) {
      zone = next
      $('#place span').textContent = label(zone.title)
      callbacks.visit(zone.id)
    }
    const rank = o => reach(o,x,z) + (o.kind === 'cat' ? 5 : o.kind === 'pet' ? 3 : 0)
    near =
      selected && eligible(selected)
        ? selected
        : [...points,...flock.animals,...shoreLife.crabs].filter(eligible).sort((a, b) => rank(a) - rank(b))[0]
    const ride=bike.mounted?bike.id:tricks.skating?'board':''
    let candidate=rideButtons.find(o=>o.id===ride)
    if(!candidate&&!pickup&&!stepOn&&!selected&&!tricks.seated){
     for(const o of rideButtons)Object.assign(o,garage[o.id])
     candidate=rideButtons.filter(o=>eligible(o)&&distance(o)<1.37).sort((a,b)=>distance(a)-distance(b))[0]
     if(near&&candidate){
      const pet=near.kind==='pet'||near.kind==='cat'
      if(distance(near)<Math.min(1.1,distance(candidate)+(pet?.28:0)))candidate=null
     }
    }
    if(candidate)near=candidate
    if(!pickup&&!stepOn)for(const station of stations)if(eligible(station))near=station
    if(eligible(gate)&&!pickup&&!stepOn)near=gate
    if(!ride&&!gear.busy&&!gear.held&&!flock.held&&!toys.held&&!stepOn&&!tricks.seated){
      const launch=sea.near(x,z)
      if(launch)near=launch
    }
    const holding=gear.held||flock.held||toys.held
    if(holding&&!tricks.seated)near=null
    if(eligible(extras.broom)&&(!candidate||distance(extras.broom)<distance(candidate)))near=extras.broom
    if(eligible(extras.phone))near=extras.phone
    if(torchReady())near=fire.near(x,z,yaw)
    const context=near?.kind==='vehicle'
    const labelRide=say(ride?'down':near?.id)
    if (near !== previous || !!holding!==(action.dataset.holding==='1') || action.dataset.ride!==(context?labelRide:'')) {
      action.dataset.holding=holding?'1':'0'
      action.dataset.ride=context?labelRide:''
      if (near === mini || previous === mini) $('#place span').textContent = label(near === mini ? ['Bengkel Balap','Racing Workshop'] : zone.title)
      previous = near
      gearButtons()
      prompt.hidden = !near
      action.disabled = false
      const key = context||near===gate||near?.kind==='ride'||near?.kind==='fuel'||near?.kind==='sea'?'play':['visit','prop','wild'].includes(near?.kind) ? 'play' : near?.kind === 'pet' ? 'pet' : near?.kind || 'play'
      if(near?.seat&&tricks.seated)action.disabled=false
      if (near?.menu) warm(near.id)
      action.innerHTML = icon(key)
      action.setAttribute('aria-label', ['visit','prop','wild'].includes(near?.kind) ? label(near.title) : label(key))
      prompt.textContent = 
        ['visit','prop','wild'].includes(near?.kind)
          ? label(near.title)
          : near?.kind
            ? label(key)
            : near
              ? label(key) + ' · ' + (near.name || label(near.title))
              : ''
      if (near && !near.kind && !near.name) action.setAttribute('aria-label', prompt.textContent)
      if(context){
       action.innerHTML=symbol(near.id);action.setAttribute('aria-label',labelRide)
       prompt.textContent=labelRide
      }
      if(near?.seat||near?.type==='seat'){action.innerHTML=symbol('sit');prompt.textContent=say('seat');action.setAttribute('aria-label',say('seat'))}
      if(!near||near.kind==='sea'){
       const caption=!near?(sea.active?say('swim'):tr('Lompati pagar','Vault fence')):say(sea.riding?'down':near.id)
       action.innerHTML=symbol(!near&&!sea.active?'jump':'waves')
       action.setAttribute('aria-label',caption)
       if(near)prompt.textContent=caption
       else if(sea.active){action.hidden=true}
      }
      if(near?.kind==='ride'){action.innerHTML=symbol('wheel');prompt.textContent=label(near.title);action.setAttribute('aria-label',prompt.textContent)}
      if(near===gate){action.innerHTML=symbol('wheel');action.setAttribute('aria-label',say('wheel'));prompt.textContent=say('wheel')}
      if(near?.id==='portal'||near?.id==='bedroom')action.innerHTML=symbol('door')
      if(near?.kind==='wild')action.innerHTML=symbol('bird')
      if(near?.icon)action.innerHTML=near.icon
      if(near?.kind==='cat'||near?.kind==='pet')action.innerHTML=symbol('cat')
      if(near?.id==='boat'||near?.id==='speedboat')action.innerHTML=symbol('boat')
      if(!near&&holding){
       action.innerHTML=flock.held?.crab?flock.held.icon:symbol(gear.held?'cat':flock.held?'bird':'wave')
       action.setAttribute('aria-label',say('drop'))
      }
      if(near?.kind==='fuel'){
       action.innerHTML=symbol('fire');prompt.textContent=fire.caption();action.setAttribute('aria-label',fire.caption())
      }
      action.hidden=!!(!near&&sea.active)
      const labelText=action.getAttribute('aria-label')||''
      action.dataset.label=near?.crab?tr('Angkat','Pick up'):near===extras.broom?tr('Naik Sapu','Ride Broom'):near===extras.phone?tr('Angkat','Pick up'):!near?(holding?say('drop'):''):near.kind==='wild'?say('cat'):
       ['cat','pet'].includes(near.kind)?say(near.kind):['bedroom','portal','wheel'].includes(near.id)?say(near.id):
       near.seat?say('seat'):near.kind==='fuel'||context||near.kind==='sea'||labelText.length<=16?labelText:say('play')
      action.classList.toggle('longLabel',action.dataset.label.length>11)
      action.classList.remove('arrive')
      if(near||holding){void action.offsetWidth;action.classList.add('arrive')}
      prompt.dataset.id = near?.id || ''
    }
  }
  const projected=new T.Vector3()
  const project = (o) => projected.set(o.x, o.name ? 1.1 : o.kind === 'cat' || o.kind === 'pet' ? .20 + set.floorY(o.x,o.z) : .66, o.z).project(cam)
  hud.onclick = (e) => {
    const b = e.target.closest('button')
    if (!running) return
    if(crossing)return
    if(b===hint){hint.hidden=true;return}
    if (rig.clean){if(!rig.dragged)rig.stop();return}
    if(b?.dataset.clean){rig.command('clean',yaw);return}
    if(b?.dataset.height||e.target.closest('#heights'))return
    if(vertical.busy&&!b?.dataset.flame&&!(b===action&&torchReady())&&!(b?.dataset.cam||['pause','camera','quick','phone'].includes(b?.dataset.action)||e.target.closest('#place')))return
    if(b?.dataset.flame)return (previous=null,fire.select(b.dataset.flame))
    if(b?.dataset.emote){
      if(sea.active||vault)return
      if(flock.held||toys.held){hint.textContent=tr('Lepaskan dulu untuk bergerak bebas ×','Put it down to move freely ×');hint.hidden=false;return}
      if(b.dataset.emote==='board')return requestRide('board')
      if(cycles[b.dataset.emote])return requestRide(b.dataset.emote)
      if(b.dataset.emote==='cycleBell')return bell()
      if(b.dataset.emote==='brake')return
      if(!bike.mounted)tricks.act(b.dataset.emote,player)
      return
    }
    if (!b && e.target.closest('#place')) {
      const order = ['auto', 'morning', 'noon', 'evening', 'night']
      const idx = order.indexOf(opt.timeOfDay || 'auto')
      opt.timeOfDay = order[(idx + 1) % order.length]
      hint.textContent = translate('timeOfDay') + ': ' + translate(opt.timeOfDay) + '   ×'
      hint.hidden = false
      callbacks.save()
      return
    }
    if (rig.filming || b?.dataset.action === 'camera' || b?.dataset.cam) {
      rig.command(b?.dataset.cam || b?.dataset.action, yaw)
      return
    }
    if (b?.dataset.catExtra && near && eligible(near)) {
      if (near.kind === 'cat') pet(near)
      if (near.kind === 'pet') toggle(near)
      return
    }
    if (b?.dataset.drop) return toggle(b.dataset.drop==='wild'?flock.held:b.dataset.drop === 'prop' ? toys.held : gear.held)
    if (b?.dataset.action) rig.stop()
    if(b?.dataset.action==='phone'&&(flock.held||toys.held)){
     hint.hidden=false;hint.textContent=tr('Lepaskan dulu sebelum memakai hape ×','Put it down before using the phone ×');return
    }
    if (b === hint) hint.hidden = true
    else if (b === action || b === prompt) {
      if(near?.kind==='fuel'&&e.detail>0)return
      use(near)
    }
    else if (b) callbacks.open(b.dataset.action)
    else if (e.target === hud && !rig.dragged) {
      const hit = points
        .filter(eligible)
        .map((o) => {
          const u = project(o)
          return [
            Math.abs(u.z) > 1
              ? Infinity
              : Math.hypot(
                  ((u.x + 1) * innerWidth) / 2 - e.clientX,
                  ((1 - u.y) * innerHeight) / 2 - e.clientY,
                ),
            o,
          ]
        })
        .sort((a, b) => a[0] - b[0])[0]
      if (hit && hit[0] < Math.max(44, innerHeight * 0.11)) {
        if (hit[1].kind==='pet' || hit[1].kind==='cat') selected=hit[1]
        use(hit[1])
      }
    }
  }
  hud.oncontextmenu = (e) => e.preventDefault()
  let controlsMoving=false
  function move(dt) {
    if(theater.active)return
    if(wheel.active)return
    if(vault){
      const v=vault,ss=T.MathUtils.smoothstep
      const u=v.u=Math.min(1,v.u+dt/1.07)
      const k=ss(u,.272,.76)
      const rise=ss(u,.244,.512),fall=ss(u,.51,.897)
      const arc=Math.sin(Math.PI*.5*(rise+fall))
      const press=ss(u,.07,.231)*(1-ss(u,.246,.382))
      const bend=Math.sin(Math.PI*ss(u,0,.246))+.75*Math.sin(Math.PI*ss(u,.803,1))
      x=T.MathUtils.lerp(v.x,v.x1,k);z=T.MathUtils.lerp(v.z,v.z1,k);yaw=v.yaw
      player.root.position.set(x,set.floorY(x,z)+1.335*arc-.068*bend,z)
      player.contact.visible=arc<.08
      player.animate(t,dt,0,yaw,{vault:arc,plant:v.hand,plantWeight:press,air:arc,press:bend,night:curNight})
      fx=T.MathUtils.damp(fx,x,17,dt);fz=T.MathUtils.damp(fz,z,17,dt)
      if(u===1){vault=null;stepHeight=null;callbacks.step('grass')}
      return
    }
    if(crossing){
      const c=crossing
      if(c.exit){
       c.u=Math.min(1,c.u+dt*.85)
       const k=T.MathUtils.smoothstep(c.u,0,.86)
       x=0;z=-2.54+k*1.93;yaw=0
       set.doorway(1-T.MathUtils.smoothstep(c.u,.26,.94))
       player.root.position.set(x,set.floorY(x,z),z)
       player.animate(t,dt,c.u>.86?0:1.58,0,{night:curNight})
       stepHeight=player.root.position.y;fx=x;fz=z
       if(c.u===1)crossing=null
       return
      }
      c.u=Math.min(1,c.u+dt*.81)
      const phase=T.MathUtils.smoothstep(c.u,0,.63)
      x=c.x*(1-phase);z=T.MathUtils.lerp(c.z,-1.94,phase)-.66*T.MathUtils.smoothstep(c.u,.69,1)
      yaw=Math.PI
      set.doorway(T.MathUtils.smoothstep(c.u,.18,.56))
      player.root.position.set(x,set.floorY(x,z),z)
      player.animate(t,dt,1.34,yaw,{night:curNight,item:c.u>.46&&c.u<.77})
      fx=x;fz=z
      if(c.u===1){
        crossing=null;x=0;z=-1.74
        callbacks.use(c.door)
      }
      return
    }
    if(pickup&&!path.length){
      const p=garage[pickup]
      if(Math.hypot(x-p.x,z-p.z)<(pickup==='bajaj'?1.58:.92)){
        stepOn={k:pickup,p,ox:x,oz:z,x,z,u:0,turn:Math.atan2(Math.sin(p.yaw-yaw),Math.cos(p.yaw-yaw))}
        velX=velZ=0
      }
      pickup=null;hint.hidden=true
    }
    if(stepOn){
      const s=stepOn,p=s.p
if(s.k==='bajaj'){
 const cab=cycles.bajaj,land=s.exit?s.spot:s,u=s.u=Math.min(1,s.u+dt/1.48)
 const side=(land.x-p.x)*Math.cos(p.yaw)-(land.z-p.z)*Math.sin(p.yaw)>0?1:-1
 cab.open=cab.doors(u,side)
 const phase=T.MathUtils.smoothstep(u,.292,.685),walk=s.exit?phase:1-phase
 cab.speed=cab.bank=cab.steer=0;cab.brake=true
 cab.place(p.x,p.z,p.yaw,curNight)
 cab.landing=land;cab.exit=walk
 x=T.MathUtils.lerp(p.x,land.x,walk);z=T.MathUtils.lerp(p.z,land.z,walk)
 yaw=p.yaw-(s.turn||0)*T.MathUtils.smoothstep(walk,.54,1)*(1-T.MathUtils.smoothstep(u,.015,.29))
 player.root.position.set(x,set.floorY(x,z),z)
 player.animate(t,dt,0,yaw,{night:curNight,cycle:cab})
 player.root.position.lerp(landingTarget.set(x,set.floorY(x,z),z),T.MathUtils.smoothstep(walk,.77,1))
 fx=T.MathUtils.damp(fx,x,14,dt);fz=T.MathUtils.damp(fz,z,14,dt)
 if(u>=1){
  cab.exit=0;cab.brake=false;stepOn=null;stepHeight=null
  if(s.exit){x=p.x;z=p.z;mount(false);x=land.x;z=land.z;player.root.position.set(x,set.floorY(x,z),z)}
  else{bike=cab;mount(true)}
 }
 return
}
      if(s.exit){
        const u=s.u=Math.min(1,s.u+dt/.94),k=T.MathUtils.smoothstep(u,.35,.94)
        bike.exit=u;bike.speed=s.speed*(1-T.MathUtils.smoothstep(u,0,.31))
        bike.brake=u<.35
        if(bike.speed>.001){
          const dx=Math.sin(yaw)*bike.speed*dt,dz=Math.cos(yaw)*bike.speed*dt
          if(scooterClear(x+dx,z+dz)&&scooterClear(x+dx+.58*Math.sin(yaw),z+dz+.58*Math.cos(yaw))&&walkable(s.spot.x+dx,s.spot.z+dz)){
           x+=dx;z+=dz;s.spot.x+=dx;s.spot.z+=dz
           bike.roll+=Math.hypot(dx,dz)/.243
          }else s.speed=bike.speed=0
        }
        bike.bank=-.092*T.MathUtils.smoothstep(u,.03,.34)
        bike.place(x,z,yaw,curNight)
        bike.landing=s.spot
        player.root.position.set(x,set.floorY(x,z),z)
        player.animate(t,dt,0,yaw,{night:curNight,cycle:bike})
        const settle=T.MathUtils.smoothstep(u,.72,1)
        player.root.position.lerp(landingTarget.set(s.spot.x,set.floorY(s.spot.x,s.spot.z),s.spot.z),settle)
        fx=T.MathUtils.damp(fx,x+k*(s.spot.x-x),14,dt);fz=T.MathUtils.damp(fz,z+k*(s.spot.z-z),14,dt)
        if(u>=1){
          bike.exit=0;bike.brake=false;mount(false);x=s.spot.x;z=s.spot.z
          player.root.position.set(x,set.floorY(x,z),z)
          stepOn=null;stepHeight=null
        }
        return
      }
      s.u=Math.min(1,s.u+dt/.51)
      const f=T.MathUtils.smoothstep(s.u,0,1),lift=Math.sin(Math.PI*f)
      x=T.MathUtils.lerp(s.ox,p.x,f);z=T.MathUtils.lerp(s.oz,p.z,f)
      yaw=p.yaw-(1-f)*s.turn
      player.root.position.set(x,set.floorY(x,z)+lift*(s.k==='board'?.136:.183),z)
      player.animate(t,dt,1.41*lift,yaw,{night:curNight,press:lift*.66})
      fx+=.2*(x-fx);fz+=.2*(z-fz)
      if(s.u>=1){
        stepOn=null
        if(cycles[s.k]){bike=cycles[s.k];mount(true)}
        else {tricks.act('board',player);player.root.rotation.y=yaw}
      }
      return
    }
    let [a,b]=gear.busy||gear.petting||extras.calling?[0,0]:controls.axes()
    if(preview==='phone'&&(pad.x||pad.z)){a=pad.x*4.6;b=pad.z*4.6}
    if (gear.busy||gear.petting||extras.calling) velX = velZ = 0
    controlsMoving=!!(a||b)
    const direction=preview==='phone'?lensAngle:rig.az
    const ca=Math.cos(direction),sa=Math.sin(direction)
    let dx = a * ca + b * sa,
      dz = b * ca - a * sa
    if(vertical.flight){
      const f=vertical.fly(dx,dz,dt,t)
      x=fx=f.x;z=fz=f.z;yaw=f.yaw;stepHeight=null
      player.contact.visible=false
      player.root.position.set(x,f.y,z)
      if(f.broom)extras.fly(f,t)
    const state={flight:f,mood:'happy',night:curNight}
    if(torchReady())fire.pose(t,dt,state)
    player.animate(t,dt,0,yaw,state)
      if(!vertical.flight){if(f.broom){extras.park(f.landingPad||f);callbacks.save()}player.contact.visible=true;previous=null;action.dataset.ride='change';callbacks.step('grass')}
      return
    }
    if ((a || b || path.length) && toys.held?.type === 'seat') toggle(toys.held)
    if (a || b) {
      pickup=null
      path = []
      hint.hidden = true
      selected = null
    }
    if(sea.depth&&!sea.riding){dx*=1-.52*sea.depth;dz*=1-.52*sea.depth}
    if(tricks.skating){dx*=1.73;dz*=1.73}
    const auto = path.length > 0
    const maxAuto = 4.45
    if (auto) {
      const [u, v] = path[0],
        l = Math.hypot(u - x, v - z),
        s = Math.min(maxAuto, l / dt)
      dx = ((u - x) * s) / (l || 1)
      dz = ((v - z) * s) / (l || 1)
      if (l <= dt * maxAuto + 0.001) path.shift()
    }
    const px=x,pz=z
    if(sea.riding){
      ;[x,z,yaw]=sea.drive(x,z,yaw,dx,dz,dt)
    }else if(bike.mounted){
      ;[x,z,yaw]=bike.drive(x,z,yaw,dx,dz,dt)
    }else{
      const blend = auto ? 1 : 1 - Math.exp(-dt * (tricks.skating?5.9:24))
      if(!auto&&controlsMoving&&!tricks.skating){
        // Ease speed, not the world-space heading, when the player turns the camera.
        const length=Math.hypot(dx,dz)
        const speed=T.MathUtils.lerp(Math.hypot(velX,velZ),length,blend)
        velX=length?dx*speed/length:0;velZ=length?dz*speed/length:0
      }else{
        velX += (dx - velX) * blend
        velZ += (dz - velZ) * blend
      }
      const allowOcean=!auto&&!tricks.skating&&!tricks.seated&&!gear.held&&!flock.held&&!toys.held&&!gear.busy
      const pass=(u,v)=>(!vertical.dive||!rock(u,v,-vertical.dive.y-.86,.54))&&(street.free(u,v)||allowOcean&&sea.open(u,v))
      const vehicle=tricks.skating?'board':''
      const validStep=(a,b)=>pass(a,b)&&(space(a,b,vehicle)||!space(x,z,vehicle))
      if(tricks.skating&&!(px< -25.27&&Math.abs(pz-17.75)<1.52)){
        // Remove only the inward normal component, keeping motion along the strand.
        const dist=beachDistance(x,z)
        if(dist<.74){
          const nx=beachDistance(x+.03,z)-beachDistance(x-.03,z)
          const nz=beachDistance(x,z+.03)-beachDistance(x,z-.03)
          const len=Math.hypot(nx,nz)||1
          const inward=Math.min(0,(nx*velX+nz*velZ)/len)
          const coast=1-T.MathUtils.smoothstep(dist,.17,.74)
          const f=coast*inward/len
          velX-=f*nx;velZ-=f*nz
          // A head-on push brakes in the soft sand. Diagonal input still glides.
          const pressure=-inward/Math.max(.001,Math.hypot(dx,dz))
          const drag=Math.exp(-dt*6.2*coast*T.MathUtils.smoothstep(pressure,.08,.24))
          velX*=drag;velZ*=drag
        }
      }
      // Move out of invalid overlaps at walking speed, never through walls.
      const vx=velX,vz=velZ
      if (validStep(x + velX * dt, z)) x += velX * dt
      else velX=0
      if (validStep(x, z + velZ * dt)) z += velZ * dt
      else velZ=0
      if(!vertical.dive&&!auto&&x===px&&z===pz&&Math.hypot(vx,vz)>.18){
        const a=Math.atan2(vx,vz),step=Math.min(2.5,Math.hypot(vx,vz))*dt
        const trapped=!pass(x,z)||!space(x,z,vehicle)
        // Glance along narrow obstacles. A flat wall still stops the player.
        const round=!!sea.near(x,z)||poles.some(([u,v])=>Math.hypot(x-u,z-v)<.72)
        search:for(const r of (trapped?[.04,.12,.24,.38,.56]:[step])){
          for(const delta of (trapped?[0,.65,-.65,1.3,-1.3,2,-2,2.7,-2.7,Math.PI]:round?[.39,-.39,.81,-.81,1.19,-1.19,1.53,-1.53,1.571,-1.571]:[.39,-.39,.81,-.81,1.19,-1.19])){
            const u=Math.sin(a+delta),v=Math.cos(a+delta)
            if(pass(x+r*u,z+r*v)&&space(x+r*u,z+r*v,vehicle)){
              x+=u*Math.min(r,step);z+=v*Math.min(r,step);break search
            }
          }
        }
      }
      if (auto && !path.length) velX = velZ = 0
    }
    const d=Math.hypot(x-px,z-pz)
    if(!bike.mounted&&!sea.riding){
      if(d>.00001)yaw=Math.atan2(x-px,z-pz)
      walking+=d
    }
    if (walking > 0.79) {
      walking = 0
      const onWood = [16, 25, 35].some((a) => Math.abs(a - x) < 1.0 && z > 5.4 && z < 9.0)
      const onGrass = (Math.abs(x) < 6.5 && z > 9.0 && z < 17.5) || x > 20.5
      if(!sea.active)callbacks.step(onWood ? 'wood' : onGrass ? 'grass' : 'road')
    }
    player.root.position.set(
      x,
      set.floorY(x,z),
      z,
    )
    const state = { ...gear.state(dt), ...flock.pose(dt), ...toys.pose(player.root, t, dt) }
    if (near && d < 0.002) {
      const a = Math.atan2(near.x - x, near.z - z) - yaw
      state.lookAt = Math.sin(a)
      if (!state.mood && !gear.held && !state.item) state.mood = 'curious'
    }
    if (gear.cat.from && !gear.held) state.mood = 'sad'
    state.camAz = Math.atan2(cam.position.x - x, cam.position.z - z)
    state.night = curNight
    state.breeze=1-T.MathUtils.smoothstep(beachDistance(x,z),1,10);state.speed=d/dt
    const floor=player.root.position.y
    stepHeight=stepHeight===null?floor:Math.max(floor,T.MathUtils.damp(stepHeight,floor,23,dt))
    player.root.position.y=stepHeight
    let facing=yaw
    if(bike.mounted){
      if(bike.id==='bajaj')bike.sync()
      bike.settle(dt)
      bike.place(x,z,yaw,curNight)
      state.cycle=bike
    }else facing=tricks.step(dt,player,yaw,d/dt,state,a||b||auto)
    const wet=sea.active
    const heading=sea.animate(x,z,yaw,t,dt,d/dt,state,player)
    if(vertical.dive){
      vertical.diveStep(x,z,yaw,dt,sea.active&&!sea.riding)
      if(!vertical.dive){previous=null;action.dataset.ride="change"}
      if(vertical.dive){
       player.root.position.y-=vertical.dive.y
       state.dive=vertical.dive
       state.mood='happy'
      }
    }
    if(sea.active)facing=heading
    if(!sea.riding&&sea.depth>.7&&Math.floor((t-dt)*1.6)!==Math.floor(t*1.6)&&d>.018&&t>sea.lastSplash+.48){sea.lastSplash=t;callbacks.effect?.('splash')}
    if(wet!==sea.active){callbacks.effect?.('splash');action.dataset.ride='change'}
    if(tricks.seated?.seat)yaw=facing
    if(preview==='phone'&&!vertical.busy&&!bike.mounted&&!sea.riding&&!tricks.skating){
      if(state.water==='swim'){player.root.position.y-=.131*sea.effort*sea.depth;state.swimming=0;state.inhale=0;state.stroke=.31*Math.sin(t*1.9)}
      if(state.water==='surf'){state.lean=0;state.stroke=.2*Math.sin(t*1.7)}
      state.phone=true;state.selfie=selfie;state.catCam=!!gear.held;state.mood=selfie?"happy":state.mood
      facing=selfie?lensAngle:lensAngle+Math.PI
      state.lookAt=0
    }
    if(handsFree())fire.pose(t,dt,state)
    else fire.cancelAim(true)
    if(extras.calling)extras.handset(t,player.root,state)
    player.animate(t,dt,d/dt,facing,state)
    const follow = 1 - Math.exp(-dt * 8)
    fx += (player.root.position.x - fx) * follow
    fz += (player.root.position.z - fz) * follow
  }
  const lowShade=shadow(actors,0,0,1.11,.82)
  lowShade.material=lowShade.material.clone()
  const contactProbe=new T.Vector3(),target20=new T.Vector3(),dir20=new T.Vector3(),hit20=new T.Vector3()
  const ray20=new T.Ray(target20,dir20),catTarget={position:null,rotation:{y:0},userData:{}}
  const povKey=document.createElement('button')
  povKey.id='switchEye';povKey.className='round';hud.append(povKey)
  povKey.onclick=e=>{e.stopPropagation();rig.command(rig.pov?'third':'pov',yaw)}
  function draw(dt) {
    toys.draw(t, dt, player.root)
    rig.update(fx, fz, dt, player.root)
    const pov=rig.pov&&!preview&&!wheel.active
    player.view(pov)
    const switched=pov!==wasPov
    if(povKey.dataset.state!==String(pov)+opt.lang){
      povKey.dataset.state=String(pov)+opt.lang
      povKey.innerHTML=symbol(pov?'orbit':'pov')
      povKey.title=povKey.ariaLabel=pov?tr('Kamera bebas','Free orbit'):'POV'
    }
    wasPov=pov
    windKite(t,cam.position,opt.weather)
    propeller(player,vertical.flight?.broom?null:vertical.flight,pov||lensLive&&!selfie||rig.filming)
    const fly=vertical.flight
    extras.tick(t,fly,gear.cat)
    rotorWind.value.set(x,fly?fly.y+1.45:0,z,fly?.broom?0:fly?.rpm||0)
    lowShade.visible=false
    if(fly&&beachDistance(x,z)>0){
      const floor=set.floorY(x,z),rise=Math.max(0,fly.y-floor)
      lowShade.visible=rise<9
      lowShade.position.set(x+.066*rise,floor+.026,z-.041*rise)
      lowShade.material.opacity=.61*(1-T.MathUtils.smoothstep(rise,.07,9))
      lowShade.scale.setScalar(.68+rise*.235)
    }
    if(vertical.flight&&!pov){
      const f=vertical.flight
      const altitude=T.MathUtils.smoothstep(f.y,1,12)
      const v=target20.set(x,f.y+.9,z)
      const high=T.MathUtils.smoothstep(f.y,18,72)
      const tilt=T.MathUtils.clamp(.214+.40*altitude+.865*high+rig.pitch,-1.53,1.539)
      const r=rig.range+high*(cam.aspect<1?3:1.8)
      if(high>0){
        const angle=T.MathUtils.radToDeg(2*Math.atan(.609/Math.min(1,cam.aspect)))
        cam.fov=T.MathUtils.lerp(cam.fov,Math.min(116,angle),high)
        cam.updateProjectionMatrix()
      }
      cam.position.set(x+Math.sin(rig.az)*r*Math.cos(tilt),v.y+r*Math.sin(tilt),z+Math.cos(rig.az)*r*Math.cos(tilt))
      cam.position.y=Math.max(cam.position.y,.32+set.floorY(cam.position.x,cam.position.z))
      // Frame the whole coast without a yaw reversal at the zenith.
      const survey=high*(1-T.MathUtils.smoothstep(Math.abs(rig.pitch),.025,.46))
      if(survey>0){
        const mult=survey*r/Math.max(1,cam.position.y)
        v.x+=mult*(8.63-cam.position.x)+survey*(cam.position.x-x)
        v.z+=mult*(13.25-cam.position.z)+survey*(cam.position.z-z)
      }
      cam.lookAt(v)
      if(survey>0){
        const h=Math.max(.1,cam.position.y-v.y),dx=cam.position.x-v.x,dz=cam.position.z-v.z
        cam.rotation.set(-T.MathUtils.clamp(Math.PI/2-Math.atan2(dx*Math.sin(rig.az)+dz*Math.cos(rig.az),h),.1,2.23),rig.az,0,'YXZ')
        cam.rotateY(Math.atan2(dx*Math.cos(rig.az)-dz*Math.sin(rig.az),Math.hypot(h,dx*Math.sin(rig.az)+dz*Math.cos(rig.az))))
      }
    }
    if(pov){
      const head=player.joints.Head
      cam.position.copy(head.eyes);head.bone.localToWorld(cam.position)
      const swimming=sea.active&&!sea.riding
      if(swimming&&!vertical.dive)cam.position.y=Math.max(.133,cam.position.y)
      cam.rotation.set(T.MathUtils.clamp(-rig.pitch-(vertical.dive?.183:vertical.flight?.36:bike.mounted?.32:.08),-1.42,1.42),rig.az,0,'YXZ')
      cam.translateZ(bike.mounted?.079:-.084)
      cam.fov=cam.aspect<1?88:74;cam.updateProjectionMatrix()
      entry=0
    }
    if(!reefp&&beachDistance(x,z)<8)primeReef()
    if(diveWaiting&&reefModule){diveWaiting=false;if(canDive())vertical.submerge()}
    immersed=vertical.wet
    if(immersed&&!pov){
      const target=target20.copy(player.root.position);target.y+=.764
      const r=rig.range*.88
      const a=T.MathUtils.clamp(rig.pitch+.32,-1.42,1.42)
      cam.position.set(x+Math.sin(rig.az)*r*Math.cos(a),T.MathUtils.clamp(target.y+r*Math.sin(a),-7.18,-.34),z+Math.cos(rig.az)*r*Math.cos(a))
      cam.lookAt(target)
    }
    if(rig.dragged||controlsMoving)entry=0
    if(entry>0){
     entry=Math.max(0,entry-dt)
     const f=T.MathUtils.smoothstep(entry,0,1.55)
     cam.position.y+=5.3*f;cam.position.x-=3.5*f;cam.position.z+=3*f
     cam.lookAt(fx,1+f,fz)
    }
    if(preview==='portal'){
     cam.position.set(0,1.73,3.31)
     cam.fov=cam.aspect>1.1?42:54
     cam.lookAt(0,1.44,-2.71);cam.updateProjectionMatrix()
    }
    if(preview==='phone'&&lensLive){
     cam.fov=((selfie?(gear.held?50:41):62)+Math.max(0,1-cam.aspect)*24)/lens.zoom
     const y=player.root.position.y,dx=Math.sin(lensAngle),dz=Math.cos(lensAngle)
     if(selfie){
      const reach=vertical.busy?(cam.aspect<1?1.39:1.16):cam.aspect<1?1.18:gear.held?.986:.883,offset=gear.held?.047:cam.aspect<1?.015:.072
      const target=target20.set(x+offset*dz,y+(gear.held?1.039:1.124),z-offset*dx)
      if(vertical.busy){
        const head=player.joints.Head
        head.bone.localToWorld(target.copy(head.eyes))
        target.y-=.067
      }
      const dir=dir20.set(dx,Math.tan(lensPitch),dz).normalize()
      const ray=ray20,hit=hit20
      let len=reach
      ray.set(target,dir)
      if(!immersed)for(const b of solids)if(!b.containsPoint(target)&&ray.intersectBox(b,hit))len=Math.min(len,Math.max(.5,hit.distanceTo(target)-.09))
      cam.position.copy(target).addScaledVector(dir,len);cam.lookAt(target)
     }else{
      const head=player.joints.Head
      if(vertical.dive)head.bone.localToWorld(cam.position.copy(head.eyes))
      else cam.position.set(x,y+1.28,z)
      if(immersed)cam.position.y=Math.min(-.105,cam.position.y)
      target20.set(cam.position.x-dx,cam.position.y-Math.tan(lensPitch),cam.position.z-dz)
      cam.lookAt(target20)
     }
     cam.updateProjectionMatrix()
    }
    if(immersed){
      const p=cam.position
      // Retract the boom before it crosses the shelf or the village walls.
      if(!pov&&(!lensLive||selfie)){
       const v=dir20.subVectors(p,target20)
       for(let i=1;i<=20;i++){
        const q=hit20.copy(target20).addScaledVector(v,i*.05)
        if(q.y<seabed(q.x,q.z)+.24||rock(q.x,q.z,q.y,.145)){
          p.copy(target20).addScaledVector(v,Math.max(.056,(i-1)*.05));break
        }
       }
      }
      p.y=T.MathUtils.clamp(p.y,Math.min(-.12,seabed(p.x,p.z)+.24),-.105)
      if(!pov||lensLive)cam.lookAt(target20)
    }
    flock.update(t,preview&&!lensLive?0:dt,player.root,player.anchor,cam)
    player.root.userData.selfie=preview==='phone'&&selfie
    const safe=vertical.flight?.safe||(sea.active&&sea.lastLand)
    if(safe){catTarget.position=safe;catTarget.rotation.y=safe.yaw}
    gear.cat.perched=extras.perch(gear.cat,fly,t,preview&&!lensLive?0:dt)
    gear.update(t,safe?catTarget:player.root,preview&&!lensLive?0:dt,!!preview||rig.clean||rig.filming,player.anchor,gear.cat.perched)
    for (const animate of motion) animate(t, cam.position, quality === 'low')
    // The short memory has its own blocking. Never move the saved player for a cut.
    player.root.visible = !theater.active&&!pov&&!rig.filming&&(preview!=='phone'||selfie||!lensLive)
    memory.root.visible = rig.filming
    if (rig.filming) {
      const u = rig.phase
      const [px, py, pz, turn, speed] = [
        [11.96 + u * 1.46, 0, 2.27 - 1.05 * u, 2.23, 0.48],
        [25, 0.104, 6.21 + u * 2.02, 0.02, 0.49],
        [0.38, 0, 27.18, -2.32, 0],
      ][rig.shot]
      memory.root.position.set(px, py, pz)
      memory.root.rotation.y = turn
      if (rig.shot === 2 && u < 0.065) memory.greet()
      memory.animate(t, dt, speed, turn, { camAz: Math.atan2(cam.position.x - px, cam.position.z - pz) })
    }
    sea.draw(t,dt,cam,x,z,callbacks.effect,fly)
shoreLife.tick(t,preview?0:dt,x,z,player.anchor,yaw)
    const curSeason = opt.season || 'spring'
    foliageCtrl.setSeason(curSeason)
    const night = sky.update(cam, z, rig.night, quality, t, opt.timeOfDay || 'auto', player.root.position, curSeason,opt.weather)
    flowers.update(t,night)
    fire.tick(t,player,torchReady(),opt.weather,!!preview&&!lensLive,night,!!fly)
    lightCats(night)
    curNight = night
    set.update(t,night,fire.locked("wheel"))
    const rideDt=preview&&!(preview==='phone'&&lensLive)?0:dt
    midway.update(rideDt,night,fire.locked)
    if(wheel.active)wheel.update(t,rideDt,player,night,preview==='phone'&&lensLive?{selfie,lensAngle,lensPitch,zoom:lens.zoom}:null)
    // Clear only vegetation between the current focus and the eye.
    theater.tick(cam,dt,t,night,!preview&&!wheel.active&&!rig.filming&&!vertical.busy,canWatch()&&!rig.clean)
    cam.updateMatrixWorld()
    clearForegroundSigns()
    snow.update(curSeason === 'winter', t, cam, quality, night, renderer.getPixelRatio())
    const activePeriod =
      opt.timeOfDay && opt.timeOfDay !== 'auto'
        ? opt.timeOfDay
        : night > 0.55
          ? 'night'
          : night > 0.18
            ? 'evening'
            : z>=3.18?'noon':'morning'
    const cloud=climate.update(t,x,z,cam,callbacks.effect)
    mirror(t,opt,x,z)
    stepsFX.tick(t,x,(bike.mounted||tricks.skating)?set.floorY(x,z):player.root.position.y,z,yaw,opt,!vertical.busy&&!vault&&!sea.active&&!tricks.seated&&!crossing,bike.mounted?bike.id:tricks.skating?'board':false,player.root.userData.speed,gear.all,vertical.busy,shoreLife.crabs)
    scene.userData.stepXZ.value.set(x,z)
    coastFrame(t,activePeriod,x,z,cloud,opt.weather)
    sea.glows=sea.pulse(t,x,z,yaw,night,immersed||vertical.flight?0:sea.riding?1.27:Math.min(1.14,sea.depth*3),sea.stroke)
    callbacks.setTime?.(activePeriod)
    callbacks.soundscape?.(x,z,preview==='phone'?lensAngle:rig.az,night,t,gear.all,flock.animals,sea.riding?.id==='boat'?sea.speed:0,bike.mounted&&bike.motor?bike.speed:-1,fire.source,immersed,vertical.flight?.broom?0:vertical.flight?.rpm||0,bike.id==="bajaj")
    if (heroPoseTimer > 0) {
      heroPoseTimer = Math.max(0, heroPoseTimer - dt)
      heroPoseSprite.visible = true
      heroPoseSprite.material.opacity = Math.min(1, heroPoseTimer / 0.5)
      heroPoseSprite.position.y = 1.75 + Math.sin(t * 5) * 0.08
    } else {
      heroPoseSprite.visible = false
    }
    hud.classList.toggle('entering',!!crossing)
    const aerial=!!vertical.flight&&torchReady()
    hud.classList.toggle('airCast',aerial)
    if(vertical.busy){
      near=aerial?fire.near(x,z,yaw):null
      action.hidden=!aerial
      if(aerial&&previous!==near){
       action.disabled=false;action.innerHTML=symbol('fire')
       action.setAttribute('aria-label',fire.caption());action.dataset.label=fire.caption()
       previous=near
      }else if(!aerial) previous=null
    }else{
      focus()
      if(!near&&!gear.held&&!flock.held&&!toys.held){
        const canVault=!sea.active&&!bike.mounted&&!tricks.skating&&!vault&&railJump(x,z,street.free,true)
        action.hidden=!canVault
        if(canVault)action.setAttribute('aria-label',tr('Lompati pagar','Vault fence'))
      }
    }
    if(!vertical.busy)delete placeEl.dataset.travel
    else if(placeEl.dataset.travel!==opt.lang){
      placeEl.dataset.travel=opt.lang
      placeEl.querySelector('span').textContent=vertical.dive?tr('Terumbu Karang','Coral Reef'):tr('Kampung Melati','Melati Village')
      zone=undefined
    }
    hud.classList.toggle('vertical',vertical.busy)
    vertical.display(sea.active,!!preview||wheel.active||!!sea.riding||!!crossing||!!gear.held||!!toys.held||!!flock.held||tricks.seated)
    if(near?.seat){prompt.textContent=say(tricks.seated?'stand':'seat');action.dataset.label=prompt.textContent;action.setAttribute('aria-label',prompt.textContent)}
    if(placeEl.dataset.time!==sky.clock||placeEl.dataset.period!==activePeriod||placeEl.dataset.mode!==opt.timeOfDay){
      placeEl.dataset.time=sky.clock
      placeEl.dataset.period=activePeriod
      placeEl.dataset.mode=opt.timeOfDay
      placeEl.title=(opt.timeOfDay==='auto'?translate('auto')+' · ':'')+translate(activePeriod).split(' · ')[0]+' · '+sky.clock
      placeEl.setAttribute('aria-label',placeEl.title)
    }
    tricks.display(!sea.active&&!preview&&!rig.clean&&!rig.filming)
    markers.update(t, x, z, near, !!vertical.dive||!!preview || rig.clean || rig.filming, translate)
    cycles.vespa.stand.rotation.x=T.MathUtils.damp(cycles.vespa.stand.rotation.x,cycles.vespa.mounted&&!(cycles.vespa.exit>.19)?1.22:0,15,dt)
    cycles.vespa.detail?.(cam.position)
    if(immersed){
       reef??=reefModule.makeReef()
      reef.draw(renderer,cam,player,t,x,z,quality,night,scene,vertical.dive.y,adaptive)
    }else pass.render(switched||wheel.active||dt === 0.001||fire.changed())
    if(lensLive)lens.capture?.()
    if (location.search.includes('stats'))
      window.worldStats = {
        body:player.root.visible,up20:cam.matrixWorld.elements[5],tilt20:cam.rotation.x,dpr:renderer.getPixelRatio(),zoom20:rig.range,
cabDoor:cycles.bajaj.open,
      warmed:primed,
      train:midway.train.length,railLength:midway.trackLength,
      scooterExit:cycles.vespa.exit||0,scooterBrake:cycles.vespa.brake,loadingDive:diveWaiting,
crabs:shoreLife.crabs.map(c=>[c.id,c.x,c.z,c.active,c.dropping]),shoreLife:shoreLife.stats,        yard:extras.stats(),far:cam.far,fog:scene.fog?.density,free24:street.free(x,z),airCast:aerial,rotor:fly?.broom?0:fly?.rpm||0,markersUp:!vertical.dive&&!preview&&!rig.clean&&!rig.filming,
        garden:flowers.count,skyStats:climate.stats,pov,underwater:immersed,reef:immersed?reef.stats:null,diving:vertical.dive?.y,flight:vertical.flight?{y:vertical.flight.y,rpm:vertical.flight.rpm,roll:vertical.flight.bank,tilt:vertical.flight.pitch,broom:!!vertical.flight.broom,cat:gear.cat.perched,boost:vertical.flight.boost,v:Math.hypot(vertical.flight.vx,vertical.flight.vz),seat:vertical.flight.seatError}:null,eye:cam.position.toArray(),
        gulls:actors.userData.gulls,signs:signStats(),dolphins:sea.dolphins(),wheel:wheel.stats(),plankton:sea.glows,cinema:theater.active,fire:fire.stats(),stroke:sea.stroke,effort:sea.effort,water:sea.riding?.id||(sea.active?'swim':''),vault:vault?.u,action:near?.id,visible:player.root.visible,weather:opt.weather,preview,selfie,lensLive,lensAngle,lensPitch, fauna:flock.animals.map(o=>[o.id,o.x,o.z,o.active,o.unreachable]),gait: player.root.userData.gait,
        wrist:player.root.worldToLocal(player.joints.RightHand.bone.getWorldPosition(contactProbe)).toArray(),
        support: gear.held ? ['Left','Right'].map(side=>player.joints[side+'Hand'].bone.getWorldPosition(contactProbe).distanceTo(gear.held.rig.root.position)):null,
        season: curSeason,
        height:player.root.position.y,ground:set.floorY(x,z),board:tricks.skating,jump:false,seated:!!tricks.seated,door:crossing?.u,
        pickup:pickup||stepOn?.k,parking:remember(),skate:tricks.skating?{contact:tricks.board.contact,error:[...tricks.board.errors]}:null,
        vespaSource:cycles.vespa.model,bike:bike.mounted?bike.stats():null, residents: 0, timeMode:opt.timeOfDay, period:activePeriod, clock:sky.clock,
        handContact:player.root.userData.handContact.slice(),shore:beachDistance(x,z),tracks:stepsFX.stats,wet:opt.wet,nightLevel:night,dusk:scene.userData.dusk,aspect:cam.aspect,insects:flock.count, clips:flock.animals.map(o=>o.clip), held:flock.held?.id,
        flakes: snow.count(),
        cats: gear.all.map(o => ({id:o.id, coat:o.coat || 'cat-orange', x:o.x,z:o.z,held:o.active,clip:o.rig.mode,free:street.free(o.x,o.z)})),
        companions: gear.strays.length + gear.items.length,
        markers: activities.length+1,
        camera: opt.camera,
        fov: cam.fov,
        eye: cam.position.toArray(),
        az: rig.az, heading:Math.atan2(-cam.matrixWorld.elements[8],-cam.matrixWorld.elements[10]),
        midwaySite:[balloonSite.x,balloonSite.z,street.free(balloonSite.x,balloonSite.z)],
        seat:wheel.active?player.root.position.toArray():null,
        filming: rig.filming,
        night,
        ...pos(),x,z,yaw,
        path: path.length,
        quality,
        pointLights: sky.lanterns ? sky.lanterns.filter((l) => l.light.intensity > 0.01).length : 0,
        scale: pass.scale ?? 1,
        draws: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        frames: [...frames],
        ...frameTimes(frames),
        ...renderer.info.memory,
      }
  }
  function loop(now) {
    if (!running) return
    const elapsed = now - then,
      dt = Math.max(0.001, Math.min(0.085, elapsed * 0.001))
    then = now
    if(!preview||preview==='phone'&&lensLive)t += dt
    if (elapsed > 0) {
      frames.push(elapsed)
      if (frames.length > 90) frames.shift()
    }
    // Hysteresis avoids repeatedly reallocating frame buffers during spikes.
    if(elapsed>0&&elapsed<550&&!preview){
      windowMs+=elapsed
      if(++windowCount>=(immersed?42:72)){
        const ms=windowMs/windowCount,old=adaptive
        windowCount=windowMs=0
        steady=ms<17.5?steady+1:0
        if(ms>22.4&&renderRatio>.84)adaptive=Math.max(immersed?.70:.76,adaptive-.08)
        if(steady>=3){adaptive=Math.min(1,adaptive+.04);steady=0}
        if(Math.abs(adaptive-old)>.009)resize(true)
      }
    }
    rig.aim(dt)
    const n = Math.ceil(dt / 0.016)
    if(preview==='portal')player.animate(t,dt,0,yaw,{night:curNight})
    if(preview==='phone'&&!lensLive&&!vertical.busy&&!wheel.active&&!sea.active&&!bike.mounted&&!tricks.skating)player.animate(t,dt,0,yaw,{night:curNight})
    if ((!preview||preview==='phone'&&lensLive)&&!rig.filming) for (let i = 0; i < n; i++) move(dt / n)
    draw(dt)
    raf = requestAnimationFrame(loop)
  }
  function pause() {
    clearAim()
    extras.cancelCall();diveWaiting=false;cancelBoarding()
    theater.close();theater.hide()
    vertical.clear()
    brake(false)
    preview=''
    running = false
    cancelAnimationFrame(raf)
    rig.enable(false)
    controls.enable(false)
    velX = velZ = 0
    hud.hidden = true
  }
  function resume() {
    if (document.hidden || (running && !preview)) return
    if (running) pause()
    resize()
    running = true
    zone = undefined
    previous = null
    hud.hidden = canvas.hidden = false
    controls.enable(!wheel.active)
    rig.enable(!wheel.active)
    const { t: label } = menu(opt)
    translate = label
    placeEl.title=tr('Ketuk untuk ubah waktu (Pagi / Siang / Sore / Malam)','Tap to change time (Morning / Noon / Afternoon / Night)')
    fire.localize(say)
    gearButtons()
    hud
      .querySelectorAll('[data-action]')
      .forEach((b) => b.setAttribute('aria-label', label(b.dataset.action)))
    hint.textContent = label(navigator.maxTouchPoints ? 'touch' : 'hint') + '   ×'
    then = performance.now()
    loop(then)
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    paused = running
    pause()
  },aimOptions)
  canvas.addEventListener('webglcontextrestored', () => {
    quality = null
    primed=false
    if (paused)callbacks.sync()
  },aimOptions)
  let primed=false
  return {
    async prime(report=()=>{}){
      if(primed)return
      resize(true)
      await warmScene(renderer,scene,cam,pass,report)
      primed=true
    },
    pause,
    fire,
    resume,
    refreshView(){resize(true);renderer.shadowMap.needsUpdate=true},
    preview(kind){
      extras.cancelCall();diveWaiting=false;cancelBoarding()
      if(!running)resume()
      if(kind==='portal'||kind==='phone'&&preview!=='phone'&&!vertical.busy&&!wheel.active&&!sea.active&&!bike.mounted&&!tricks.skating){
        pickup=null;path=[];velX=velZ=0
        dismount()
        if(!bike.mounted&&!tricks.skating)tricks.reset()
      }
      vertical.clear();preview=kind;entry=0;hud.hidden=true;controls.enable(kind==='phone'&&lensLive);rig.enable(false)
    },
    lens,visits:[...stations,gate,...visits],
    renderer,
    get onWheel(){return wheel.active},
    get inWater(){return sea.active||vertical.busy},
    get airTravel(){return !!vertical.flight},
    gear: gear.items,
    get hasCat(){return !!gear.held},
    props: toys.items,
    portrait(angle = 0, pitch = 0, zoom = 1) {
      // Reuse persistent studio scene & camera (zero per-drag GPU leaks on mobile Safari)
      studioLens.aspect = innerWidth / Math.max(1, innerHeight)
      const isPortrait = innerHeight > innerWidth
      const baseD = (isPortrait ? 4.6 : 2.81) / T.MathUtils.clamp(zoom || 1, 0.76, 1.28)
      const pRad = T.MathUtils.degToRad(T.MathUtils.clamp(pitch || 0, -24, 28))
      const targetY = 0.7
      studioLens.position.set(0, targetY + 0.36 + Math.sin(pRad) * baseD * 0.68, Math.cos(pRad) * baseD)
      studioLens.lookAt(0, targetY, 0)
      studioLens.setViewOffset(
        innerWidth,
        innerHeight,
        isPortrait ? 0 : innerWidth * 0.205,
        isPortrait ? innerHeight * 0.23 : 0,
        innerWidth,
        innerHeight,
      )
      studioLens.updateProjectionMatrix()
      const model = memory.root
      studio.add(model)
      model.traverse((o) => o.layers.set(0))
      model.visible = true
      model.position.set(0, 0, 0)
      model.rotation.y = (angle * Math.PI) / 180
      const mood = exprNames[0] || 'happy'
      memory.animate(1, 0.6, 0, model.rotation.y, { mood, lookAt: 0, camAz: 0 })
      memory.animate(1.01, 0.6, 0, model.rotation.y, { mood, lookAt: 0, camAz: 0 })
      renderer.render(studio, studioLens)
      // Keep the preview separate from the scrolling form on composited mobile
      // canvases. Copy once per change, never allocate a second WebGL context.
      let frame = document.getElementById('dressing-room')
      if (!frame) {
        frame = document.createElement('canvas')
        frame.id = 'dressing-room'
        document.getElementById('app').prepend(frame)
      }
      frame.width = canvas.width
      frame.height = canvas.height
      frame.getContext('2d', { alpha: false }).drawImage(canvas, 0, 0)
      canvas.hidden = true
      actors.add(model)
      model.traverse((o) => (o.layers.mask = actors.layers.mask))
      model.visible = false
    },
    prepareAvatar(){
      if(vertical.busy||wheel.active||sea.active||crossing||vault||stepOn)return false
      return dismount()
    },
    customize(config) {
      mount(false)
      for (const o of [player, memory]) {
        o.dispose?.()
        o.root.removeFromParent()
      }
      player = playerActor(actors, config)
      player.root.position.set(x,set.floorY(x,z),z)
      stepHeight=null
      player.root.rotation.y = yaw
      player.root.add(heroPoseSprite)
      memory = playerActor(actors, config)
      memory.root.visible = false
      for (const o of [player, memory]) o.root.traverse((m) => (m.layers.mask = actors.layers.mask))
    },
    position: pos,
    trace: route,
    escape() {
      if(theater.active){theater.close();return true}
      if (!polaroidModal.hidden) {
        polaroidModal.hidden = true
        return true
      }
      if(wheel.active){getOff();return true}
      return rig.stop()
    },
    landmarks,
    hide() {
      pause()
      canvas.hidden = true
    },
    leaveRoom(){crossing={exit:true,u:0};path=[];tricks.reset()},
    start(p) {
      extras.cancelCall();cancelBoarding()
      if(wheel.active)getOff()
      vertical.reset()
      diveWaiting=false
      fire.reset()
      vault=null;sea.depth=0;sea.riding=sea.lastLand=null;action.hidden=false
      set.doorway(0)
      mount(false)
      rig.stop()
      if (!p) p = lane
      // A V5 save may predate the new workbench.
      if (valid(p) && !street.free(p.x,p.z) && Math.hypot(p.x-mini.x,p.z-mini.z)<1.8)
        p = {...p, x:mini.x, z:mini.z+1.36}
      // A wider remastered footprint may cover a v8 save. Keep the camera,
      // inventory and progression, and move only as far as needed for clearance.
      if (valid(p) && !street.free(p.x, p.z)) {
        search: for (let r = .05; r < 6; r += .05) {
          for (let i = 0; i < 48; ++i) {
            const u = p.x + r * Math.sin(i * Math.PI / 24)
            const v = p.z + r * Math.cos(i * Math.PI / 24)
            if (street.free(u, v)) {
              p = { ...p, x: u, z: v }
              break search
            }
          }
        }
      }
      if (!valid(p) || !street.free(p.x, p.z)) p = spawn
      if(flock.held?.crab)flock.returnCrab();else if(flock.held)flock.toggle(flock.held,p.x,p.z,p.yaw)
      entry=p!==spawn||matchMedia('(prefers-reduced-motion: reduce)').matches?0:1.55
      restoreGarage(p.rides)
      extras.park(p.rides?.sapu)
      gear.restore(p.gear)
      toys.restore(p.props)
      if(!space(p.x,p.z,'')){
        const k=Object.keys(garage).sort((a,b)=>Math.hypot(garage[a].x-p.x,garage[a].z-p.z)-Math.hypot(garage[b].x-p.x,garage[b].z-p.z))[0]
        const spot=garage[k]
        if(Math.hypot(spot.x-p.x,spot.z-p.z)<.18){
          const stand=beside(spot)
          if(stand)p={...p,x:stand.x,z:stand.z}
        }else{
          search:for(let i=1;i<18;i++)for(let j=0;j<24;j++){
            const x=p.x+Math.cos(j*Math.PI/12)*i*.056,z=p.z+Math.sin(j*Math.PI/12)*i*.056
            if(walkable(x,z)){p={...p,x,z};break search}
          }
        }
      }
      x = fx = p.x
      z = fz = p.z
      yaw = player.root.rotation.y = p.yaw
      path = []
      selected = [mini].find(o=>distance(o)<1.62 && eligible(o)) || null
      rig.align(Number.isFinite(p.cameraYaw) ? p.cameraYaw + Math.PI : p === lane ? Math.PI - .53 : Math.PI - 0.39)
      hint.hidden = p !== lane
      resume()
    },
    walk(id, instant) {
      extras.cancelCall();diveWaiting=false;cancelBoarding()
      if(wheel.active)getOff()
      if(vertical.busy||sea.active||vault)return false
      const dest = [...activities, ...landmarks, ...gear.items, ...toys.items,...stations,gate,...visits,...flock.animals].find((g) => (g.routeId || g.id) === id)
      if (!dest || dest.active) return false
      if (dest.kind === 'prop' && gear.held) return false
      if (dest.menu) warm(dest.id)
      if (toys.held?.type === 'seat') toggle(toys.held)
      if(!dismount())return false
      mount(false);tricks.reset();stepHeight=null;entry=0;path = route(dest)
      hint.hidden = true
      if (!path.length) return false
      selected = dest.native || dest.menu || dest.kind ? dest : null
      if (instant) {
        toys.settle()
        if(flock.held?.crab)flock.returnCrab()

        const [u, v] = path.at(-1)
        x = fx = u
        z = fz = v
        yaw = player.root.rotation.y = dest.id==='speedboat'?-Math.PI/2:dest.id==='cinema'?0:Math.PI
        if (!dest.native && !dest.menu && !dest.kind)
          yaw = player.root.rotation.y =
            dest.id === 'bridge' ? 0.065 : dest.id === 'garden' ? 0 : dest.id === 'rice' ? -2.16 : 1.81
        rig.align(dest.id==='speedboat'?yaw-.6:dest === mini ? yaw + .41 : yaw)
        path = []
      }
      return true
    },
    period() {
      if (opt.timeOfDay && opt.timeOfDay !== 'auto') return opt.timeOfDay
      return curNight > 0.55 ? 'night' : curNight > 0.18 ? 'evening' : 'morning'
    },
    report() {
      const r = renderer.info
      return { frames: [...frames], draws: r.render.calls, triangles: r.render.triangles, ...r.memory }
    },
    dispose() {
      pause()
      aimEvents.abort()

      markers.dispose()
      clearTimeout(blockedTimer);theater.dispose();flowers.dispose();fire.dispose();extras.dispose()
      shoreLife.dispose();mirror.dispose();stepsFX.dispose()
      snow.dispose()
      gear.dispose()
      player.dispose?.()
      memory.dispose?.()
      sky.dispose?.()
      rotorWind.value.w=0
      reef?.dispose()
      pass.dispose()
      renderer.dispose()
      removeEventListener('nostalgia-layout', recover)
      polaroidModal.remove()
      hud.remove()
      canvas.remove()
    },
  }
}
