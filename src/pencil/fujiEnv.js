import * as T from 'three'

// Upgraded Artsy & Dramatic Lighting Themes:
// - Mini 4WD (Tamiya): Luminous Makoto Shinkai spring sakura sunrise + abundant falling petals
// - Balap Bajaj: Dramatic cinematic golden-emerald valley twilight + falling emerald Banyan leaves
const THEMES = {
  melati: {
    skyTint: '#ffffff',
    zenith: '#3e84d4',
    ground: '#5d8a55',
    fog: '#f2d4df',
    fogDensity: 0.00072,
    sunDir: [-0.50, 0.24, -0.83],
    sunColor: '#ffebc2',
    sunIntensity: 3.1,
    rimColor: '#ff9ec4',
    rimIntensity: 1.35,
    hemiSky: '#e4f0ff',
    hemiGround: '#8a6c74',
    hemiIntensity: 1.65,
    night: 0.0,
    warmth: 0.24,
  },
  pagi: {
    skyTint: '#fff5e6',
    zenith: '#3a82d6',
    ground: '#6a8f60',
    fog: '#f4decb',
    fogDensity: 0.00070,
    sunDir: [-0.58, 0.22, -0.78],
    sunColor: '#ffe7b3',
    sunIntensity: 3.15,
    rimColor: '#ffc296',
    rimIntensity: 1.25,
    hemiSky: '#ffeed0',
    hemiGround: '#7e7568',
    hemiIntensity: 1.6,
    night: 0.0,
    warmth: 0.28,
  },
  sore: {
    skyTint: '#ffffff',
    zenith: '#1e3c4c',
    ground: '#3c5236',
    fog: '#c9a684',
    fogDensity: 0.00078,
    sunDir: [-0.56, 0.16, -0.81],
    sunColor: '#ffc870',
    sunIntensity: 3.15,
    rimColor: '#7be3a8',
    rimIntensity: 1.25,
    hemiSky: '#c4e6d8',
    hemiGround: '#4a543c',
    hemiIntensity: 1.5,
    night: 0.05,
    warmth: 0.34,
  },
  malam: {
    skyTint: '#55699e',
    zenith: '#0b142c',
    ground: '#161e30',
    fog: '#212e52',
    fogDensity: 0.00090,
    sunDir: [-0.44, 0.40, -0.80],
    sunColor: '#c8dfff',
    sunIntensity: 1.5,
    rimColor: '#7ca8ff',
    rimIntensity: 0.75,
    hemiSky: '#6889c4',
    hemiGround: '#2f384f',
    hemiIntensity: 1.2,
    night: 0.85,
    warmth: -0.14,
  },
  juara: {
    skyTint: '#fff8fc',
    zenith: '#2c76cc',
    ground: '#548056',
    fog: '#edd4e4',
    fogDensity: 0.00068,
    sunDir: [-0.46, 0.30, -0.82],
    sunColor: '#fff2cc',
    sunIntensity: 3.1,
    rimColor: '#ffb3d4',
    rimIntensity: 1.3,
    hemiSky: '#e8f2ff',
    hemiGround: '#7e6a74',
    hemiIntensity: 1.65,
    night: 0.0,
    warmth: 0.22,
  },
}

const BAJAJ_DEFAULT = {
  ...THEMES.sore,
  skyTint: '#ffffff',
  zenith: '#1c3e4f',
  fog: '#caa988',
  fogDensity: 0.00076,
  warmth: 0.34,
}

