import {runner} from './runner.js'
import './v19.css'
import {clearProgress} from './storage.js'
import {language,tr} from './island-language.js'
import {words} from './actions18.js'
import {symbol} from './vectors.js'
import './v11.css'
import './v13.css'
import './viewport.js'
import './adventures/speedboat/style.css'
import {portalMenu,portalGames} from './portal-games.js'
import {phone} from './smartphone.js'
import './v10.css'
import { mini, quickGames as activities } from './registry.js'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/titan-one/latin-400.css'
import './ui.css'
import './nostalgia.css'
import './album.css'
import './portal.css'
import { menu } from './menu.js'
import { wardrobe, appearance, outfits, randomAppearance } from './wardrobe.js'
import { launch, leave, playing as legacyPlaying, warm } from './launcher.js'
import { mapPanel, selectPin } from './map.js'
import { audio } from './audio.js'
import { valid } from './motion.js'
// Scoped iOS/iPadOS Safari anti-zoom guard: blocks accidental pinch-zoom ONLY during active 3D gameplay
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(
    ev,
    (e) => {
      if (playing() || (active && screen() === 'world')) e.preventDefault()
    },
    { passive: false },
  )
}
window.addEventListener('load', () => window.scrollTo(0, 0))
let ride, pendingLegacy=false
const playing=()=>!!ride||pendingLegacy||legacyPlaying()
const defaults = {
  camera: 'wide',
  sensitivity: 0.5,
  lang: 'id',
  quality: 'mid', wet:false,
  timeOfDay: 'auto',
  season: 'summer', weather:'clear',
  master: 0.75,
  ambient: 0.6,
  effects: 0.8,
  music: 0.4,
}
const key = 'gnw:world:1'
let data = {},snapshot=null,stale=false,failed=null,updateQuick
function conflict(){
 if(stale)return
 stale=true
 const note=document.createElement('div')
 note.className='gn-toast'
 note.setAttribute('role','alert')
 note.textContent=opt.lang==='en'?'A newer save exists in another tab. Reload to continue saving.':'Ada simpanan lebih baru di tab lain. Muat ulang untuk menyimpan lagi.'
 document.body.append(note)
}
addEventListener('storage',e=>{if(e.key===key||e.key===null)try{if(localStorage.getItem(key)!==snapshot)conflict()}catch{}})
try {
  const raw = JSON.parse(snapshot=localStorage.getItem(key))
  if (raw?.version === 1) data = raw
} catch {}
const opt = { ...defaults }
for (const k in defaults) {
  if(k==='timeOfDay')continue
  if(k==='wet'){opt.wet=data.options?.wet===true;continue}
  const v = data.options?.[k]
  if (
    k === 'lang'
      ? ['en', 'id'].includes(v)
      : k === 'camera'
        ? ['third', 'close', 'wide','pov'].includes(v)
        : k === 'quality'
          ? ['low', 'mid', 'high'].includes(v)
            : k === 'weather' ? ['clear','rain','storm','cloud'].includes(v) : k === 'season'
              ? ['spring', 'summer', 'fall', 'winter'].includes(v)
          : Number.isFinite(v) && v >= 0 && v <= 1
  )
    opt[k] = v
}
opt.avatar = appearance(data.options?.avatar)
data = {
  ...data, version: 1, day:Math.max(1,Number(data.day)||1),
  options: opt,
  position: data.position,
  visited: Array.isArray(data.visited) ? data.visited : [],
  won: Array.isArray(data.won)?data.won:[],
  recent: Array.isArray(data.recent) ? data.recent : [],
}
if (!valid(data.position)) data.position = null
const sound = audio(opt)
let instant = false
let stack = ['title'],
  world,
  active = false,
  avatarYaw = 0,
  avatarPitch = 0,
  avatarZoom = 1,
  draggingAvatar = false,
  dragX = 0,
  dragY = 0,
  avatarBackup = null
let remembered = opt.master || 0.75
const app = document.getElementById('app'),
  screen = () => stack.at(-1)
