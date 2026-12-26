import {actions} from './skateboard.js'
import {citizens,inhabit,neighborsReady} from './npcs.js'
import {coast,visits} from './coast.js'
import {weather} from './weather.js'
import {fauna} from './fauna.js'
import { assemble, loadSet } from './diorama.js'
import {adventure} from './adventures/bajaj/session.js'
import { bajajGame as stop, tokoSpots } from './registry.js'
import { playthings } from './playthings.js'
import * as T from 'three'
import { terrain, garden } from './land.js'
import { createPass } from './renderer.js'
import { cameraRig } from './camera.js'
import { evening } from './evening.js'
import { fields, landmarks } from './sawah.js'
import { loadArt as loadTextures, paint, batchScenery } from './art.js'
export const loadArt = (progress=()=>{}) => {
 let count=0
 return Promise.all([loadTextures(),loadSet(),Promise.all([loadCats(),neighborsReady()])].map(p=>p.then(()=>progress(15+(++count)*23))))
}
import { details } from './details.js'
import { places } from './places.js'
import { loadCats } from './cat-models.js'
import { snowfall } from './snow.js'
import { companions } from './companions.js'
import { warm } from './launcher.js'
import { actor } from './actor.js'
import { spawn, lane, valid, streets, input } from './motion.js'
import { mini, games, zones } from './registry.js'

