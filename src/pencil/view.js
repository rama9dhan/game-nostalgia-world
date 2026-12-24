import * as T from 'three'
import { at, node, clamp, gap } from './track.js'
import { circuit } from './circuit.js'
import { createFujiEnv } from './fujiEnv.js'
import { paperPass } from './paper.js'
import { buildCar } from './car.js'
import { release, V, mesh } from './art.js'
import { stock, color } from './setup.js'

function createPuffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  // Soft layered billowing cloud puff (Fuji Drift dust/smoke)
  const blobs = [
    [64, 64, 52, 0.52],
    [46, 56, 34, 0.36],
    [82, 58, 36, 0.34],
    [62, 46, 32, 0.30],
    [54, 78, 30, 0.28],
  ]
  for (const [x, y, r, a] of blobs) {
    const grad = g.createRadialGradient(x, y, r * 0.1, x, y, r)
    grad.addColorStop(0, `rgba(255,255,255,${a})`)
    grad.addColorStop(0.55, `rgba(245,240,232,${a * 0.55})`)
    grad.addColorStop(1, 'rgba(245,240,232,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function createGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30)
  grad.addColorStop(0, 'rgba(255,255,240,1)')
  grad.addColorStop(0.35, 'rgba(255,180,65,0.85)')
  grad.addColorStop(0.75, 'rgba(255,95,20,0.3)')
  grad.addColorStop(1, 'rgba(255,60,10,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function view(root, p, signal, onLost) {
  const { tour } = p
  const renderer = new T.WebGLRenderer({ powerPreference: 'high-performance', antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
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
  const sparks = Array.from({ length: 48 }, () => {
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
  const skidGeo = new T.PlaneGeometry(0.46, 2.25)
  skidGeo.rotateX(-Math.PI / 2)
  const skids = Array.from({ length: 96 }, () => {
    const mat = new T.MeshBasicMaterial({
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
    for (let i = 0; i < 3; i++) {
      const car = tour ? tour.build(i, p) : buildCar(i ? { ...stock, shell: (p.shell + i) % 3 } : p)
      car.root.traverse((o) => {
        if (o.isMesh && o !== car.shadow && o !== car.shade && o !== car.glow) {
          o.castShadow = true
          o.receiveShadow = true
        }
      })
      scene.add(car.root)
      models.push(car)
    }
  }
  rebuild()
  function resize() {
    w = root.clientWidth || 1
    h = root.clientHeight || 1
    portrait = w < h
    camera.aspect = w / h
    const ratio =
      Math.min(
        devicePixelRatio,
        [1, 1.35, 1.7][p.quality],
        Math.sqrt([6e5, 1.2e6, 2.1e6][p.quality] / (w * h)),
      ) * scale
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    pass.resize(canvas.width, canvas.height, p.quality)
    prev = ''
  }
  resize()
  const ro = new ResizeObserver(() => {
    if (root.clientWidth !== w || root.clientHeight !== h) resize()
  })
  ro.observe(root)
  const onVvResize = () => resize()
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
    if (dt > 0.038) {
      slow++
      fast = 0
    } else if (dt > 0 && dt < 0.021) {
      fast++
      slow = Math.max(0, slow - 1)
    }
    if (slow > 18 && scale > 0.58) {
      scale *= 0.82
      slow = 0
      resize()
    }
    if (fast > 180 && scale < 1) {
      scale = Math.min(1, scale + 0.12)
      fast = 0
      resize()
    }
    const menu = ['menu', 'garage', 'help'].includes(state),
      garage = state === 'garage'
    const c = r.cars[0],
      s = menu ? 0 : c.prev + (c.s - c.prev) * alpha,
      d = menu ? 0 : c.prevD + (c.d - c.prevD) * alpha
    const speed = menu ? 0 : clamp(c.v / 90, 0, 1)
    if (!p.motion) animate(timer)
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
        if (car.glow.visible && car.glow.material?.color) car.glow.material.color.set(color(x.setup))
        if (car.tailMat) car.tailMat.emissiveIntensity = !menu && x.acc < -10 ? 2.8 : 1.1
        car.wheels.forEach((t) => (t.rotation.x = demo ? -timer * 95 : menu ? 0 : x.spin))
        if (Math.abs(dd) > 12.7) car.rollers.forEach((t) => (t.rotation.y += (dt * x.v) / 0.16))
      }

      // Fuji Drift Particles: Billowing Drift Dust/Smoke + Persistent Skidmarks + Exhaust Backfire
      if (!menu && dt && Math.abs(gap(ss, s)) < 75 && !x.finish && Math.abs(x.v) > 4) {
        const dust = Math.abs(dd) > 9,
          skid = x.acc < -16 || Math.abs(x.side) > 7.5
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
          const bodyHex = tour ? tour.color(x.i) : color(x.setup)
          for (const j of [-1, 1]) {
            const sp = sparks[sparkSlot++ % sparks.length]
            sp.m.visible = true
            sp.maxLife = spark ? 0.24 : 0.22
            sp.life = sp.maxLife
            at(ss - 1.65, dd + j * (spark ? 0.82 : 0.34), spark ? 0.48 : 0.44, sp.m.position)
            sp.vel.copy(node(ss).r).multiplyScalar(j * (spark ? 4.4 : 1.1))
            sp.vel.y = spark ? 3.8 + Math.random() * 2.0 : 0.6 + Math.random() * 0.8
            sp.m.material.color.set(spark ? '#ffc233' : sparkSlot % 2 === 0 ? '#ffdd55' : bodyHex)
            sp.m.scale.setScalar(spark ? 0.72 : 0.92)
            sp.m.material.opacity = 0.95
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

      const dist = tour ? (portrait ? 9.8 : 8.2) : portrait ? 8.8 : 7.1
      const camH = tour ? (portrait ? 4.45 : 3.9) : portrait ? 3.55 : 2.85
      eye.copy(carPos).addScaledVector(fwd, -dist)
      eye.y = carPos.y + camH

      look.copy(carPos).addScaledVector(fwd, portrait ? 10.5 : 12.0)
      look.y = carPos.y + (tour ? 1.55 : 0.85)

      targetFov = (portrait ? 66 : 52) + (!p.motion && c.boost > 0 ? 3.5 : 0)
      if (portrait) camera.setViewOffset(w, h, 0, h * 0.045, w, h)
    } else {
      const onboard = mode === 1
      if (onboard && tour) {
        const player = models[0].root
        player.updateMatrixWorld()
        eye.set(0, 1.39, -0.29).applyMatrix4(player.matrixWorld)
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
    camera.fov = smoothFov
    camera.lookAt(smoothLook)
    camera.updateProjectionMatrix()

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
    info: () => ({ ...renderer.info.render, ...renderer.info.memory, scale }),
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
