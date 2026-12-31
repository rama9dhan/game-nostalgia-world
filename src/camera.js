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
  let freeMode=opt.camera==='pov'?'third':opt.camera,targetYaw=0,targetPitch=0
  let dragging = false,
    active = false
  const touches = new Map()
  const origin = new T.Vector3(),
    dir = new T.Vector3(),
    hit = new T.Vector3()
  const ray = new T.Ray(origin, dir)
  const clampPitch=v=>opt.camera==='pov'?clamp(v,-1.47,1.47):clamp(v,-.76,1.42)
  function clearance(ray,reach){
    let dist=reach
    for(const b of solids)if(!b.containsPoint(origin)&&ray.intersectBox(b,hit))dist=Math.min(dist,hit.distanceTo(origin)-.25)
    const crowns=solids.crowns
    if(crowns)for(let i=0;i<crowns.length;i++){
      const c=crowns[i]
      if(!c.containsPoint(origin)&&ray.intersectSphere(c,hit))dist=Math.min(dist,origin.distanceTo(hit)-.14)
    }
    return dist
  }
  function align(yaw) {
    targetPitch=0;targetYaw=az = wrap(yaw - Math.PI)
    pitch = 0
    zoom = 1
    ;[range, tilt, height, fov] = mode()
    arm = range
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
      ['third','pov'].map((code,i)=>'<button data-cam="'+code+'" aria-pressed="'+((opt.camera==='pov')===!!i)+'">'+icon(i?'camera':'map')+' '+(opt.lang==='en'?['Free orbit','First person (POV)']:['Kamera Bebas','Kamera POV'])[i]+'</button>').join('')+
      '<button data-clean="yes">'+icon('camera')+(opt.lang==='en'?'Hide HUD':'Sembunyikan HUD')+'</button>'
  }
  function stop() {
    const busy = !panel.hidden || clean
    clean = false
    hud.classList.remove('clean')
    panel.hidden = true
    return busy
  }
  const adjust=n=>{
    const lo=.235,hi=4.28
    const u=(zoom-lo)/(hi-lo)
    zoom=lo+(hi-lo)/(1+(1-u)/Math.max(.0001,u)*Math.pow(n,-1.8))
  }
  function command(k, yaw) {
    hint.hidden = true
    if(k==='pov'||k==='third'){
      if(opt.camera!=='pov')freeMode=opt.camera
      opt.camera=k==='pov'?'pov':freeMode
      targetPitch=pitch=0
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
      targetPitch = pitch = 0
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
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
    hud.setPointerCapture(e.pointerId)
  }
  hud.onpointermove = (e) => {
    const pt = touches.get(e.pointerId)
    if (!pt) return
    const d = touches.size === 2 && pinch()
    const dx = e.clientX - pt.x,
      dy = e.clientY - pt.y
    if (!d&&!dragging && Math.abs(dx) + Math.abs(dy) < 4) return
    dragging = hint.hidden = true
    pt.x = e.clientX
    pt.y = e.clientY
    if (d) adjust(d / Math.max(1, pinch()))
    else {
      const factor = ((0.45 + opt.sensitivity * 1.3) * 3.7) / Math.min(970, innerWidth)
      targetYaw = wrap(targetYaw - dx * factor)
      targetPitch=clampPitch(targetPitch+dy*factor*.63)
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
    // Advance the orbit once, before physics substeps sample this frame's heading.
    aim(dt) {
      az=wrap(az+wrap(targetYaw-az)*(1-Math.exp(-38*dt)))
      pitch=damp(pitch,clampPitch(targetPitch),31,dt)
    },
    enable(on) {
      active = on
      touches.clear()
      dragging = false
      if (!on) panel.hidden = true
    },
    get range(){return range||mode()[0]},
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
        const cycling = hero.userData.riding
    const nearShot=opt.camera==='close'
    const minRange=nearShot?1.16+portrait*.33:1.02
    range=ease(range,Math.max(minRange,(cycling?m[0]*.99:m[0])*zoom))
    // Raise a wide establishing shot above the treeline. Manual pitch still
    // reaches both limits. The zoom never writes back to the orbit angles.
    const wideLift =1.09*T.MathUtils.smoothstep(zoom,1.22,3.98)*Math.max(0,1+Math.min(0,pitch)/.76)
    tilt = ease(tilt, 1.51*Math.tanh((m[1]+pitch+wideLift)/1.51))
    height=ease(height,cycling?.76:nearShot?m[2]+.104*(1-T.MathUtils.smoothstep(range,1.2,3.6)):m[2])
        fov = ease(fov,m[3])
        cam.fov = fov + portrait * 29
        origin.set(x, Math.max(.21,height+hero.position.y), z)
        dir.set(Math.sin(az) * Math.cos(tilt), Math.sin(tilt), Math.cos(az) * Math.cos(tilt))
    const reach=range+portrait*.8*T.MathUtils.smoothstep(range,1.3,4)
        // Only shorten the boom. An obstruction must never change the input axes.
    const clear=clearance(ray,reach)
    // A low planter or narrow post cannot force the lens through the hair.
    const safe=clear<minRange?Math.min(reach,minRange):clear
    arm=dt<=.001?safe:Math.max(minRange,damp(arm,safe,safe>arm?7:19,dt))
        cam.position.copy(origin).addScaledVector(dir, arm)
        cam.position.y=Math.max(.28,.28+floorY(cam.position.x,cam.position.z),cam.position.y)
        cam.lookAt(origin)
        hero.visible = true
      cam.updateProjectionMatrix()
    },
  }
}