function makeSakuraPetalTex() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.clearRect(0, 0, 64, 64)
  const grad = g.createRadialGradient(28, 28, 4, 32, 32, 28)
  grad.addColorStop(0, '#fff7fa')
  grad.addColorStop(0.52, '#ffb6d2')
  grad.addColorStop(1, '#f078a6')
  g.fillStyle = grad
  g.beginPath()
  g.moveTo(32, 56)
  g.bezierCurveTo(10, 42, 8, 16, 26, 10)
  g.lineTo(32, 17)
  g.lineTo(38, 10)
  g.bezierCurveTo(56, 16, 54, 42, 32, 56)
  g.closePath()
  g.fill()
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function makeGreenLeafTex() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.clearRect(0, 0, 64, 64)
  const grad = g.createLinearGradient(16, 8, 48, 56)
  grad.addColorStop(0, '#a6f06e')
  grad.addColorStop(0.45, '#4ac256')
  grad.addColorStop(1, '#1e7a3d')
  g.fillStyle = grad
  // Crisp tropical banyan leaf silhouette
  g.beginPath()
  g.moveTo(32, 6)
  g.bezierCurveTo(52, 18, 54, 42, 32, 58)
  g.bezierCurveTo(10, 42, 12, 18, 32, 6)
  g.closePath()
  g.fill()
  // Sunlit midrib vein
  g.strokeStyle = 'rgba(220, 255, 175, 0.72)'
  g.lineWidth = 2.2
  g.beginPath()
  g.moveTo(32, 10)
  g.lineTo(32, 55)
  g.stroke()
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