import { gameMarkers } from './game-markers.js'
import { reach, canPlayAt } from './spots.js'
import { icon, menu } from './menu.js'
import { exprNames } from './wardrobe.js'
export function createWorld(opt, callbacks) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(47, 1, 0.052, 160)
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  // Draw nearby opaque surfaces first, so occluded stalls skip fragment work.
  renderer.setOpaqueSort((a,b) => a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder || a.z-b.z || a.id-b.id)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.03
  renderer.outputColorSpace = T.SRGBColorSpace
  const canvas = renderer.domElement
  canvas.id = 'game'
  const hud = document.createElement('div')
  hud.id = 'hud'
  hud.innerHTML =
    '<div id="place">' +
    icon('pin') +
    '<span></span></div><button id="compass" type="button"></button><div class="hudtop"><button class="round" data-action="phone">' + icon('phone') + '</button><button class="round" data-action="camera">' +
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
  placeEl.title = 'Ketuk untuk ubah waktu (Pagi / Siang / Sore / Malam)'
  const street = streets(),
    detail = [],
    solids = []
  function obstacle(x, z, w, h, d) {
    solids.push(new T.Box3(new T.Vector3(x - w / 2, -0.1, z - d / 2), new T.Vector3(x + w / 2, h, z + d / 2)))
  }
  function hide(g, r, h, base = 0) {
    const { x, z } = g.position
    solids.push(new T.Box3(new T.Vector3(x-r,base,z-r), new T.Vector3(x+r,h,z+r)))
  }
  const sky = evening(scene, renderer),
    sun = sky.sun
  terrain(scene)
  const foliageCtrl = garden(scene, street.block, hide, detail)
  foliageCtrl.setSeason(opt.season || 'spring')
  const boards = new T.Group()
  scene.add(boards)
  places(boards, street.block)
  batchScenery(boards)
  const motion = details(scene, street.block)
  motion.push(fields(scene, street.block, detail))
  const set = assemble(scene,street,obstacle)
  const { parked } = set
  const actors = new T.Group()
  scene.add(actors)
  // Lightweight pooled HD-2D footstep & vehicle dust puffs (1 InstancedMesh draw call)
  const dustTex = paint(48, 48, (c) => {
    const g = c.createRadialGradient(24, 24, 3, 24, 24, 22)
    g.addColorStop(0, 'rgba(246, 228, 196, 0.82)')
    g.addColorStop(0.55, 'rgba(222, 196, 158, 0.45)')
    g.addColorStop(1, 'rgba(204, 176, 138, 0)')
    c.fillStyle = g
    c.fillRect(0, 0, 48, 48)
  })
  const DUST_N = 24
  const dustMesh = new T.InstancedMesh(
    new T.PlaneGeometry(0.46, 0.46),
    new T.MeshBasicMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0.78 }),
    DUST_N,
  )
  dustMesh.frustumCulled = false
  scene.add(dustMesh)
  const dustPool = Array.from({ length: DUST_N }, () => ({ life: 0, max: 0.5, x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, sc: 0.4 }))
  let dustIdx = 0
  let dustDist = 0
  const dustObj = new T.Object3D()
  function spawnDust(px, py, pz, vx, vz, sc = 0.42) {
    const p = dustPool[dustIdx++ % DUST_N]
    p.life = p.max = 0.42 + Math.random() * 0.16
    p.x = px + (Math.random() - 0.5) * 0.16
    p.y = py + 0.14
    p.z = pz + (Math.random() - 0.5) * 0.16
    p.vx = vx + (Math.random() - 0.5) * 0.35
    p.vy = 0.48 + Math.random() * 0.25
    p.vz = vz + (Math.random() - 0.5) * 0.35
    p.sc = sc
  }
  const coastFrame=coast(scene,actors,street)
  const climate=weather(scene,actors,sky,opt)
  const flock=fauna(actors,street,set.floorY)
  let preview='',entry=0,selfie=true
  addEventListener('melati-camera',()=>selfie=!selfie)
  const gear = companions(actors, street, () => callbacks.meow?.(), set.floorY)
  const toys = playthings(actors, street, callbacks.effect)
  for (const o of toys.items) {
    if (o.type === 'seat') obstacle(o.x, o.z, o.id === 'bench' ? 2 : 0.65, 0.96, 0.5)
    if (o.type === 'horn') obstacle(o.x, o.z, 1.8, 1.42, 0.73)
  }
  for (const box of solids) box.expandByScalar(0.055)
  let player = actor(actors, -1, opt.avatar),
    memory = actor(actors, -1, opt.avatar)
  const loads = document.createElement('div')
  loads.id = 'loads'
  hud.append(loads)
  const gearButtons = () => {
    if(flock.held){loads.innerHTML='<button data-drop="wild">Lepaskan</button>';return}
    const held = toys.held
    loads.innerHTML = held
      ? '<button data-drop="prop">' +
        translate(['Berdiri', 'Stand up']) +
        '</button>'
      : gear.held
        ? '<button data-drop="cat">' + translate('catOff') + '</button>'
        : near?.kind === 'cat' || near?.kind === 'pet'
          ? '<button data-cat-extra="1">' + translate(near.kind === 'cat' ? 'pet' : 'cat') + '</button>'
          : ''
  }
  const toggle = (o) => {
    if (!o) return
    const prop = o.kind === 'prop'
    if (!prop && !o.active) yaw = Math.atan2(o.x-x,o.z-z)
    const ok = o.kind==='wild'?flock.toggle(o,x,z,yaw):prop ? toys.use(o, x, z, yaw) : gear.toggle(o, x, z, yaw)
    if (!ok) {
      hint.textContent = translate(['Cari tempat lebih lapang dulu', 'Find an open spot first']) + ' ×'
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
  // Floating emote billboard textures for NPCs (!, !, ...) and Hero Polaroid poses (Hi, V)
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
  const emoteBang = makeEmoteTex('!', '#d9902b', '#c46a14')
  const emoteNote = makeEmoteTex('!', '#3d9970', '#2b7a57')
  const emoteCoffee = makeEmoteTex('...', '#8c5a3c', '#6e3f24')
  const emoteWave = makeEmoteTex('Hi', '#d9902b', '#c46a14')
  const emotePeace = makeEmoteTex('V', '#e05688', '#c9386b')

  const heroPoseSprite = new T.Sprite(new T.SpriteMaterial({ map: emoteWave, transparent: true, depthWrite: false, opacity: 0 }))
  heroPoseSprite.scale.set(0.55, 0.55, 1)
  heroPoseSprite.position.set(0, 2.15, 0)
  heroPoseSprite.visible = false
  player.root.add(heroPoseSprite)
  let heroPoseTimer = 0

  const tricks=actions(actors,hud)
  let crossing=null,stepHeight=null
  const people = citizens.map((n) => {
    const r = inhabit(actors,n)
    const em = new T.Sprite(new T.SpriteMaterial({ map: emoteBang, transparent: true, depthWrite: false, opacity: 0 }))
    em.scale.set(0.48, 0.48, 1)
    em.position.set(0, 2.05, 0)
    em.visible = false
    r.root.add(em)
    return { ...n, rig: r, origin: n.x, emote: em, greeted: false }
  })
  const activities = [stop, mini, ...games, ...tokoSpots]
  const markers = gameMarkers(actors, cam, prompt, [...activities,...visits.filter(o=>o.id==='bmx'||o.id==='ketapel')])
  const snow = snowfall(scene, actors, sky.lanterns)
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
      '<a class="gold" href="' + url + '" download="kampung-melati-nostalgia.png">' + tr('savePhoto') + '</a>' +
      '<button type="button" data-pclose="1">' + tr('close') + '</button>' +
      '</div></div>'
    polaroidModal.hidden = false
    polaroidModal.onclick = (ev) => {
      if (ev.target === polaroidModal || ev.target.dataset.pclose) polaroidModal.hidden = true
    }
  }

  function onPhoto(kind) {
    if (kind === 'snap') {
      capturePolaroid()
      return
    }
    // Cute pose facing camera + orange cat steps neatly beside hero!
    yaw = rig.az
    player.greet()
    gear.poseBeside(x, z, rig.az)
    heroPoseSprite.material.map = kind === 'peace' ? emotePeace : emoteWave
    heroPoseSprite.material.needsUpdate = true
    heroPoseTimer = 3.2
  }

  const rig = cameraRig(cam, hud, opt, solids, callbacks.save, onPhoto)

  // Lightweight Zone Compass (#compass) — tap to cycle destination
  const compassEl = $('#compass')
  const compassTargets = [
    null,
    { id: 'field', title: ['Lapangan', 'Playing Field'], x: 0, z: 13 },
    { id: 'fair', title: ['Pasar Malam', 'Night Market'], x: 0, z: 27.5 },
    { id: 'shop', title: ['Warung Bu Sari', 'Corner Store'], x: 14, z: 1.5 },
    { id: 'post', title: ['Pos Ronda', 'Watch Post'], x: -14, z: 1.5 },
    { id: 'school', title: ['SD Tunas Jaya', 'Primary School'], x: -14, z: 14.5 },
    { id: 'toys', title: ['Toko Mainan', 'Toy Store'], x: 14, z: 14.5 },
    { id: 'rice', title: ['Sawah', 'Rice Fields'], x: 28, z: 16 },
    { id: 'bridge', title: ['Tepi Kali', 'Riverside'], x: 25, z: 7.2 },
  ]
  let compassIdx = 0
  compassEl.onclick = (ev) => {
    ev.stopPropagation()
    compassIdx = (compassIdx + 1) % compassTargets.length
  }
  const points = [...activities, ...people, ...gear.items, ...gear.strays, ...toys.items,...visits]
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
    talking,
    quality,
    frames = [],
    paused = false,
    curNight = 0
  const pos = () => ({ x, z, yaw, cameraYaw: rig.az, zone: zone?.id, gear: gear.save(), props: toys.save() })
  let selected = null,
    translate
  const controls = input(hud, () => {
    if (!rig.stop()) {
      if (!near && toys.held) toggle(toys.held)
      else use(near)
    }
  })
  addEventListener('keydown', (e) => {
    if (!running || preview || talking || e.repeat || e.ctrlKey || e.metaKey || rig.filming) return
    if(['KeyB','KeyJ','KeyH','KeyV'].includes(e.code)&&!gear.held&&!toys.held&&!flock.held&&!crossing)
      tricks.act(({KeyB:'board',KeyJ:'jump',KeyH:'wave',KeyV:'cheer'})[e.code],player)
    if(e.code==='KeyF'&&tricks.seated)tricks.act('sit',player)
    if(e.code==='KeyF'&&flock.held)toggle(flock.held)
    if (e.code === 'KeyF' && toys.held) toggle(toys.held)
    if (e.code === 'KeyF' && gear.held) toggle(gear.held)
    if (e.code === 'KeyG' && near?.kind === 'pet' && eligible(near)) toggle(near)
    if (e.code === 'KeyP' && near?.rig && (near.kind === 'cat' || near.kind === 'pet')) pet(near)
    if (e.code === 'KeyC' || e.code === 'KeyR') rig.command(e.code === 'KeyC' ? 'camera' : 'reset', yaw)
  })
  let oldW = 0,
    oldH = 0
  function resize() {
    controls.reset()
    if (oldW === innerWidth && oldH === innerHeight && quality === opt.quality) return
    oldW = innerWidth
    oldH = innerHeight
    const a = innerWidth / innerHeight,
      q = ['low', 'mid', 'high'].indexOf(opt.quality)
    cam.aspect = a
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        navigator.maxTouchPoints ? ((navigator.deviceMemory || 4) < 4 ? 1 : 1.44) : 2,
        [1, 1.55, 2][q],
        Math.sqrt([.80e6, 1.66e6, 4e6][q] / (innerWidth * innerHeight)),
      ),
    )
    renderer.setSize(innerWidth, innerHeight)
    if (quality !== opt.quality) {
      quality = opt.quality
      renderer.shadowMap.enabled = q !== 0
      if (sun.shadow.map) {
        sun.shadow.map.dispose()
        sun.shadow.map = null
      }
      sun.shadow.mapSize.setScalar(
        q === 2 && !navigator.maxTouchPoints ? 4096 : navigator.maxTouchPoints ? 1024 : 2048,
      )
      renderer.shadowMap.needsUpdate = true
      detail.forEach((o) => (o.visible = q > 0))
    }
  }
  addEventListener('resize', resize)
  const distance = (o) => Math.hypot(o.x - x, o.z - z)
  const eligible = (o) => {
    if (toys.held?.type === 'seat' || (o.kind && toys.held)) return false
    if(o.kind==='villager')return distance(o)<1.72
    if(o.kind==='visit')return distance(o)<(o.id==='bedroom'?2.02:1.57) && (o.id!=='bedroom'||z<.21)
    if(o.unreachable || o.kind==='wild'&&distance(o)>1.22)return false
    if ((gear.held||flock.held) && o.kind) return false
    if ((o.kind==='cat'||o.kind==='pet') && gear.busy) return false
    if ((o.kind === 'cat' || o.kind === 'pet') && distance(o)>1.48) return false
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
    yaw = Math.atan2(o.x - x, o.z - z)
    gear.petStray(o, x, z)
    path = []
    hint.hidden = true
  }
  function use(o) {
    if (!running || crossing || !o || !eligible(o)) return
    if(o.seat){
     if(gear.held||flock.held)return
     path=[];velX=velZ=0;tricks.act('sit',player,o);return
    }
    if(o.kind==='villager'){yaw=Math.atan2(o.x-x,o.z-z);path=[];o.rig.greet();callbacks.use(o);return}
    if(o.id==='bedroom'){
     path=[];tricks.reset();velX=velZ=0
     crossing={x,z,u:0,door:o}
     return
    }
    if(o.kind==='visit'){path=[];callbacks.use(o);return}
    if(tricks.skating||tricks.seated)tricks.reset()
    if (o.kind === 'pet') return pet(o)
    if (o.kind) return toggle(o)
    player.greet()
    o.rig?.greet()
    path = []
    hint.hidden = true
    callbacks.use(o)
  }
  const beach={id:'beach',title:['Area Pantai','Beach']}
  function focus() {
    const next = x< -20.62?beach:[...zones, ...landmarks].reduce((best, v) => (distance(v) < distance(best) ? v : best))
    if (zone === next && !near && !selected && [...points,...flock.animals].every((o) => reach(o, x, z) > 2.14)) return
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
        : [...points,...flock.animals].filter(eligible).sort((a, b) => rank(a) - rank(b))[0]
    if (near !== previous) {
      if (near === mini || previous === mini) $('#place span').textContent = label(near === mini ? ['Bengkel Balap','Racing Workshop'] : zone.title)
      previous = near
      gearButtons()
      prompt.hidden = !near
      action.disabled = !near
      const key = near?.kind==='villager'?'talk':['visit','prop','wild'].includes(near?.kind) ? 'play' : near?.kind === 'pet' ? 'pet' : near?.kind || (near?.name ? 'talk' : 'play')
      if(near?.seat&&tricks.seated)action.disabled=false
      if (near?.menu) warm(near.id)
      action.innerHTML = icon(key)
      action.setAttribute('aria-label', ['visit','prop','wild'].includes(near?.kind) ? label(near.title) : label(key))
      prompt.textContent = near?.kind==='villager'?'Ngobrol · '+near.name:
        ['visit','prop','wild'].includes(near?.kind)
          ? label(near.title)
          : near?.kind
            ? label(key)
            : near
              ? label(key) + ' · ' + (near.name || label(near.title))
              : ''
      if (near && !near.kind && !near.name) action.setAttribute('aria-label', prompt.textContent)
      prompt.dataset.id = near?.id || ''
    }
  }
  const project = (o) => new T.Vector3(o.x, o.name ? 1.1 : o.kind === 'cat' || o.kind === 'pet' ? .20 + set.floorY(o.x,o.z) : .66, o.z).project(cam)
  hud.onclick = (e) => {
    const b = e.target.closest('button')
    if (!running) return
    if(crossing)return
    if(b?.dataset.emote){
      if(gear.held||flock.held||toys.held){hint.textContent='Lepaskan dulu untuk bergerak bebas ×';hint.hidden=false;return}
      tricks.act(b.dataset.emote,player);return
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
    if (rig.clean) {
      if (!rig.dragged) rig.stop()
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
    if(b?.dataset.action==='phone'&&(gear.held||flock.held||toys.held)){
     hint.hidden=false;hint.textContent='Lepaskan dulu sebelum memakai hape ×';return
    }
    if (b === hint) hint.hidden = true
    else if (b === action || b === prompt) use(near)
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
  function move(dt) {
    if(crossing){
      const c=crossing
      if(c.exit){
       c.u=Math.min(1,c.u+dt*.85)
       const k=T.MathUtils.smoothstep(c.u,0,.86)
       x=0;z=-2.54+k*1.93;yaw=0
       set.leaf.rotation.y=1.48*(1-T.MathUtils.smoothstep(c.u,.26,.94))
       player.root.position.set(x,set.floorY(x,z),z)
       player.animate(t,dt,c.u>.86?0:1.58,0,{})
       stepHeight=player.root.position.y;fx=x;fz=z
       if(c.u===1)crossing=null
       return
      }
      c.u=Math.min(1,c.u+dt*.58)
      const phase=T.MathUtils.smoothstep(c.u,0,.63)
      x=c.x*(1-phase);z=T.MathUtils.lerp(c.z,-1.94,phase)-.66*T.MathUtils.smoothstep(c.u,.69,1)
      yaw=Math.PI
      set.leaf.rotation.y=1.48*T.MathUtils.smoothstep(c.u,.43,.84)
      player.root.position.set(x,set.floorY(x,z),z)
      player.animate(t,dt,1.34,yaw,{item:c.u>.46&&c.u<.77})
      fx=x;fz=z
      if(c.u===1){
        crossing=null;x=0;z=-1.74;set.leaf.rotation.y=0
        callbacks.use(c.door)
      }
      return
    }
    const [a, b] = gear.busy||gear.petting ? [0,0] : controls.axes()
    if (gear.busy||gear.petting) velX = velZ = 0
    const ca = Math.cos(rig.az),
      sa = Math.sin(rig.az)
    let dx = a * ca + b * sa,
      dz = b * ca - a * sa
    if ((a || b || path.length) && toys.held?.type === 'seat') toggle(toys.held)
    if (a || b) {
      path = []
      hint.hidden = true
      selected = null
    }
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
    const blend = auto ? 1 : 1 - Math.exp(-dt * (tricks.skating?5.9:24))
    velX += (dx - velX) * blend
    velZ += (dz - velZ) * blend
    const px = x,
      pz = z
    const clear = (u, v) => {
      if (!street.free(u, v)) return false
      if (auto) return true
      for (const o of people) {
        if (o.active) continue
        const dist = Math.hypot(o.x - u, o.z - v)
        if (dist < 0.58 && dist < distance(o)) return false
      }
      return true
    }
    if (clear(x + velX * dt, z)) x += velX * dt
    if (clear(x, z + velZ * dt)) z += velZ * dt
    if (auto && !path.length) velX = velZ = 0
    const d = Math.hypot(x - px, z - pz)
    if (d > 0.00001) yaw = Math.atan2(x - px, z - pz)
    walking += d
    if (walking > 0.79) {
      walking = 0
      const onWood = [16, 25, 35].some((a) => Math.abs(a - x) < 1.0 && z > 5.4 && z < 9.0)
      const onGrass = (Math.abs(x) < 6.5 && z > 9.0 && z < 17.5) || x > 20.5
      callbacks.step(onWood ? 'wood' : onGrass ? 'grass' : 'road')
    }
    dustDist += d
    if (d > 0.008 && dustDist > 0.52) {
      dustDist = 0
      const bx = x - Math.sin(yaw) * 0.2
      const bz = z - Math.cos(yaw) * 0.2
      spawnDust(bx, player.root.position.y, bz, -Math.sin(yaw) * 0.45, -Math.cos(yaw) * 0.45, 0.36)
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
    const floor=player.root.position.y
    stepHeight=stepHeight===null?floor:Math.max(floor,T.MathUtils.damp(stepHeight,floor,23,dt))
    player.root.position.y=stepHeight
    const facing=tricks.step(dt,player,yaw,d/dt,state,a||b||auto)
    if(tricks.seated?.seat)yaw=facing
    player.animate(t, dt, d / dt, facing, state)
    if (d > .0001) rig.follow(yaw, dt)
    const follow = 1 - Math.exp(-dt * 8)
    fx += (player.root.position.x - fx) * follow
    fz += (player.root.position.z - fz) * follow
  }
  function draw(dt) {
    const wanderIds = []
    const posRondaNight = [3, 12, 13, 14] // Pak Jaya, Pak Hendra, Om Bambang, Kang Dedi
    for (const [i, n] of people.entries()) {
      const prev = n.x
      const dHero = distance(n)
      if (dHero > 2.25 && wanderIds.includes(i)) {
        const span = i % 2 === 0 ? 0.58 : 0.42
        const goal = n.origin + Math.sin(t * (0.72 + (i % 4) * 0.14) + i * 1.3) * span
        const nextX = n.x + T.MathUtils.clamp(goal - n.x, -dt * 0.62, dt * 0.62)
        if (street.free(nextX, n.z)) n.x = nextX
      }
      // Cute wave & floating emote (! when hero approaches, ! when chatting/relaxed, ... at Pos Ronda at night!)
      if (dHero < 2.6 && !n.greeted) {
        n.greeted = true
        n.rig.greet()
      } else if (dHero > 4.2) {
        n.greeted = false
      }
      const isNightRonda = curNight > 0.52 && posRondaNight.includes(i)
      const showEm = (dHero < 2.6 && talking !== n) || isNightRonda
      n.emote.visible = showEm
      if (showEm) {
        const wantTex = isNightRonda && dHero >= 2.6 ? (i % 2 === 0 ? emoteCoffee : emoteNote) : dHero < 2.0 ? emoteBang : emoteNote
        if (n.emote.material.map !== wantTex) {
          n.emote.material.map = wantTex
          n.emote.material.needsUpdate = true
        }
        n.emote.material.opacity = isNightRonda && dHero >= 2.6 ? 0.78 + 0.18 * Math.sin(t * 2.2 + i) : 0.94
        n.emote.position.y = 2.02 + Math.sin(t * 3.6 + i) * 0.08
      }
      n.rig.root.visible = dHero<32
      n.rig.root.position.set(n.x, set.floorY(n.x,n.z), n.z)
      const speed = Math.abs(n.x - prev) / dt
      const nearPlayer = distance(n) < 3.2
      const act = [1, 6, 7].includes(i) ? 'vendor' : [8, 9].includes(i) ? 'watch' : 'chat'
      n.rig.animate(
        t + i * 2.37,
        dt,
        Math.min(speed, 0.65),
        distance(n) < 2.4
          ? Math.atan2(x - n.x, z - n.z)
          : speed > 0.08
            ? Math.sign(n.x - prev) * 1.3
            : Math.sin(t * 0.52 + i * 1.91) * 0.54,
        {
          talk: talking === n,
          activity: act,
          lookAt: nearPlayer ? Math.sin(Math.atan2(x - n.x, z - n.z) - n.rig.root.rotation.y) : undefined,
          mood: talking === n || distance(n) < 2.6 ? 'talk' : undefined,
          camAz: Math.atan2(cam.position.x - n.x, cam.position.z - n.z),
          camPitch: Math.atan2(Math.max(0, cam.position.y - 0.85), Math.max(0.001, Math.hypot(cam.position.x - n.x, cam.position.z - n.z))),
          night: curNight,
        },
      )
    }
    toys.draw(t, dt, player.root)
    rig.update(fx, fz, dt, player.root, talking)
    if(entry>0){
     entry=Math.max(0,entry-dt)
     const f=T.MathUtils.smoothstep(entry,0,1.55)
     cam.position.y+=5.3*f;cam.position.x-=3.5*f;cam.position.z+=3*f
     cam.lookAt(fx,1+f,fz)
    }
    if(talking?.kind==='villager'){
     const a=Math.atan2(x-talking.x,z-talking.z)+.52
     const h=talking.rig.root.position.y+talking.height*.64
     cam.position.set(talking.x+Math.sin(a)*3.14,h+.43,talking.z+Math.cos(a)*3.14)
     cam.lookAt(talking.x,h-.34,talking.z)
    }
    if(tricks.seated?.seat){
     const {x:u,z:v}=tricks.seated
     cam.position.set(u-3.85,1.54,v+2.39)
     cam.lookAt(u,.94,v)
    }
    if(preview==='phone'&&selfie){
     const a=player.root.rotation.y
     cam.position.set(x+2.34*Math.sin(a+.62),1.43,z+2.34*Math.cos(a+.62));cam.lookAt(x,.89,z)
    }
    flock.update(t,preview?0:dt,player.root,player.anchor,cam)
    gear.update(t, player.root, preview?0:dt, !!preview || rig.clean || rig.filming,player.anchor)
    for (const animate of motion) animate(t, cam.position, quality === 'low')
    // The short memory has its own blocking. Never move the saved player for a cut.
    player.root.visible = !rig.filming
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
    // Animate footstep & vehicle dust puffs
    for (let i = 0; i < DUST_N; i++) {
      const p = dustPool[i]
      if (p.life > 0) {
        p.life = Math.max(0, p.life - dt)
        const u = 1 - p.life / p.max
        p.x += p.vx * dt
        p.y += p.vy * dt * (1 - u * 0.5)
        p.z += p.vz * dt
        const sc = p.sc * (0.65 + u * 1.1) * Math.sin((1 - u) * Math.PI * 0.85)
        dustObj.position.set(p.x, p.y, p.z)
        dustObj.quaternion.copy(cam.quaternion)
        dustObj.scale.setScalar(Math.max(0.001, sc))
      } else {
        dustObj.position.set(0, -20, 0)
        dustObj.scale.setScalar(0.001)
      }
      dustObj.updateMatrix()
      dustMesh.setMatrixAt(i, dustObj.matrix)
    }
    dustMesh.instanceMatrix.needsUpdate = true

    const curSeason = opt.season || 'spring'
    foliageCtrl.setSeason(curSeason)
    const night = sky.update(cam, z, rig.night, quality, t, opt.timeOfDay || 'auto', player.root.position, curSeason)
    curNight = night
    set.update(t,night)
    snow.update(curSeason === 'winter', t, cam, quality, night, renderer.getPixelRatio())
    const activePeriod =
      opt.timeOfDay && opt.timeOfDay !== 'auto'
        ? opt.timeOfDay
        : night > 0.55
          ? 'night'
          : night > 0.18
            ? 'evening'
            : 'morning'
    const cloud=climate.update(t,x,z,activePeriod)
    coastFrame(t,activePeriod,x,z,cloud,opt.weather)
    callbacks.setTime?.(activePeriod)
    if (heroPoseTimer > 0) {
      heroPoseTimer = Math.max(0, heroPoseTimer - dt)
      heroPoseSprite.visible = true
      heroPoseSprite.material.opacity = Math.min(1, heroPoseTimer / 0.5)
      heroPoseSprite.position.y = 1.75 + Math.sin(t * 5) * 0.08
    } else {
      heroPoseSprite.visible = false
    }
    const ct = compassTargets[compassIdx]
    let nextCompassHtml
    if (!ct) {
      nextCompassHtml = icon('explore') + (opt.lang === 'en' ? 'Guide' : 'Arah')
    } else {
      const dx = ct.x - x, dz = ct.z - z
      const distM = Math.round(Math.hypot(dx, dz))
      const ang = Math.atan2(dx, dz) - rig.az
      const deg = Math.round(((-ang + Math.PI) * 180) / Math.PI / 5) * 5
      const label = opt.lang === 'en' ? ct.title[1] : ct.title[0]
      nextCompassHtml = '<span class="c-arr" style="transform:rotate(' + deg + 'deg)">▲</span> ' + label + ' · ' + distM + 'm'
    }
    if (nextCompassHtml !== compassEl.dataset.prev) {
      compassEl.dataset.prev = nextCompassHtml
      compassEl.innerHTML = nextCompassHtml
    }
    focus()
    if(near?.seat)prompt.textContent=tricks.seated?'Berdiri':'Duduk Santai'
    const clockMap = { morning: '08.00', noon: '12.30', evening: '16.45', night: '19.30' }
    placeEl.dataset.time =
      opt.timeOfDay && opt.timeOfDay !== 'auto'
        ? clockMap[opt.timeOfDay] || '16.45'
        : night > 0.55
          ? '19.30'
          : night > .18 ? '16.45' : '08.30'
    tricks.display(!preview&&!rig.clean&&!rig.filming&&!talking)
    markers.update(t, x, z, near, !!preview || rig.clean || rig.filming || !!talking, translate)
    const scenery = pass.render(dt === 0.001) || 0
    if (location.search.includes('stats'))
      window.worldStats = {
        weather:opt.weather, preview, fauna:flock.animals.map(o=>[o.id,o.x,o.z,o.active,o.unreachable]),gait: player.root.userData.gait,
        support: gear.held ? ['Left','Right'].map(side=>player.joints[side+'Hand'].bone.getWorldPosition(new T.Vector3()).distanceTo(gear.held.rig.root.position)):null,
        season: curSeason,
        height:player.root.position.y,ground:set.floorY(x,z),board:tricks.skating,jump:tricks.jumping,seated:!!tricks.seated,door:crossing?.u,
        residents: people.length,
        flakes: snow.count(),
        cats: gear.all.map(o => ({id:o.id, coat:o.coat || 'cat-orange', x:o.x,z:o.z,held:o.active,heart:o.heart.visible,clip:o.rig.mode})),
        companions: gear.strays.length + gear.items.length,
        markers: activities.length,
        camera: opt.camera,
        fov: cam.fov,
        eye: cam.position.toArray(),
        az: rig.az,
        filming: rig.filming,
        night,
        ...pos(),
        path: path.length,
        quality,
        pointLights: sky.lanterns ? sky.lanterns.filter((l) => l.light.intensity > 0.01).length : 0,
        scale: pass.scale ?? 1,
        draws: renderer.info.render.calls,
        triangles: scenery + renderer.info.render.triangles,
        frames: [...frames],
        ...renderer.info.memory,
      }
  }
  function loop(now) {
    if (!running) return
    const elapsed = now - then,
      dt = Math.max(0.001, Math.min(0.085, elapsed * 0.001))
    then = now
    t += dt
    if (elapsed > 0) {
      frames.push(elapsed)
      if (frames.length > 90) frames.shift()
    }
    const n = Math.ceil(dt / 0.016)
    if(preview==='portal')player.animate(t,dt,0,yaw,{night:curNight})
    if(preview==='phone')player.animate(t,dt,0,yaw,{phone:true,night:curNight})
    if (!preview&&!rig.filming && !talking) for (let i = 0; i < n; i++) move(dt / n)
    draw(dt)
    raf = requestAnimationFrame(loop)
  }
  function pause() {
    preview='';climate.mute()
    running = false
    cancelAnimationFrame(raf)
    rig.enable(false)
    controls.enable(false)
    velX = velZ = 0
    hud.hidden = true
  }
  function resume(npc) {
    if (document.hidden || (running && !preview && talking === npc)) return
    if (running) pause()
    talking = npc
    resize()
    running = true
    zone = undefined
    previous = null
    hud.hidden = canvas.hidden = false
    hud.hidden = !!talking
    controls.enable(!talking)
    rig.enable(!talking)
    const { t: label } = menu(opt)
    translate = label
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
  })
  canvas.addEventListener('webglcontextrestored', () => {
    quality = null
    if (paused) resume()
  })
  return {
    pause,
    resume,
    preview(kind){
      if(!running)resume()
      preview=kind;entry=0;hud.hidden=true;controls.enable(false);rig.enable(false)
    },
    visits:[...visits,...people],
    station:stop,
    adventure,renderer, parked,
    board(progress){
      // Only the display transform moves. The simulation stays at the safe approach.
      const a=Math.min(1,progress*1.6),b=Math.max(0,(progress-.625)/.375)
      player.root.position.set(T.MathUtils.lerp(x,stop.x+.27,a),b*.38+Math.sin(b*Math.PI)*.18,T.MathUtils.lerp(z,stop.z+1-b,a))
      player.root.scale.setScalar(1-b*.34)
      player.animate(t+progress,.06,b?0:2,b?1.57:Math.PI,{camAz:rig.az,sit:b>.6})
      parked.door.rotation.y=Math.sin(progress*Math.PI)*1.23
      pass.render(true)
    },
    unboard(){
      player.root.scale.setScalar(1)
      player.root.position.set(x,0,z)
      player.root.rotation.y=yaw
      parked.door.rotation.y=0
      oldW=0
    },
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
    customize(config) {
      for (const o of [player, memory]) {
        o.dispose?.()
        o.root.removeFromParent()
      }
      player = actor(actors, -1, config)
      player.root.position.set(x, 0, z)
      player.root.rotation.y = yaw
      player.root.add(heroPoseSprite)
      memory = actor(actors, -1, config)
      memory.root.visible = false
      for (const o of [player, memory]) o.root.traverse((m) => (m.layers.mask = actors.layers.mask))
    },
    position: pos,
    trace: (dest) => street.route(x, z, dest),
    escape() {
      if (!polaroidModal.hidden) {
        polaroidModal.hidden = true
        return true
      }
      return rig.stop()
    },
    landmarks,
    hide() {
      pause()
      canvas.hidden = true
    },
    leaveRoom(){crossing={exit:true,u:0};path=[];tricks.reset()},
    start(p) {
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
      if(flock.held)flock.toggle(flock.held,p.x,p.z,p.yaw)
      entry=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1.55
      gear.restore(p.gear)
      toys.restore(p.props)
      x = fx = p.x
      z = fz = p.z
      yaw = player.root.rotation.y = p.yaw
      path = []
      selected = [stop,mini].find(o=>distance(o)<1.62 && eligible(o)) || null
      rig.align(Number.isFinite(p.cameraYaw) ? p.cameraYaw + Math.PI : p === lane ? Math.PI - .53 : Math.PI - 0.39)
      hint.hidden = p !== lane
      resume()
    },
    walk(id, instant) {
      const dest = [...activities, ...landmarks, ...gear.items, ...toys.items,...visits,...people,...flock.animals].find((g) => (g.routeId || g.id) === id)
      if (!dest || dest.active) return false
      if (dest.kind === 'prop' && gear.held) return false
      if (dest.menu) warm(dest.id)
      if (toys.held?.type === 'seat') toggle(toys.held)
      tricks.reset();stepHeight=null;entry=0;path = street.route(x, z, dest)
      hint.hidden = true
      if (!path.length) return false
      selected = dest===stop || dest.native || dest.menu || dest.kind ? dest : null
      if (instant) {
        toys.settle()

        const [u, v] = path.at(-1)
        x = fx = u
        z = fz = v
        yaw = player.root.rotation.y = dest.id==='speedboat'?-Math.PI/2:Math.PI
        if (dest!==stop && !dest.native && !dest.menu && !dest.kind)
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

      markers.dispose()
      snow.dispose()
      gear.dispose()
      player.dispose?.()
      memory.dispose?.()
      sky.dispose?.()
      pass.dispose()
      renderer.dispose()
      removeEventListener('resize', resize)
      polaroidModal.remove()
      hud.remove()
      canvas.remove()
    },
  }
}
