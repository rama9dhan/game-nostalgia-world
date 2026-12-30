import * as T from 'three'
import { icon, menu } from './menu.js'

const modes = {
  third: [6.4, 0.29, 1.18, 48],
  close: [4.38, 0.162, .976, 44],
  wide: [6.95, 0.397, 1.05, 48],

}
const { clamp, damp } = T.MathUtils
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function cameraRig(cam, hud, opt, solids, save, onPhoto = () => {},floorY=()=>0) {
  const panel = document.createElement('div')
  panel.id = 'lens'
  panel.hidden = true
  hud.append(panel)
  const hint = hud.querySelector('#hint')
  let spin=0,lift=0,stamp=0
  let roll=0,lastAz=0
  const mode = () => modes[opt.camera] || modes.third
  let clean = false,
    az = 0,
    pitch = 0,
    zoom = 1,
    range,
    tilt,
    height,
    fov,
    arm = 100
  let shoulderOffset=0,freeMode=opt.camera==='pov'?'third':opt.camera,targetYaw=0,targetPitch=0
  let leadX = 0, leadZ = 0, drifting = false
  let dragging = false,
    active = false
  const touches = new Map()
  const origin = new T.Vector3(),
    dir = new T.Vector3(),
    hit = new T.Vector3()
  const ray = new T.Ray(origin, dir)
  function align(yaw) {
    spin=lift=shoulderOffset=targetPitch=0;targetYaw=az = wrap(yaw - Math.PI)
    pitch = 0
    zoom = 1
    ;[range, tilt, height, fov] = mode()
    leadX = leadZ = 0
    arm = range
  }
  function drift(yaw,dt) {
    leadX = damp(leadX,.35*Math.sin(yaw),5,dt)
    leadZ = damp(leadZ,.35*Math.cos(yaw),5,dt)
    drifting = true
  }
  function paint() {
    const { t } = menu(opt)
    panel.innerHTML =
      '<header>' +
      t('camera') +
      '<button data-cam="exit" aria-label="' +
      t('close') +
      '">' +
      icon('close') +
      '</button></header>' +
      ['third','pov'].map((code,i)=>'<button data-cam="'+code+'" aria-pressed="'+((opt.camera==='pov')===!!i)+'">'+icon(i?'camera':'map')+' '+(opt.lang==='en'?['Free orbit','First person (POV)']:['Kamera Bebas','Kamera POV'])[i]+'</button>').join('')
  }
  function stop() {
    const busy = !panel.hidden || clean
    clean = false
    hud.classList.remove('clean')
    panel.hidden = true
    return busy
  }
  const adjust=n=>{
    const lo=.225,hi=2.64
    const u=(zoom-lo)/(hi-lo)
    zoom=lo+(hi-lo)/(1+(1-u)/Math.max(.0001,u)*Math.pow(n,-1.8))
  }
  function command(k, yaw) {
    hint.hidden = true
    if(k==='pov'||k==='third'){
      if(opt.camera!=='pov')freeMode=opt.camera
      opt.camera=k==='pov'?'pov':freeMode
      targetPitch=pitch=spin=lift=0
      targetYaw=az
      stop();save()
    } else if (k === 'clean') {
      clean = true
      panel.hidden = true
      hud.classList.add('clean')
    } else if (k === 'camera') {
      if (clean) stop()
      if (panel.hidden) paint()
      panel.hidden = !panel.hidden
    } else if (k === 'live') {
      stop(); onPhoto('live')
    } else if (k === 'polaroid') {
      panel.hidden = true
      onPhoto('snap')
    } else if (k === 'wave' || k === 'peace') {
      onPhoto(k)
    } else if (k === 'reset') align(yaw)
    else if (k === 'out' || k === 'in') adjust(k === 'in' ? 0.85 : 1.18)
    else if (Object.hasOwn(modes, k)) {
      opt.camera = k
      zoom = 1
      pitch = 0
      panel.hidden = true
      save()
    } else stop()
  }
  const pinch = () => {
    const [a, b] = touches.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  hud.onpointerdown = (e) => {
    if (!active || e.target !== hud) return
    panel.hidden = true
    if (!touches.size) dragging = false
    stamp=e.timeStamp;spin=lift=0;touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
    hud.setPointerCapture(e.pointerId)
  }
  hud.onpointermove = (e) => {
    const pt = touches.get(e.pointerId)
    if (!pt) return
    const d = touches.size === 2 && pinch()
    const dx = e.clientX - pt.x,
      dy = e.clientY - pt.y
    if (!dragging && Math.abs(dx) + Math.abs(dy) < 4) return
    dragging = hint.hidden = true
    pt.x = e.clientX
    pt.y = e.clientY
    if (d) adjust(d / Math.max(1, pinch()))
    else {
      const factor = ((0.45 + opt.sensitivity * 1.3) * 3.7) / Math.min(970, innerWidth)
      const sec=clamp((e.timeStamp-stamp)*.001,.009,.07)
      stamp=e.timeStamp
      spin=.55*spin-.45*clamp(dx*factor/sec,-4,4)
      lift=.55*lift+.45*clamp(dy*factor*.63/sec,-2.1,2.1)
      targetYaw = wrap(targetYaw - dx * factor)
      targetPitch=clamp(targetPitch+dy*factor*.63,-1.9,1.9)
    }
  }
  hud.onlostpointercapture = hud.onpointercancel = hud.onpointerup = (e) => touches.delete(e.pointerId)
  hud.onwheel = (e) => {
    if (!active || e.target !== hud) return
    e.preventDefault()
    adjust(Math.exp(clamp(e.deltaY * 0.001, -0.3, 0.3)))
  }
  return {
    align,
    command,
    stop,
    follow(yaw, dt) {
      drift(yaw, dt)
    },
    enable(on) {
      active = on
      touches.clear()
      dragging = false
      if (!on) panel.hidden = true
    },
    get pitch(){return pitch},
    get pov(){return opt.camera==='pov'},
    get az() {
      return az
    },
    get clean() {
      return clean
    },
    get dragged() {
      return dragging
    },
    get filming() {
      return false
    },
    get shot() {
      return 0
    },
    get phase() {
      return 0
    },
    get night() {
      return null
    },
    update(x, z, dt, hero) {
        const m = mode(),
          portrait = clamp(1 - cam.aspect, 0, 0.62)
        const ease = (a, b) => (dt <= 0.001 ? b : damp(a, b, 10, dt))
        if(!touches.size){
          const decay=Math.exp(-dt*9.6)
          targetYaw=wrap(targetYaw+spin*(1-decay)/9.6)
          targetPitch=clamp(targetPitch+lift*(1-decay)/9.6,-1.9,1.9)
          spin*=decay;lift*=decay
        }else if(performance.now()-stamp>92)spin=lift=0
        const pov=opt.camera==='pov'
        const lag=1-Math.exp(-dt*(touches.size?33:20))
        az=wrap(az+wrap(targetYaw-az)*lag)
        const limit=pov?1.47:targetPitch<0?.76:1.42
        pitch=damp(pitch,limit*Math.tanh(targetPitch/limit),24,dt)
        const cycling = hero.userData.riding
        range = ease(range, (cycling ? m[0]*.99 : m[0]) * zoom)
        tilt = ease(tilt, 1.51*Math.tanh((m[1]+pitch)/1.51))
        height = ease(height, cycling ? .76 : m[2])
        const motion=Math.min(1,(hero.userData.speed||0)/6)
        fov = ease(fov, m[3]+2.5*motion)
        roll=damp(roll,clamp(wrap(az-lastAz)/Math.max(dt,.01)*.024,-.06,.06)*motion,5,dt)
        lastAz=az
        cam.fov = fov + portrait * 29
        if (!drifting) { leadX=ease(leadX,0); leadZ=ease(leadZ,0) }
        drifting=false
        origin.set(x+leadX, Math.max(.21,height+hero.position.y), z+leadZ)
        dir.set(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt))
        const reach = range + portrait * .8
        let adjust=0
        const ux=Math.sin(az),uz=Math.cos(az)
        for(const [px,pz,r] of solids.poles||[]){
          const dx=px-origin.x,dz=pz-origin.z,d=dx*ux+dz*uz
          if(d<.38||d>reach*Math.cos(tilt)+r)continue
          const lateral=dx*uz-dz*ux
          // Clearance grows near the camera to keep poles outside the face.
          const margin=.20+.072*d
          if(Math.abs(lateral)>r+margin)continue
          const side=Math.abs(lateral)<.075&&shoulderOffset?Math.sign(shoulderOffset):lateral>=0?-1:1
          const turn=side*Math.atan2(r+margin-Math.abs(lateral),d)
          if(Math.abs(turn)>Math.abs(adjust))adjust=turn
        }
        shoulderOffset=ease(shoulderOffset,clamp(adjust,-.59,.59))
        dir.set(Math.sin(az+shoulderOffset)*Math.cos(tilt),Math.sin(tilt),Math.cos(az+shoulderOffset)*Math.cos(tilt))
        let safe = reach
        for (const box of solids) {
          if (box.containsPoint(origin)) continue
          if (ray.intersectBox(box,hit)) safe = Math.min(safe,hit.distanceTo(origin)-.32)
        }
        // Collapse immediately on collision, ease out only after clearing it.
        arm = Math.max(cycling?1.15:.78,Math.min(safe,ease(arm,safe)))
        cam.position.copy(origin).addScaledVector(dir, arm)
        cam.position.y=Math.max(.28,.28+floorY(cam.position.x,cam.position.z),cam.position.y)
        cam.lookAt(origin)
        cam.rotateZ(roll)
        hero.visible = true
      cam.updateProjectionMatrix()
    },
  }
}