function buildPmremEnv(renderer, tour) {
  const pmrem = new T.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const envScene = new T.Scene()
  const skyGeo = new T.SphereGeometry(40, 20, 12)
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: {
      uTop: { value: new T.Color(tour ? '#1f4959' : '#357fd6') },
      uMid: { value: new T.Color(tour ? '#f5b878' : '#ffdce8') },
      uBot: { value: new T.Color(tour ? '#2e4a34' : '#587852') },
      uSun: { value: new T.Vector3(-0.54, 0.24, -0.80).normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uTop, uMid, uBot, uSun;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = h >= 0.0
          ? mix(uMid, uTop, pow(clamp(h, 0.0, 1.0), 0.52))
          : mix(uMid, uBot, pow(clamp(-h, 0.0, 1.0), 0.4));
        float sunAmt = max(dot(d, uSun), 0.0);
        col += vec3(1.0, 0.90, 0.72) * pow(sunAmt, 32.0) * 2.4;
        col += vec3(1.0, 0.78, 0.58) * pow(sunAmt, 4.5) * 0.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  envScene.add(new T.Mesh(skyGeo, skyMat))
  const rt = pmrem.fromScene(envScene, 0.04)
  skyGeo.dispose()
  skyMat.dispose()
  pmrem.dispose()
  return rt
}

export function createFujiEnv(scene, renderer, tour) {
  const defaultTheme = tour ? BAJAJ_DEFAULT : THEMES.melati
  const envRT = buildPmremEnv(renderer, tour)
  scene.environment = envRT.texture

  // 1. Ultra-Artsy Painterly Panoramic Skybox (Sakura Sunrise for Mini 4WD, Dramatic Emerald-Gold Valley for Bajaj)
  const loader = new T.TextureLoader()
  const skyPath = tour ? '/assets/racing/bajaj_sky.jpg' : '/assets/racing/mini4wd_sky.jpg'
  const skyTex = loader.load(skyPath)
  skyTex.colorSpace = T.SRGBColorSpace
  skyTex.wrapS = T.MirroredRepeatWrapping
  skyTex.wrapT = T.ClampToEdgeWrapping
  skyTex.repeat.set(2, 1)

  const skyGeo = new T.CylinderGeometry(1180, 1180, 920, 48, 1, true)
  const skyMat = new T.MeshBasicMaterial({
    map: skyTex,
    color: new T.Color(defaultTheme.skyTint),
    side: T.BackSide,
    depthWrite: false,
    fog: false,
  })
  const skyCyl = new T.Mesh(skyGeo, skyMat)
  skyCyl.frustumCulled = false
  scene.add(skyCyl)

  const capGeo = new T.CircleGeometry(1220, 32)
  capGeo.rotateX(Math.PI / 2)
  const capMat = new T.MeshBasicMaterial({
    color: new T.Color(defaultTheme.zenith),
    side: T.DoubleSide,
    depthWrite: false,
    fog: false,
  })
  const skyCap = new T.Mesh(capGeo, capMat)
  skyCap.frustumCulled = false
  scene.add(skyCap)

  // 2. Distant horizon ground plane
  const waterGeo = new T.CircleGeometry(1320, 40)
  waterGeo.rotateX(-Math.PI / 2)
  const waterMat = new T.MeshStandardMaterial({
    color: tour ? '#2e4d34' : '#4a7a4f',
    roughness: 0.9,
    metalness: 0.05,
  })
  const ground = new T.Mesh(waterGeo, waterMat)
  ground.position.y = -18.5
  ground.receiveShadow = true
  scene.add(ground)

  // 3. Cinematic 3-Point Outdoor Lighting Rig (Key Sun + Dramatic Rim Backlight + Hemisphere Bounce)
  const hemi = new T.HemisphereLight(defaultTheme.hemiSky, defaultTheme.hemiGround, defaultTheme.hemiIntensity)
  scene.add(hemi)
  const sun = new T.DirectionalLight(defaultTheme.sunColor, defaultTheme.sunIntensity)
  sun.position.set(...defaultTheme.sunDir).multiplyScalar(65)
  sun.castShadow = true
  const sRes = navigator.maxTouchPoints > 0 ? 512 : 1024
  sun.shadow.mapSize.set(sRes, sRes)
  sun.shadow.camera.near = 5
  sun.shadow.camera.far = 160
  const sSpan = 26
  sun.shadow.camera.left = -sSpan
  sun.shadow.camera.right = sSpan
  sun.shadow.camera.top = sSpan
  sun.shadow.camera.bottom = -sSpan
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.03
  scene.add(sun)
  scene.add(sun.target)

  const rim = new T.DirectionalLight(defaultTheme.rimColor, defaultTheme.rimIntensity)
  rim.position.set(-defaultTheme.sunDir[0] * 60, 22, -defaultTheme.sunDir[2] * 60)
  scene.add(rim)

  // 4. ABUNDANT LIVE 3D FALLING FOLIAGE FOLLOWING THE CAMERA:
  //    - Mini 4WD (Tamiya): 280 fluttering blush-pink Sakura petals!
  //    - Balap Bajaj: 240 fluttering emerald-green Banyan leaves!
  const particleCount = tour ? 240 : 280
  const partTex = tour ? makeGreenLeafTex() : makeSakuraPetalTex()
  const partGeo = new T.PlaneGeometry(1, 1)
  const partMat = new T.MeshBasicMaterial({
    map: partTex,
    transparent: true,
    opacity: tour ? 0.92 : 0.94,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const particles = new T.InstancedMesh(partGeo, partMat, particleCount)
  particles.frustumCulled = false
  scene.add(particles)

  let seed = tour ? 909 : 777
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pData = Array.from({ length: particleCount }, () => ({
    ox: (rnd() - 0.5) * 58,
    oy: rnd() * 24,
    oz: (rnd() - 0.5) * 58,
    fall: tour ? 1.5 + rnd() * 1.35 : 1.7 + rnd() * 1.5,
    swayAmp: tour ? 1.3 + rnd() * 1.8 : 1.5 + rnd() * 2.1,
    swayFreq: 0.75 + rnd() * 1.35,
    phase: rnd() * Math.PI * 2,
    spin: (rnd() - 0.5) * 4.2,
    size: tour ? 0.28 + rnd() * 0.30 : 0.25 + rnd() * 0.28,
  }))
  const dummy = new T.Object3D()

  let activeTheme = defaultTheme
  const sunDirVec = new T.Vector3(...defaultTheme.sunDir).normalize()
  const sunPosWorld = new T.Vector3()
  const sunNdc = new T.Vector3()
  const camForward = new T.Vector3()

  function setTheme(map) {
    const id = map?.id || 'melati'
    const base = tour && id === 'melati' ? BAJAJ_DEFAULT : THEMES[id] || THEMES.melati
    activeTheme = base
    const daylight=1-(base.night||0)
    skyMat.color.set(base.skyTint).multiplyScalar(1+.069*daylight)
    capMat.color.set(base.zenith)
    sunDirVec.set(...base.sunDir).normalize()
    scene.background = new T.Color(base.fog)
    scene.fog = new T.FogExp2(base.fog, base.fogDensity*(1-.112*daylight))
    hemi.color.set(base.hemiSky)
    hemi.groundColor.set(base.hemiGround)
    hemi.intensity = base.hemiIntensity*(1+daylight*.127)
    sun.color.set(base.sunColor)
    sun.intensity = base.sunIntensity*(1+daylight*.076)
    rim.position.set(-sunDirVec.x*60,22,-sunDirVec.z*60)
    rim.color.set(base.rimColor)
    rim.intensity = base.night > 0.5 ? 0.45 : base.rimIntensity
  }

  setTheme({ id: 'melati' })

  const spanXZ = 58
  const spanY = 24
  const wrap = (v, span) => ((((v % span) + span) % span) - span * 0.5)

  return {
    setTheme,
    update(time, camera, focusPos) {
      skyCyl.position.set(camera.position.x, camera.position.y + 215, camera.position.z)
      skyCap.position.set(camera.position.x, camera.position.y + 670, camera.position.z)
      if (focusPos) {
        sun.target.position.copy(focusPos)
        sun.position.copy(focusPos).addScaledVector(sunDirVec, 65)
        sun.target.updateMatrixWorld()
      }

      // Animate abundant tumbling 3D falling Sakura petals (Mini 4WD) or Green Banyan Leaves (Bajaj)
      const cx = camera.position.x
      const cy = camera.position.y
      const cz = camera.position.z
      for (let i = 0; i < particleCount; i++) {
        const d = pData[i]
        const px = cx + wrap(d.ox - cx + Math.sin(time * d.swayFreq + d.phase) * d.swayAmp + time * (tour ? 1.15 : -1.35), spanXZ)
        const py = cy - 4 + ((((d.oy - time * d.fall) % spanY) + spanY) % spanY)
        const pz = cz + wrap(d.oz - cz + Math.cos(time * d.swayFreq * 0.8 + d.phase) * d.swayAmp, spanXZ)
        dummy.position.set(px, py, pz)
        dummy.rotation.set(
          time * d.spin + d.phase,
          time * d.spin * 0.72 + d.phase,
          Math.sin(time * 2.2 + d.phase) * 0.85,
        )
        dummy.scale.set(d.size, d.size * (tour ? 1.38 : 1.22), 1)
        dummy.updateMatrix()
        particles.setMatrixAt(i, dummy.matrix)
      }
      particles.instanceMatrix.needsUpdate = true

      sunPosWorld.copy(camera.position).addScaledVector(sunDirVec, 900)
      sunNdc.copy(sunPosWorld).project(camera)
      camera.getWorldDirection(camForward)
      const facing = T.MathUtils.clamp(camForward.dot(sunDirVec), 0, 1)
      return {
        u: sunNdc.x * 0.5 + 0.5,
        v: sunNdc.y * 0.5 + 0.5,
        glare: Math.pow(facing, tour ? 2.4 : 2.8) * (1 - activeTheme.night * 0.72) * (tour ? 0.95 : 0.86),
        warmth: activeTheme.warmth,
        night: activeTheme.night,
      }
    },
    dispose() {
      skyGeo.dispose()
      skyMat.dispose()
      skyTex.dispose()
      capGeo.dispose()
      capMat.dispose()
      waterGeo.dispose()
      waterMat.dispose()
      partGeo.dispose()
      partMat.dispose()
      partTex.dispose()
      envRT.dispose()
      scene.environment = null
    },
  }
}
