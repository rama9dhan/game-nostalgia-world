import * as T from 'three'
import { at, node, clamp, gap } from './track.js'
import { circuit } from './circuit.js'
import { createFujiEnv } from './fujiEnv.js'
import { paperPass } from './paper.js'
import { buildCar } from './car.js'
import { release, V, mesh } from './art.js'
import { stock, color, MINI_SKINS, getMiniSkin } from './setup.js'

function createPuffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  // Ultra-smooth 256x256 silky volumetric smoke/dust cloud (zero pixelation!)
  const blobs = [
    [128, 128, 108, 0.36],
    [94, 114, 72, 0.28],
    [164, 118, 76, 0.26],
    [124, 92, 68, 0.24],
    [110, 156, 66, 0.22],
    [152, 150, 62, 0.20],
  ]
  for (const [x, y, r, a] of blobs) {
    const grad = g.createRadialGradient(x, y, r * 0.05, x, y, r)
    grad.addColorStop(0, `rgba(255,255,255,${a})`)
    grad.addColorStop(0.45, `rgba(248,244,238,${a * 0.58})`)
    grad.addColorStop(0.82, `rgba(242,238,232,${a * 0.16})`)
    grad.addColorStop(1, 'rgba(242,238,232,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  return tex
}

function createGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  // Smooth 256x256 silk-feathered plasma/afterburner glow + crisp core (zero pixelated dots!)
  const grad = g.createRadialGradient(128, 128, 4, 128, 128, 122)
  grad.addColorStop(0, 'rgba(255,255,255,1.0)')
  grad.addColorStop(0.18, 'rgba(255,250,235,0.92)')
  grad.addColorStop(0.42, 'rgba(255,220,160,0.52)')
  grad.addColorStop(0.74, 'rgba(255,180,120,0.14)')
  grad.addColorStop(1, 'rgba(255,150,100,0.0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  // Subtle sleek energy flare cross-rays for anime boost punch
  g.globalCompositeOperation = 'lighter'
  for (let a = 0; a < 2; a++) {
    g.save()
    g.translate(128, 128)
    g.rotate(a * Math.PI * 0.5)
    const sg = g.createLinearGradient(-118, 0, 118, 0)
    sg.addColorStop(0, 'rgba(255,255,255,0)')
    sg.addColorStop(0.5, 'rgba(255,255,255,0.42)')
    sg.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = sg
    g.fillRect(-118, -8, 236, 16)
    g.restore()
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  return tex
}

function createSkidTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const g = c.getContext('2d')
  // Smooth feathered longitudinal tire rubber streak (no hard boxy rectangle edges!)
  const vg = g.createLinearGradient(0, 0, 0, 256)
  vg.addColorStop(0.0, 'rgba(255,255,255,0)')
  vg.addColorStop(0.22, 'rgba(255,255,255,0.85)')
  vg.addColorStop(0.78, 'rgba(255,255,255,0.85)')
  vg.addColorStop(1.0, 'rgba(255,255,255,0)')
  g.fillStyle = vg
  g.fillRect(0, 0, 128, 256)
  g.globalCompositeOperation = 'destination-in'
  const hg = g.createLinearGradient(0, 0, 128, 0)
  hg.addColorStop(0.0, 'rgba(255,255,255,0)')
  hg.addColorStop(0.25, 'rgba(255,255,255,0.95)')
  hg.addColorStop(0.45, 'rgba(255,255,255,0.65)')
  hg.addColorStop(0.55, 'rgba(255,255,255,0.65)')
  hg.addColorStop(0.75, 'rgba(255,255,255,0.95)')
  hg.addColorStop(1.0, 'rgba(255,255,255,0)')
  g.fillStyle = hg
  g.fillRect(0, 0, 128, 256)
  const tex = new T.CanvasTexture(c)
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  return tex
}

export function view(root, p, signal, onLost, model) {
  const { tour } = p
  const renderer = new T.WebGLRenderer({ powerPreference: 'high-performance', antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const canvas = renderer.domElement
  canvas.className = 'drawing'
  root.append(canvas)
  canvas.addEventListener('webglcontextlost', onLost, { signal })
  renderer.info.autoReset = false
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.125, 1700)

  // Fuji Drift Atmospheric Environment (Sky Dome, Volumetric Clouds, Lake, Mountains, Lights, PMREM)
  const env = createFujiEnv(scene, renderer, tour)
  function setAtmosphere(map) {
    if (!map) return
    env.setTheme(map)
  }

  const animate = circuit(scene, tour),
    pass = paperPass(renderer, tour),
    models = []

  // Soft billowing drift smoke / dust sprites (replaces boxy cubes)
  const puffTex = createPuffTexture()
  const glowTex = createGlowTexture()
  const skidTex = createSkidTexture()
  const puffs = Array.from({ length: 90 }, () => {
    const mat = new T.SpriteMaterial({
      map: puffTex,
      color: '#f2e4ce',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const sp = new T.Sprite(mat)
    sp.visible = false
    scene.add(sp)
    return { m: sp, life: 0, maxLife: 0.7, baseScale: 1, grow: 2.2, vel: new V() }
  })
  // Additive glowing exhaust backfire & boost/collision spark sprites
  const sparks = Array.from({ length: 72 }, () => {
    const mat = new T.SpriteMaterial({
      map: glowTex,
      color: '#ff9a2e',
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    const sp = new T.Sprite(mat)
    sp.visible = false
    scene.add(sp)
    return { m: sp, life: 0, maxLife: 0.25, vel: new V() }
  })
  // Persistent dark tire skidmarks on road surface (Fuji Drift signature!)
  const skidGeo = new T.PlaneGeometry(0.44, 2.55)
  skidGeo.rotateX(-Math.PI / 2)
  const skids = Array.from({ length: 96 }, () => {
    const mat = new T.MeshBasicMaterial({
      map: skidTex,
      color: '#1b191d',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
    const m = mesh(scene, skidGeo, mat)
    m.visible = false
    return { m, life: 0, maxLife: 4.5 }
  })

  let puffSlot = 0,
    sparkSlot = 0,
    skidSlot = 0,
    frameCount = 0,
    scale = 1,
    slow = 0,
    fast = 0,
    w,
    h,
    portrait,
    prev = '',
    timer = 0
  function rebuild() {
    for (const m of models) release(m.root)
    models.length = 0
    const rivalPool = [
      'sonic_saber', 'tridagger_x', 'dash_1_emperor', 'cyclone_magnum',
      'beak_spider', 'brocken_gigant', 'ray_stinger', 'beat_magnum_trf',
      'dash_2_burning_sun', 'gun_bluster_xto', 'max_breaker', 'proto_saber_jb',
    ].filter((id) => id !== (p.equippedSkin || 'magnum_saber'))
    for (let i = 0; i < 8; i++) {
      const car = tour ? tour.build(i, p, model) : buildCar(i ? {
        ...stock, shell: (p.shell + i) % 3, equippedSkin: rivalPool[(i - 1) % rivalPool.length],
      } : p, model)
      car.root.traverse((o) => {
        if (o.isMesh && o !== car.shadow && o !== car.shade && o !== car.glow) {
          o.castShadow = i === 0 && o.name !== 'windscreen'
          o.receiveShadow = true
        }
      })
      scene.add(car.root)
      models.push(car)
    }
  }
  rebuild()
  const isTouch = navigator.maxTouchPoints > 0
  function resize(keepCam = false) {
    w = root.clientWidth || 1
    h = root.clientHeight || 1
    portrait = w < h
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const dprCaps = isTouch ? [0.9, 1.15, 1.35] : [1, 1.35, 1.65]
    const pxCaps = isTouch ? [4.5e5, 8.5e5, 1.35e6] : [6e5, 1.2e6, 2.0e6]
    const ratio =
      Math.min(
        devicePixelRatio,
        dprCaps[p.quality] ?? 1.15,
        Math.sqrt((pxCaps[p.quality] ?? 8.5e5) / (w * h)),
      ) * scale
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    pass.resize(canvas.width, canvas.height, p.quality)
    if (!keepCam) prev = ''
  }
  resize()
  const ro = new ResizeObserver(() => {
    if (root.clientWidth !== w || root.clientHeight !== h) resize()
  })
  ro.observe(root)
  const onVvResize = () => {
    if (root.clientWidth !== w || root.clientHeight !== h) resize()
  }
  window.visualViewport?.addEventListener('resize', onVvResize, { signal })
  const eye = new V(),
    look = new V(),
    smoothLook = new V(),
    carPos = new V(),
    fwd = new V(),
    v = new V(),
    m = new T.Matrix4(),
    a = new V(),
    b = new V()
  let smoothFov = 64
  function orient(obj, s, d, y) {
    at(s, d, y, obj.position)
    const n = node(s),
      f = at(s + 1, 0, 0, a)
        .sub(at(s - 1, 0, 0, b))
        .normalize()
    v.crossVectors(f, n.up).normalize()
    obj.quaternion.setFromRotationMatrix(m.makeBasis(v, n.up, f.negate()))
  }
  function draw(dt, state, r, mode, angle, zoom, alpha, tilt) {
    if (w !== root.clientWidth || h !== root.clientHeight) resize()
    timer += dt
    frameCount++
    if (dt > 0.042) {
      slow++
    } else if (dt > 0 && dt < 0.024) {
      slow = Math.max(0, slow - 1)
    }
    // Single smooth downscale without oscillating or snapping camera
    if (slow > 40 && scale > 0.78) {
      scale = 0.78
      slow = 0
      resize(true)
    }
    const menu = ['menu', 'garage', 'help'].includes(state),
      garage = state === 'garage'
    const c = r.cars[0],
      s = menu ? 0 : c.prev + (c.s - c.prev) * alpha,
      d = menu ? 0 : c.prevD + (c.d - c.prevD) * alpha
    const speed = menu ? 0 : clamp(c.v / 90, 0, 1)
    if (!p.motion) animate(timer)
    // The fog reaches full opacity before the edge of the render range.
    if(tour&&scene.fog?.isFogExp2)scene.fog.density=.0055
    for (const x of r.cars) {
      const car = models[x.i],
        demo = menu && x.i > 0
      const ss = demo ? ((timer * 33 + x.i * 31) % 230) - 115 : x.i ? x.prev + (x.s - x.prev) * alpha : s
      const dd = demo ? (x.i === 1 ? -5 : 5) : x.i ? x.prevD + (x.d - x.prevD) * alpha : d
      car.root.visible = menu ? !garage || !x.i : !x.i || !x.finish
      if (!car.root.visible) continue
      orient(car.root, ss, dd, 0)
      car.root.rotateY(menu ? 0 : -clamp(x.side / (Math.abs(x.v) + 18), -0.19, 0.19))
      if (tour) {
        const y=((ss-64+3850+175)%350)-175
        if(!p.motion&&!menu){
         car.root.position.y+=.162*Math.exp(-y*y*.47)
         car.root.rotateX(-.034*y*Math.exp(-y*y*.28))
         if(x.hit>0&&!p.motion){
           const impulse=(x.shock||.6)*(x.impact||1)
           const pulse=Math.sin(x.hit*22)*Math.sqrt(x.hit/.28)
           car.root.rotateY(impulse*pulse*.41)
           car.root.rotateZ(-impulse*pulse*.19)
           car.root.rotateX(-Math.abs(impulse)*.123*Math.sin(x.hit*33))
           car.root.position.y+=Math.abs(impulse)*.23*Math.abs(pulse)
          }
        }
        car.onboard?.(!menu && mode === 1)
        car.shade.visible = true
        car.update(
          menu ? (demo ? (dt * 33) / 1.46 : 0) : (dt * x.v) / 1.46,
          menu ? 0 : x.input,
          !menu && x.acc < -10,
          timer,
          menu ? 0 : x.v * 0.37,
          p.motion,
        )
      } else {
        car.body.rotation.set(
          menu || p.motion ? 0 : x.acc * 0.0009,
          0,
          menu || p.motion ? 0 : -x.side * 0.004,
        )
        car.shadow.visible = true
        car.glow.visible = !menu && x.boost > 0
        if (car.glow.visible) {
          const fx = car.skin?.boostFx
          if (car.glow.material?.color) car.glow.material.color.set(fx ? fx.primary : color(x.setup))
          const pulse = 0.88 + 0.24 * Math.sin(timer * 34 + x.i)
          car.glow.scale.set(1, 1, pulse)
        }
        if (car.tailMat) car.tailMat.emissiveIntensity = !menu && x.acc < -10 ? 2.8 : 1.1
        car.wheels.forEach((t) => (t.rotation.x = demo ? -timer * 95 : menu ? 0 : x.spin))
        if (Math.abs(dd) > 12.7) car.rollers.forEach((t) => (t.rotation.y += (dt * x.v) / 0.16))
      }

      // Fuji Drift Particles: Billowing Drift Dust/Smoke + Persistent Skidmarks + Exhaust Backfire
      if (!menu && dt && Math.abs(gap(ss, s)) < 75 && !x.finish && Math.abs(x.v) > 4) {
        const dust = Math.abs(dd) > 9,
          skid = x.acc < -16 || Math.abs(x.side) > 7.5
        if(tour&&!p.motion&&frameCount%5===0){
          const pf=puffs[puffSlot++%puffs.length]
          pf.m.visible=true;pf.maxLife=pf.life=.56;pf.baseScale=.28;pf.grow=1.5
          at(ss-1.91,dd+.56,.35,pf.m.position);pf.vel.set(.19,.91,0)
          pf.m.material.color.set('#b8c3cb');pf.m.material.opacity=.32
        }
        if (skid || dust) {
          for (const j of [-1, 1]) {
            // Persistent dark tire skidmarks on road surface
            if (frameCount % 2 === 0) {
              const sk = skids[skidSlot++ % skids.length]
              sk.m.visible = true
              sk.life = sk.maxLife
              orient(sk.m, ss - 1.35, dd + j * (tour ? 0.58 : 0.84), 0.055)
              sk.m.material.color.set(dust ? '#4d3c28' : '#18171c')
              sk.m.material.opacity = dust ? 0.42 : 0.52
            }
            // Billowing sunlit drift smoke / rally dust plumes
            if (!p.motion && (frameCount + (j > 0 ? 1 : 0)) % 2 === 0) {
              const pf = puffs[puffSlot++ % puffs.length]
              pf.m.visible = true
              pf.maxLife = dust ? 0.85 : 0.68
              pf.life = pf.maxLife
              pf.baseScale = dust ? 1.15 : 0.95
              pf.grow = dust ? 3.2 : 2.6
              at(ss - 1.65, dd + j * (tour ? 0.62 : 0.88), 0.34, pf.m.position)
              pf.vel
                .set(0, 1.55 + Math.random() * 0.8, 0)
                .addScaledVector(node(ss).r, j * (1.1 + Math.random() * 0.9))
              pf.m.material.color.set(dust ? '#d6b68a' : '#f2ede4')
              pf.m.scale.setScalar(pf.baseScale)
              pf.m.material.opacity = 0.62
            }
          }
        }
        if (x.hit > 0 || x.boost > 0) {
          const spark = x.hit > 0
          const fx = !tour ? (car.skin?.boostFx || getMiniSkin(x.setup).boostFx) : null
          const primaryCol = spark ? '#ffc233' : fx ? fx.primary : '#ff9a2e'
          const secondaryCol = spark ? '#fff099' : fx ? fx.secondary : '#ffe066'
          const fam = fx?.family || 'fire'
          for (const j of [-1, 1]) {
            const sp = sparks[sparkSlot++ % sparks.length]
            sp.m.visible = true
            sp.maxLife = spark ? 0.22 : fam === 'sonic' || fam === 'magnum' ? 0.28 : 0.25
            sp.life = sp.maxLife
            const latOff = spark ? 0.82 : fam === 'sonic' ? 0.78 : fam === 'dark' || fam === 'venom' ? 0.66 : 0.38
            const hOff = spark ? 0.48 : fam === 'magnum' ? 0.58 : 0.44
            at(ss - 1.72, dd + j * latOff, hOff, sp.m.position)
            const spread = spark ? 4.2 : fam === 'sonic' ? 2.4 : fam === 'dark' || fam === 'venom' ? 2.8 : 1.25
            sp.vel.copy(node(ss).r).multiplyScalar(j * spread)
            sp.vel.y = spark ? 3.4 + Math.random() * 1.6 : fam === 'magnum' ? 1.1 + Math.random() * 0.7 : 0.55 + Math.random() * 0.6
            sp.m.material.color.set(sparkSlot % 2 === 0 ? primaryCol : secondaryCol)
            const sc = spark ? 0.85 : fam === 'magnum' || fam === 'sonic' ? 1.55 : 1.38
            sp.m.scale.set(sc, sc * (spark ? 1 : 0.78), 1)
            sp.m.material.opacity = 0.88
          }
        }
      }
    }
    for (const pf of puffs) {
      if (!pf.m.visible) continue
      pf.life -= dt
      if (menu || pf.life <= 0) {
        pf.m.visible = false
        continue
      }
      const prog = 1 - pf.life / pf.maxLife
      pf.m.position.addScaledVector(pf.vel, dt)
      pf.vel.multiplyScalar(Math.max(0, 1 - dt * 1.8))
      pf.m.scale.setScalar(pf.baseScale + prog * pf.grow)
      pf.m.material.opacity = (1 - prog) * (1 - prog) * 0.62
    }
    for (const sp of sparks) {
      if (!sp.m.visible) continue
      sp.life -= dt
      if (menu || sp.life <= 0) {
        sp.m.visible = false
        continue
      }
      const prog = 1 - sp.life / sp.maxLife
      sp.m.position.addScaledVector(sp.vel, dt)
      sp.m.scale.setScalar(Math.max(0.15, (1 - prog) * 0.95))
      sp.m.material.opacity = 1 - prog
    }
    for (const sk of skids) {
      if (!sk.m.visible) continue
      sk.life -= dt
      if (menu || sk.life <= 0) {
        sk.m.visible = false
        continue
      }
      sk.m.material.opacity = Math.min(0.48, (sk.life / sk.maxLife) * 0.55)
    }

    // === ROCK-STEADY CAR-ANCHORED RACING CAMERA (NO HILL-DIP / NO WOBBLE) ===
    let targetFov
    camera.clearViewOffset()
    if (menu) {
      const az = garage ? angle : 2.34 + (p.motion ? 0 : 0.29 * Math.sin(timer * 0.48)),
        rise = 0
      const radius =
        (tour ? 1.13 : 1) * (garage ? zoom : 1) * (portrait ? 8.9 : Math.max(6.15, 10.5 / camera.aspect))
      at(s, Math.sin(az) * radius, rise + radius * (garage ? tilt : 0.47), eye).addScaledVector(
        node(s).f,
        -Math.cos(az) * radius,
      )
      at(s, 0, rise + (tour ? 1.32 : 0.49), look)
      camera.setViewOffset(w, h, portrait ? 0 : -Math.min(w * 0.246, 240), portrait ? h * 0.303 : 0, w, h)
      targetFov = portrait ? 64 : 43
    } else if (mode === 0) {
      // Anchor directly to the car's 3D position + horizontal track heading so uphills/downhills NEVER dip the camera!
      at(s, d, 0, carPos)
      at(s + 2.5, d, 0, a)
      at(s - 2.5, d, 0, b)
      fwd.subVectors(a, b)
      fwd.y = 0
      if (fwd.lengthSq() > 1e-6) fwd.normalize()
      else fwd.set(0, 0, -1)

      const dist = tour ? (portrait ? 9.8 : 8.2) : (portrait ? 8.9 : 7.15) + (p.motion?0:speed*.65)
      const camH = tour ? (portrait ? 4.45 : 3.9) : (portrait ? 3.65 : 2.95) + (p.motion?0:speed*.34)
      eye.copy(carPos).addScaledVector(fwd, -dist)
      eye.y = carPos.y + camH

      look.copy(carPos).addScaledVector(fwd, portrait ? 10.5 : 12.0)
      look.y = carPos.y + (tour ? 1.55 : 0.85)
      if(!tour && !p.motion){
        at(s+10+speed*6,d*.72,1,a)
        look.lerp(a,.44*speed)
      }

      targetFov = (portrait ? 66 : 52) + (!p.motion && c.boost > 0 ? 3.5 : 0) + (!p.motion&&!tour?speed*4:0)
      if (portrait) camera.setViewOffset(w, h, 0, h * 0.045, w, h)
    } else {
      const onboard = mode === 1
      if (onboard && tour) {
        const player = models[0].root
        player.updateMatrixWorld()
        eye.set(0, 1.345, -0.16).applyMatrix4(player.matrixWorld)
      } else at(s + (onboard ? 0.02 : 1.94), d, onboard ? 1.39 : 0.52, eye)
      at(s + 12, d, onboard ? (tour ? 1.24 : 0.32) : 0.66, look)
      targetFov = portrait ? 82 : 68
    }

    const key = menu ? state : mode
    const snap = key !== prev || mode !== 0 || p.motion || menu || dt <= 0
    if (snap) {
      camera.position.copy(eye)
      smoothLook.copy(look)
      smoothFov = targetFov
    } else {
      camera.position.lerp(eye, 1 - Math.exp(-dt * 11))
      smoothLook.lerp(look, 1 - Math.exp(-dt * 14))
      smoothFov += (targetFov - smoothFov) * (1 - Math.exp(-dt * 6))
    }
    prev = key
    if(tour&&!menu&&!p.motion&&c.hit>.001){camera.position.y+=.66*Math.sin(timer*113)*c.hit;camera.position.x+=.79*Math.cos(timer*94)*c.hit*(c.impact||1)}
    camera.lookAt(smoothLook)
    if(!menu && !tour && !mode && !p.motion)camera.rotateZ(clamp(node(s).k*c.v*c.v*.00115,-.038,.038))
    if (Math.abs(camera.fov - smoothFov) > 0.015 || snap) {
      camera.fov = smoothFov
      camera.updateProjectionMatrix()
    }

    at(s, d, 0, carPos)
    const envState = env.update(timer, camera, carPos)
    renderer.info.reset()
    pass.draw(
      scene,
      camera,
      p.motion || !p.quality || menu ? 0 : clamp((speed - 0.61) * 1.6 + (c.boost ? 0.63 : 0), 0, 1),
      envState,
    )
  }
  return {
    paint: () => models[0].paint?.(),
    draw,
    resize,
    rebuild,
    setAtmosphere,
    canvas,
    info: () => ({fleet:tour?models.map(m=>[m.root.userData.livery,!!m.root.getObjectByName('Pengemudi')]):null, ...renderer.info.render, ...renderer.info.memory, scale, model: model?.name || 'procedural' }),
    dispose() {
      ro.disconnect()
      env.dispose()
      puffTex.dispose()
      glowTex.dispose()
      skidGeo.dispose()
      release(scene)
      pass.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