let resetting = false
let storageWarned = false
function showStorageNotice() {
  if (storageWarned || typeof document === 'undefined') return
  storageWarned = true
  const note = document.createElement('div')
  note.className = 'gn-toast'
  note.setAttribute('role', 'status')
  note.textContent =
    opt.lang === 'en'
      ? 'Private mode detected: progress may not save after closing.'
      : 'Mode privat terdeteksi: progres mungkin tidak tersimpan saat keluar.'
  document.body.append(note)
  setTimeout(() => note.remove(), 4800)
}
const save = () => {
  if (resetting||stale||screen()==='avatar'||screen()==='loading') return
  if (active) data.position = world.position()
  try {
    if(localStorage.getItem(key)!==snapshot){conflict();return false}
    const json=JSON.stringify(data)
    if(json===snapshot)return true
    localStorage.setItem(key,json)
    snapshot=json
    return true
  } catch {
    showStorageNotice()
  }
}
const renderAvatar = () => {
  if (screen() !== 'avatar' || !world) return
  const spin = document.querySelector('#spin')
  if (spin) spin.value = String(Math.round(avatarYaw))
  world.portrait(avatarYaw, avatarPitch, avatarZoom)
}
function sync() {
  const go = active && !document.hidden && !playing() && screen() === 'world'
  if(active&&!playing()&&!document.hidden&&['phone','pause','portal','settings'].includes(screen()))world.preview(screen())
  else if (go) world.resume()
  else if (!active) world?.hide()
  else world?.pause()
  if (active && !playing() && !document.hidden && ['world','phone'].includes(screen())) sound.start()
  else sound.stop()
}
let handset
function pills(opt){
 const l=(id,en)=>opt.lang==='en'?en:id
 const section=(k,label,set)=>'<div class="climate"><strong>'+label+'</strong><div>'+Object.entries(set).map(([v,[icon,text]])=>'<button data-'+k+'="'+v+'" aria-pressed="'+(opt[k]===v)+'"><i>'+icon+'</i>'+text+'</button>').join('')+'</div></div>'
 return section('season',l('Ubah Musim','Season'),{spring:[symbol('flower'),l('Semi','Spring')],summer:[symbol('morning'),l('Panas','Summer')],fall:[symbol('leaf'),l('Gugur','Autumn')],winter:[symbol('snow'),l('Salju','Winter')]})+
 section('weather',l('Ubah Cuaca','Weather'),{clear:[symbol('clear'),l('Cerah','Clear')],rain:[symbol('rain'),l('Hujan','Rain')],storm:[symbol('storm'),l('Badai Petir','Storm')],cloud:[symbol('cloud'),l('Mendung Suram','Cloudy')]})
}
function refresh() {
 language(opt.lang,opt.season)
 document.title='Game Nostalgia World'
 updateQuick=null
 if(handset){handset.close();handset=null}
  sync()
  const { t, btn, panel, title, settings, quick, cards } = menu(opt)
  document.documentElement.lang = opt.lang
  let html = active ? '' : title(data.position)
  switch (screen()) {
    case 'map':
      html += panel('map', mapPanel(world, instant, t))
      break
    case 'avatar':
      html += wardrobe(t, opt.avatar)
      break
    case 'settings':
      html += settings()
      break
    case 'quick':
      html += quick(data.recent)
      break
    case 'portal':html+=panel('portal',portalMenu());break
    case 'phone':
      app.replaceChildren()
      handset=phone(world.renderer.domElement,back,sound.effect,world.lens,k=>{if(k==='map')stack.pop();open(k)})
      return
    case 'pause':
      html += panel(
        'pause',
        '<div class="column">' +
          (world.onWheel||world.inWater?'':btn('avatar', 'wide')) +pills(opt)+
          (world.onWheel||world.inWater&&!world.airTravel?'':'<button class="wide torchMode" data-torch="toggle">'+words(opt,world.fire.on?'off':'torch')+'</button>')+
          '<button class="wetChoice" data-wet aria-pressed="'+opt.wet+'"><span>'+words(opt,'wet')+'</span><i></i></button>'+
          btn('continue','wide gold')+'<div class="pausefoot">'+
          btn('quick') + btn('settings') + btn('title') +'</div>'+
          '</div>',
      )
      break
    case 'reset':
    case 'start':
      html += panel(screen(), (screen()==='reset'?'<p>'+t('confirm')+' '+t(['Album tetap disimpan.','Your album will be kept.'])+'</p>':'')+btn(screen() === 'reset' ? 'yes' : 'ok', 'gold') + btn('cancel'))
      break
    case 'error':
      html += panel('error', '<p>'+t(['Data terakhir tetap aman. Periksa koneksi atau server lokal.','Last save preserved. Check the connection or local server.'])+'</p>'+btn('retry','gold')+btn('close','', 'back',t(['Kembali','Back'])))
      break
    case 'loading':
      html+=runner(opt.lang==='en')
      break
  }
  app.classList.toggle('lookAtWorld',active&&screen()==='settings')
  app.innerHTML = html
  if (screen() === 'avatar') renderAvatar()
  if (screen() === 'quick') {
    warm()
    const qEl = document.querySelector('#query')
    const fEl = document.querySelector('#filter')
    const cEl = document.querySelector('#clear-query')
    const cardsEl = document.querySelector('#cards')
    const update = () => {
      if (cEl) cEl.hidden = !qEl.value.trim()
      cardsEl.innerHTML = cards(qEl.value, fEl.value, data.recent)
      const resetBtn = cardsEl.querySelector('[data-reset-filter]')
      if (resetBtn) {
        resetBtn.onclick = () => {
          qEl.value = ''
          fEl.value = ''
          update()
          qEl.focus()
        }
      }
    }
    if (cEl) {
      cEl.onclick = () => {
        qEl.value = ''
        update()
        qEl.focus()
      }
    }
    updateQuick=()=>{
      const top=cardsEl.scrollTop
      const count=new Set(data.recent.filter(id=>activities.some(g=>g.id===id))).size
      app.querySelector('.quick-progress').textContent=t([count+' / '+activities.length+' permainan dicoba',count+' / '+activities.length+' games played'])
      if(fEl.value==='recent')update()
      cardsEl.scrollTop=top
    }
    qEl.oninput = fEl.onchange = update
    update()
  }
}
function open(k) {
  if (k) {
    if (k === 'avatar') {
      if(!world?.prepareAvatar())return
      avatarBackup = { ...opt.avatar, tint: [...opt.avatar.tint] }
      avatarYaw = 0
      avatarPitch = 0
      avatarZoom = 1
      Promise.resolve().then(() => {
        if (screen() === 'avatar' && world) {
          world.customize(opt.avatar)
          renderAvatar()
        }
      })
    }
    stack.push(k)
    refresh()
  }
}
function back() {
  if (ride) return ride.back()
  if(pendingLegacy)return
  if (legacyPlaying()) return leave()
  if (screen() === 'world') {
    if (world.escape()) return
    return open('pause')
  }
  if(screen()==='avatar'&&avatarBackup){
    opt.avatar=avatarBackup;avatarBackup=null;world.customize(opt.avatar)
  }
  if (stack.length > 1) stack.pop()
  refresh()
}
let irisEl
function irisWipe(cb) {
  if (!irisEl) {
    irisEl = document.createElement('div')
    irisEl.id = 'iris'
    document.body.append(irisEl)
  }
  irisEl.classList.add('on')
  setTimeout(() => {
    cb()
    setTimeout(() => irisEl.classList.remove('on'), 120)
  }, 190)
}
async function startGame(id) {
  if (playing()) return
  if (id === mini.id) {
    save()
    const markPlayed = () => {
      data.recent = [id, ...data.recent.filter((g) => g !== id)].slice(0, activities.length)
      save()
    }
    const onDone = (won) => {
      if (won && !data.won.includes(id)) data.won.push(id)
      ride = null
      save()
      sync()
      updateQuick?.()
    }
    pendingLegacy=true;sync()
    try{
    const raceOpt = { ...opt, fromTitle: !active }
    {
      const {openPencil}=await import('./pencil/session.js')
      ride = openPencil(raceOpt, markPlayed, onDone)
    }
    }catch(e){failed=()=>startGame(id);open('error')}finally{pendingLegacy=false;sync()}
    return
  }
  // Pause before the iris animation, even if a key or joystick is still held.
  pendingLegacy=true
  sync()
  irisWipe(() => {
    pendingLegacy=false
    save()
    world?.pause()
    sound.stop()
    launch(
      id,
      opt,
      screen() === 'world',
      won => {
        if (won) {
          data.won = Array.isArray(data.won) ? data.won : []
          if (!data.won.includes(id)) data.won.push(id)
          save()
        }
        updateQuick?.();irisWipe(sync)
      },
      (gid) => {
        data.recent = [gid, ...data.recent.filter((g) => g !== gid)].slice(0, activities.length)
        save()
      },
    )
  })
}
app.onchange = (e) => {
  if (e.target.dataset.dress || e.target.dataset.tint !== undefined) {
    const { dress, tint } = e.target.dataset
    if (tint !== undefined) opt.avatar.tint[Number(tint)] = parseInt(e.target.value.slice(1), 16)
    else opt.avatar[dress] = Number(e.target.value)
    if (dress === 'suit') {
      opt.avatar.tint = [...outfits[opt.avatar.suit]]
      app
        .querySelectorAll('[data-tint]')
        .forEach((el, i) => (el.value = '#' + opt.avatar.tint[i].toString(16).padStart(6, '0')))
    }
    // Keep mutually-exclusive headwear/hood/gender options coherent so every click visibly updates the avatar
    if (dress === 'gender' && opt.avatar.gender === 0 && opt.avatar.hat >= 4) {
      opt.avatar.hat = 0
      const el = app.querySelector('[data-dress="hat"]')
      if (el) el.value = '0'
    } else if (dress === 'hat' && opt.avatar.hat > 0) {
      if (opt.avatar.hood === 1) {
        opt.avatar.hood = 0
        const el = app.querySelector('[data-dress="hood"]')
        if (el) el.value = '0'
      }
      if (opt.avatar.hat >= 4 && opt.avatar.hat <= 6 && opt.avatar.gender === 0) {
        opt.avatar.gender = 1
        const el = app.querySelector('[data-dress="gender"]')
        if (el) el.value = '1'
      }
    } else if (dress === 'hood' && opt.avatar.hood === 1 && opt.avatar.hat > 0) {
      opt.avatar.hat = 0
      const el = app.querySelector('[data-dress="hat"]')
      if (el) el.value = '0'
    }
    world.customize(opt.avatar)
    renderAvatar()
    save()
    return
  }
  const k = e.target.dataset.opt
  if (!k || !(k in defaults)) return
  opt[k] = typeof opt[k] === 'string' ? e.target.value : Number(e.target.value)
  sound.sync?.()
  world?.refreshView()
  save()
  if (k === 'lang') refresh()
}
addEventListener('resize', () => {
  if (screen() === 'avatar')
    requestAnimationFrame(() => {
      if (screen() === 'avatar') renderAvatar()
    })
})
app.oninput = (e) => {
  if (e.target.id === 'spin') {
    avatarYaw = Number(e.target.value)
    world.portrait(avatarYaw, avatarPitch, avatarZoom)
  }
}
// Free 360-degree drag-to-rotate + vertical tilt + wheel zoom on avatar preview
app.addEventListener('pointerdown', (e) => {
  const id = e.target.closest('[data-game]')?.dataset.game
  if(id&&!activities.find(a=>a.id===id)?.native) warm(id)
  if (screen() === 'avatar' && !e.target.closest('article.avatar')) {
    draggingAvatar = true
    dragX = e.clientX
    dragY = e.clientY
    const fit = app.querySelector('.fitting')
    fit?.classList.add('dragging')
    try {
      e.target.setPointerCapture?.(e.pointerId)
    } catch {}
  }
})
addEventListener('pointermove', (e) => {
  if (!draggingAvatar || screen() !== 'avatar') return
  const dx = e.clientX - dragX
  const dy = e.clientY - dragY
  dragX = e.clientX
  dragY = e.clientY
  avatarYaw = ((((avatarYaw + dx * 0.72 + 180) % 360) + 360) % 360) - 180
  avatarPitch = Math.max(-24, Math.min(28, avatarPitch + dy * 0.25))
  renderAvatar()
})
const stopAvatarDrag = () => {
  if (!draggingAvatar) return
  draggingAvatar = false
  app.querySelector('.fitting')?.classList.remove('dragging')
}
addEventListener('pointerup', stopAvatarDrag)
addEventListener('pointercancel', stopAvatarDrag)
app.addEventListener(
  'wheel',
  (e) => {
    if (screen() === 'avatar' && !e.target.closest('article.avatar')) {
      e.preventDefault()
      avatarZoom = Math.max(0.76, Math.min(1.26, avatarZoom - e.deltaY * 0.0008))
      renderAvatar()
    }
  },
  { passive: false },
)
app.addEventListener('dblclick', (e) => {
  if (screen() === 'avatar' && !e.target.closest('article.avatar')) {
    avatarYaw = 0
    avatarPitch = 0
    avatarZoom = 1
    renderAvatar()
  }
})
app.onpointerover = app.onfocusin = (e) => {
  const id = e.target.closest('[data-game]')?.dataset.game
  if(id&&!activities.find(a=>a.id===id)?.native) warm(id)
}
app.onclick = (e) => {
  const b = e.target.closest('button')
  if (!b || playing()) return
  if(b.dataset.torch&&(!world.inWater||world.airTravel)&&!world.onWheel){world.fire.toggle();back();return}
  if (screen() === 'title' && !history.state?.world) history.pushState({ world: true }, '')
  for(const k of ['season','weather'])if(b.dataset[k]){
   opt[k]=b.dataset[k];save()
   app.querySelectorAll('[data-'+k+']').forEach(el=>el.setAttribute('aria-pressed',el===b))
   return
  }
  if(b.hasAttribute('data-wet')){
   opt.wet=!opt.wet;b.setAttribute('aria-pressed',opt.wet);save();world?.refreshView();return
  }
  if(b.dataset.side)return special(b.dataset.side)
  if(b.dataset.portal){
   const dest=portalGames.find(o=>o.id===b.dataset.portal)
   back()
   if(dest.side)return special(dest.side)
   if(dest.game)return startGame(dest.game)
   if(dest.route){world.walk(dest.route,true);return}
   return dest.open?.(world,opt)
  }
  if (b.dataset.pin) return selectPin(world, b.dataset.pin, menu(opt).t)
  if (b.dataset.route || b.dataset.object) {
    instant = document.querySelector('#jump').checked
    if (world.walk(b.dataset.route || b.dataset.object, instant)) back()
    else b.textContent = world.inWater?words(opt,'shore'):menu(opt).t('blocked')
    return
  }
  if (b.dataset.game) return startGame(b.dataset.game)
  const k = b.dataset.act
  switch (k) {
    case 'sound':
      if (opt.master) {
        remembered = opt.master
        opt.master = 0
      } else opt.master = remembered
      sound.sync?.()
      save()
      refresh()
      break
    case 'full':
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => {})
      break
    case 'random-avatar':
      opt.avatar = randomAppearance()
      world?.customize(opt.avatar)
      save()
      refresh()
      break
    case 'reset-avatar':
      opt.avatar = appearance({})
      world?.customize(opt.avatar)
      save()
      refresh()
      break
    case 'cancel-avatar':
      if (avatarBackup && world) {
        opt.avatar = { ...avatarBackup, tint: [...avatarBackup.tint] }
        world.customize(opt.avatar)
        save()
      }
      avatarBackup = null
      back()
      break
    case 'close':
    case 'cancel':
      if(k==='close'&&screen()==='avatar'){avatarBackup=null;back();save();break}
      back()
      break
    case 'yes':
      if(stale){location.reload();break}
      resetting=true
      if(!clearProgress()){resetting=false;showStorageNotice();break}
      location.reload()
      break
    case 'title':
      save()
      active = false
      stack = ['title']
      refresh()
      break
    case 'retry': {
      const retry=failed;failed=null;back();retry?.();break
    }
    case 'explore':
    case 'continue':
    case 'ok':
      begin(k)
      break
    default:
      open(k)
  }
}
app.oncontextmenu = (e) => {
  if (!e.target.matches('input')) e.preventDefault()
}
document.onfullscreenchange = () => {
  if (screen() === 'title') refresh()
}
refresh()

