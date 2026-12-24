import * as T from 'three'
import { at, node, clamp, gap } from './track.js'
import { circuit } from './circuit.js'
import { paperPass } from './paper.js'
import { buildCar } from './car.js'
import { release, V, mesh } from './art.js'
import { stock, color } from './setup.js'

export function view(root, p, signal, onLost) {
  const { tour } = p
  const renderer = new T.WebGLRenderer({ powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  canvas.className = 'drawing'
  root.append(canvas)
  canvas.addEventListener('webglcontextlost', onLost, { signal })
  renderer.info.autoReset = false
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.125, 1700)
  scene.background = new T.Color(tour ? '#fc996e' : '#adc8e7')
  scene.fog = new T.FogExp2(tour ? '#f59b74' : '#e9e6d9', tour ? 0.0029 : 0.00148)
  scene.add(new T.HemisphereLight(tour ? '#ffe5cc' : '#fffaff', tour ? '#c08ea4' : '#e8d6c9', 2.15))
  const key = new T.DirectionalLight('#fff8dd', 1.51)
  key.position.set(-6, 11, -4)
  scene.add(key)
  let trackGroup = new T.Group()
  scene.add(trackGroup)
  let animate = circuit(trackGroup, tour)
  const pass = paperPass(renderer, tour),
    models = []
  function setAtmosphere(map) {
    if (!map) return
    scene.background.set(tour ? map.bajajSky : map.sky)
    scene.fog.color.set(tour ? map.bajajFog : map.fog)
  }
  function rebuildTrack(map) {
    if (trackGroup) release(trackGroup)
    trackGroup = new T.Group()
    scene.add(trackGroup)
    animate = circuit(trackGroup, tour)
    if (map) {
      scene.background.set(tour ? map.bajajSky : map.sky)
      scene.fog.color.set(tour ? map.bajajFog : map.fog)
    }
  }
  const fx = Array.from({ length: 120 }, (_, i) => {
    const m = mesh(
      scene,
      new T.BoxGeometry(1, 1, 1),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    )
    m.visible = false
    return { m, life: 0, vel: new V() }
  })
  let slot = 0,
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
  const eye = new V(),
    look = new V(),
    v = new V(),
    m = new T.Matrix4(),
    a = new V(),
    b = new V()
  function orient(obj, s, d, y) {
    at(s, d, y, obj.position)
    const n = node(s),
      f = at(s + 1, 0, 0, a)
        .sub(at(s - 1, 0, 0, b))
        .normalize()
    v.crossVectors(f, n.up).normalize()
    obj.quaternion.setFromRotationMatrix(m.makeBasis(v, n.up, f.negate()))
  }
  function draw(dt, state, r, mode, angle, zoom, alpha, tilt, shake = 0) {
    if (w !== root.clientWidth || h !== root.clientHeight) resize()
    timer += dt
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
        car.wheels.forEach((t) => (t.rotation.x = demo ? -timer * 95 : menu ? 0 : x.spin))
        if (Math.abs(dd) > 12.7) car.rollers.forEach((t) => (t.rotation.y += (dt * x.v) / 0.16))
      }
      if (!menu && dt && Math.abs(gap(ss, s)) < 65 && !x.finish && Math.abs(x.v) > 4) {
        const dust = Math.abs(dd) > 9,
          skid = x.acc < -18 || Math.abs(x.side) > 10
        if (x.hit || x.boost || dust || skid)
          for (let j of [-1, 1]) {
            if (skid && !dust && !p.motion && p.quality > 0 && slot % 4 === 0) {
              const puff = fx[slot++ % fx.length]
              puff.m.visible = true
              puff.life = 0.45
              orient(puff.m, ss - 1.4, dd + j * 0.82, 0.3)
              puff.vel.set(0, 1.68, 0).addScaledVector(node(ss).r, j * 0.82)
              puff.m.material.color.set('#fff9e8')
              puff.m.scale.set(0.62, 0.39, 0.78)
            }
            const spark = x.hit > 0
            const bolt = !spark && x.boost > 0
            const bodyHex = tour ? tour.color(x.i) : color(x.setup)
            if (bolt) {
              // Gear Crash-style car-colored fiery/plasma boost aura + golden core sparks
              const flame = fx[slot++ % fx.length]
              flame.m.visible = true
              flame.life = 0.24
              const jitter = (Math.random() - 0.5) * 0.28
              orient(flame.m, ss - 1.45, dd + j * 0.42 + jitter, 0.36 + Math.random() * 0.18)
              flame.vel.copy(node(ss).r).multiplyScalar(j * (0.9 + Math.random() * 1.4))
              flame.vel.y = 0.7 + Math.random() * 1.3
              flame.m.material.color.set(slot % 3 === 0 ? '#ffe44d' : bodyHex)
              flame.m.scale.set(0.24 + Math.random() * 0.14, 0.2 + Math.random() * 0.14, 1.15 + Math.random() * 0.95)
              const ember = fx[slot++ % fx.length]
              ember.m.visible = true
              ember.life = 0.28
              orient(ember.m, ss - 1.25, dd + j * 0.72, 0.32 + Math.random() * 0.24)
              ember.vel.copy(node(ss).r).multiplyScalar(j * (2.6 + Math.random() * 2.2))
              ember.vel.y = 2.1 + Math.random() * 2.4
              ember.m.material.color.set(slot % 2 === 0 ? '#fff6b0' : '#ff4d1a')
              ember.m.scale.set(0.11, 0.11, 0.45)
            } else {
              const q = fx[slot++ % fx.length]
              q.m.visible = true
              q.life = spark ? 0.26 : 0.36
              orient(q.m, ss - 1.52, dd + j * 0.86, spark ? 0.48 : dust ? 0.32 : 0.061)
              q.vel.copy(node(ss).r).multiplyScalar(j * (spark ? 4.2 : dust ? 1 : 0))
              q.vel.y = spark ? 4.8 : dust ? 2 : 0
              q.m.material.color.set(spark ? (slot % 2 ? '#ffe03b' : '#ff3d24') : dust ? '#f2d5ad' : '#343343')
              q.m.scale.setScalar(dust ? 0.53 : spark ? 0.18 : 0.12)
              q.m.scale.z = spark ? 0.62 : dust ? 0.5 : 1.7
            }
          }
      }
    }
    for (const q of fx)
      if (q.m.visible) {
        q.life -= dt
        q.m.visible = !menu && q.life > 0
        q.m.material.opacity = q.life * (q.m.scale.z > 2 ? 2.5 : 1.4)
        q.m.position.addScaledVector(q.vel, dt)
      }
    let fov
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
      fov = portrait ? 64 : 43
    } else if (mode === 0) {
      const dist = tour ? (portrait ? 11 : 9) + speed * 2 : portrait ? 9.5 + speed * 1.7 : 6.75 + speed * 3.25
      at(
        s - dist,
        d - c.side * (portrait ? 0.012 : 0.033),
        tour ? 5.1 : portrait ? 3.88 : 2.89 + speed * 0.6,
        eye,
      )
      // Keep the arm inside the rails and above the surface, including crests.
      if (Math.abs(d) > 11) at(s - dist, d * 0.98, tour ? 5.2 : 3.8, eye)
      at(
        s + (portrait ? 8 : 10) + speed * 4,
        d * (portrait ? 0.975 : 0.9) + c.side * (portrait ? 0.053 : 0.14),
        tour ? 1.49 : 0.65,
        look,
      )
      fov = portrait ? 69 : 51
      if (portrait) camera.setViewOffset(w, h, 0, h * 0.055, w, h)
    } else {
      const onboard = mode === 1
      if (onboard && tour) {
        const player = models[0].root
        player.updateMatrixWorld()
        eye.set(0, 1.39, -0.29).applyMatrix4(player.matrixWorld)
      } else at(s + (onboard ? 0.02 : 1.94), d, onboard ? 1.39 : 0.52, eye)
      at(s + 11, d + c.side * 0.15, onboard ? (tour ? 1.24 : 0.17) : 0.66, look)
      fov = portrait ? 87 : 72
    }
    // Damp camera rotation separately from the car. Constrain the framing on tight bends.
    if (!menu && !mode) {
      const aim = at(s, d, tour ? 1.29 : 0.62, v).sub(eye)
      a.copy(look).sub(eye)
      const mix = portrait ? 0.78 : 0.35
      const k = Math.hypot(a.x, a.z) / Math.hypot(aim.x, aim.z)
      look.x += (eye.x + aim.x * k - look.x) * mix
      look.z += (eye.z + aim.z * k - look.z) * mix
    }
    const key = menu ? state : mode
    camera.position.lerp(eye, key !== prev || mode || p.motion || menu ? 1 : 1 - Math.exp(-dt * 42))
    prev = key
    if (shake > 0.05 && !p.motion && !menu) {
      camera.position.x += (Math.random() - 0.5) * shake * 0.045
      camera.position.y += (Math.random() - 0.5) * shake * 0.045
    }
    camera.fov = fov + (p.motion || menu ? 0 : speed * 5 + (c.boost ? 3.5 : 0))
    camera.lookAt(look)
    camera.updateProjectionMatrix()
    renderer.info.reset()
    pass.draw(
      scene,
      camera,
      p.motion || !p.quality || menu ? 0 : clamp((speed - 0.61) * 1.6 + (c.boost ? 0.63 : 0), 0, 1),
    )
  }
  return {
    paint: () => models[0].paint?.(),
    draw,
    resize,
    rebuild,
    rebuildTrack,
    setAtmosphere,
    canvas,
    info: () => ({ ...renderer.info.render, ...renderer.info.memory, scale }),
    dispose() {
      ro.disconnect()
      release(scene)
      pass.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