let preload
const core=()=>preload??=import('./world.js').catch(e=>{preload=null;throw e})
const soon=()=>core().then(m=>m.loadArt()).catch(()=>{})
if(!navigator.connection?.saveData){
 const prime=e=>{if(e.target.closest?.('[data-act=explore],[data-act=continue]')&&!active)soon()}
 for(const event of ['pointerdown','focusin'])app.addEventListener(event,prime)
}
async function special(id){
 save();pendingLegacy=true;sync()
 const curtain=id==='bedroom'?document.createElement('div'):null
 if(curtain){
  curtain.id='door-fade';curtain.style.cssText='position:fixed;inset:0;z-index:2800;background:#130e0c;opacity:0'
  document.body.append(curtain)
  const ease=curtain.animate([{opacity:0},{opacity:1}],{duration:250,fill:'forwards'})
  await ease.finished
 }
 try{
  const side=['ketapel','pletokan'].includes(id)
  const mod=await (id==='pletokan'?import('./pletokan/session.js'):side?import('./expansion.js'):id==='speedboat'?import('./adventures/speedboat/session.js'):import('./bedroom.js'))
  const done=won=>{
   if(id==='bedroom'&&active)world.leaveRoom()
   ride=null
   if(won==="portal"){save();open("portal");return}
   if(won&&!data.won.includes(id))data.won.push(id)
   save();sync();updateQuick?.()
  }
  const sceneOpt={...opt,timeOfDay:active?world.period():opt.timeOfDay,fromQuick:screen()==='quick'}
  ride=side?await mod.start(id,sceneOpt,done):id==='speedboat'?mod.speedboat(sceneOpt,done):await mod.bedroom(data,save,done,config=>{opt.avatar=appearance(config);world?.customize(opt.avatar);save()})
  if(side||id==='speedboat'){data.recent=[id,...data.recent.filter(g=>g!==id)].slice(0,activities.length);save()}
 }catch(e){failed=()=>special(id);open('error')}
 finally{
  pendingLegacy=false;sync()
  if(curtain)requestAnimationFrame(()=>curtain.animate([{opacity:1},{opacity:0}],{duration:540,delay:135,fill:'forwards'}).finished.then(()=>curtain.remove()))
 }
}
async function begin(k) {
  if (active && k === 'continue') return back()
  if (k === 'explore' && data.position) return open('start')
  stack = ['title', 'loading']
  refresh()
  sound.start()
  try {
    let shown=0,goal=0,stamp=performance.now()
    const box=app.querySelector('#postcard')
    const progress=n=>{goal=Math.max(goal,Math.min(100,n))}
    const drawBar=now=>{
     if(!box.isConnected)return
     const delta=Math.min(.09,(now-stamp)*.001);stamp=now
     shown=Math.min(goal,shown+delta*Math.max(76,(goal-shown)*8))
     if(goal===100&&shown>99.4)shown=100
     box.querySelector('.trail i').style.width=shown+'%'
     box.querySelector('small').textContent=Math.floor(shown)+'%'
     if(shown<100)requestAnimationFrame(drawBar)
    }
    requestAnimationFrame(drawBar)
    await new Promise(requestAnimationFrame)
    const mod=await core()
    progress(12)
    await mod.loadArt(progress)
    if (screen() !== 'loading') return
    world ??= mod.createWorld(opt, {
      use(o) {
        if(playing())return
        if(o.id==='portal')return open('portal')
        if(o.side||o.kind==='visit')return special(o.id)
        startGame(o.id)
      },
      visit(id) {
        sound.setZone(id)
        if (!data.visited.includes(id)) data.visited.push(id)
      },
      open,
      sync,
      save,
      step: sound.step,
      effect: sound.effect,
      setTime: sound.setTime, soundscape:sound.position,
      meow: sound.meow,
    })
    progress(90)
    await world.prime(progress)
    progress(100)
    while(shown<100&&box.isConnected)await new Promise(requestAnimationFrame)
    if(screen()!=='loading')return
    active = true
    stack = ['world']
    setTimeout(()=>warm(),2000)
    world.start(k === 'continue' ? data.position : null)
    refresh()
    save()
  } catch (e) {
    console.error(e.stack);failed=()=>begin(k)
    active = false
    stack = ['title', 'error']
    refresh()
  }
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.repeat) {
    e.preventDefault()
    back()
  }
})
addEventListener('pagehide', event => {
  if(active)save()
  if(event.persisted)sound.stop()
  else sound.dispose()
  world?.pause()
})
addEventListener('pageshow', sync)
document.addEventListener('visibilitychange', () => {
  if(active&&document.hidden)save()
  sync()
})
setInterval(() => {
  if (active && !playing()&&!document.hidden) save()
}, 3000)
if (!history.state?.world) history.replaceState({ base: true }, '')
addEventListener('popstate', () => {
  if (screen() !== 'title' || playing()) {
    history.pushState({ world: true }, '')
    if(ride)return ride.finish()
    back()
  }
})
export const metrics = () => world?.report()

// Enable offline start for installed copies without prefetching the world on every menu visit.
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  const prepareOffline=()=>navigator.serviceWorker.register('/pencil-worker.js').catch(()=>{})
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)prepareOffline()
  else addEventListener('appinstalled',prepareOffline,{once:true})
}

// Accessible Tab focus-trap for open dialog modals (World & Racing)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return
  const dlg = document.querySelector('[role="dialog"][aria-modal="true"]')
  if (!dlg) return
  const focusable = Array.from(
    dlg.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'),
  ).filter((el) => el.offsetParent !== null)
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
})

import './v17.css'
