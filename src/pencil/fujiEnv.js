import * as T from 'three'

// Upgraded Artsy & Dramatic Lighting Themes:
// - Mini 4WD (Tamiya): Luminous Makoto Shinkai spring sakura sunrise + falling petals
// - Balap Bajaj: Dramatic cinematic tropical twilight sunset + glowing golden embers & sunbeams
const THEMES = {
  melati: {
    skyTint: '#ffffff',
    zenith: '#3e84d4',
    ground: '#5d8a55',
    fog: '#f0d8df',
    fogDensity: 0.00078,
    sunDir: [-0.48, 0.28, -0.83],
    sunColor: '#fff0cc',
    sunIntensity: 2.7,
    rimColor: '#ffb5d2',
    rimIntensity: 0.95,
    hemiSky: '#dceeff',
    hemiGround: '#826b6e',
    hemiIntensity: 1.55,
    night: 0.0,
    warmth: 0.16,
  },
  pagi: {
    skyTint: '#fff5e6',
    zenith: '#3a82d6',
    ground: '#6a8f60',
    fog: '#f2dfd0',
    fogDensity: 0.00076,
    sunDir: [-0.58, 0.24, -0.78],
    sunColor: '#ffedc0',
    sunIntensity: 2.75,
    rimColor: '#ffd0a6',
    rimIntensity: 0.9,
    hemiSky: '#ffeccc',
    hemiGround: '#7a7568',
    hemiIntensity: 1.5,
    night: 0.0,
    warmth: 0.2,
  },
  sore: {
    skyTint: '#ffffff',
    zenith: '#2c295c',
    ground: '#52342c',
    fog: '#d9896c',
    fogDensity: 0.00088,
    sunDir: [-0.56, 0.15, -0.81],
    sunColor: '#ffbd66',
    sunIntensity: 2.95,
    rimColor: '#ff6647',
    rimIntensity: 1.3,
    hemiSky: '#9c7bb8',
    hemiGround: '#593629',
    hemiIntensity: 1.35,
    night: 0.08,
    warmth: 0.36,
  },
  malam: {
    skyTint: '#55699e',
    zenith: '#0b142c',
    ground: '#161e30',
    fog: '#212e52',
    fogDensity: 0.00095,
    sunDir: [-0.44, 0.40, -0.80],
    sunColor: '#c8dfff',
    sunIntensity: 1.4,
    rimColor: '#7ca8ff',
    rimIntensity: 0.65,
    hemiSky: '#6889c4',
    hemiGround: '#2f384f',
    hemiIntensity: 1.15,
    night: 0.88,
    warmth: -0.14,
  },
  juara: {
    skyTint: '#fff8fc',
    zenith: '#2c76cc',
    ground: '#548056',
    fog: '#ebd6e4',
    fogDensity: 0.00072,
    sunDir: [-0.46, 0.34, -0.82],
    sunColor: '#fff5d8',
    sunIntensity: 2.8,
    rimColor: '#ffc2dc',
    rimIntensity: 1.0,
    hemiSky: '#e4f0ff',
    hemiGround: '#786870',
    hemiIntensity: 1.6,
    night: 0.0,
    warmth: 0.14,
  },
}

const BAJAJ_DEFAULT = {
  ...THEMES.sore,
  skyTint: '#ffffff',
  zenith: '#272352',
  fog: '#d48166',
  fogDensity: 0.00084,
  warmth: 0.38,
}

function makeSakuraPetalTex() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.clearRect(0, 0, 64, 64)
  const grad = g.createRadialGradient(28, 28, 4, 32, 32, 28)
  grad.addColorStop(0, '#fff7fa')
  grad.addColorStop(0.55, '#ffb8d2')
  grad.addColorStop(1, '#f280ac')
  g.fillStyle = grad
  // Soft teardrop cherry-blossom petal with tiny notched tip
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

function makeGoldenMoteTex() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30)
  grad.addColorStop(0, 'rgba(255, 250, 215, 1.0)')
  grad.addColorStop(0.32, 'rgba(255, 188, 76, 0.78)')
  grad.addColorStop(0.7, 'rgba(255, 112, 38, 0.25)')
  grad.addColorStop(1, 'rgba(255, 80, 20, 0.0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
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
      uTop: { value: new T.Color(tour ? '#2a2459' : '#357fd6') },
      uMid: { value: new T.Color(tour ? '#ff995e' : '#ffdce8') },
      uBot: { value: new T.Color(tour ? '#4d2e26' : '#587852') },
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
        col += vec3(1.0, 0.90, 0.72) * pow(sunAmt, 32.0) * 3.2;
        col += vec3(1.0, 0.78, 0.58) * pow(sunAmt, 4.5) * 0.5;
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

  // 1. Ultra-Artsy Painterly Panoramic Skybox (Sakura Sunrise for Mini 4WD, Dramatic Tropical Sunset for Bajaj)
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
    color: tour ? '#4a342c' : '#4a7a4f',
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
  sun.shadow.mapSize.set(1024, 1024)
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

  // 4. LIVE 3D ATMOSPHERIC PARTICLES FOLLOWING THE CAMERA:
  //    - Mini 4WD (Tamiya): Falling fluttering Sakura cherry blossom petals!
  //    - Balap Bajaj: Dramatic glowing golden-hour sunset embers / atmospheric light motes!
  const particleCount = tour ? 115 : 150
  const partTex = tour ? makeGoldenMoteTex() : makeSakuraPetalTex()
  const partGeo = new T.PlaneGeometry(1, 1)
  const partMat = new T.MeshBasicMaterial({
    map: partTex,
    transparent: true,
    opacity: tour ? 0.85 : 0.92,
    depthWrite: false,
    side: T.DoubleSide,
    blending: tour ? T.AdditiveBlending : T.NormalBlending,
  })
  const particles = new T.InstancedMesh(partGeo, partMat, particleCount)
  particles.frustumCulled = false
  scene.add(particles)

  let seed = tour ? 909 : 777
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pData = Array.from({ length: particleCount }, () => ({
    ox: (rnd() - 0.5) * 56,
    oy: rnd() * 24,
    oz: (rnd() - 0.5) * 56,
    fall: tour ? -(0.35 + rnd() * 0.75) : 1.65 + rnd() * 1.45,
    swayAmp: tour ? 0.8 + rnd() * 1.2 : 1.4 + rnd() * 2.0,
    swayFreq: 0.7 + rnd() * 1.4,
    phase: rnd() * Math.PI * 2,
    spin: (rnd() - 0.5) * 3.8,
    size: tour ? 0.28 + rnd() * 0.42 : 0.24 + rnd() * 0.28,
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
    skyMat.color.set(base.skyTint)
    capMat.color.set(base.zenith)
    sunDirVec.set(...base.sunDir).normalize()
    scene.background = new T.Color(base.fog)
    scene.fog = new T.FogExp2(base.fog, base.fogDensity)
    hemi.color.set(base.hemiSky)
    hemi.groundColor.set(base.hemiGround)
    hemi.intensity = base.hemiIntensity
    sun.color.set(base.sunColor)
    sun.intensity = base.sunIntensity
    rim.color.set(base.rimColor)
    rim.intensity = base.night > 0.5 ? 0.45 : base.rimIntensity
  }

  setTheme({ id: 'melati' })

  const spanXZ = 56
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

      // Animate falling Sakura petals (Mini 4WD) or drifting golden sunset embers (Bajaj) around camera
      const cx = camera.position.x
      const cy = camera.position.y
      const cz = camera.position.z
      for (let i = 0; i < particleCount; i++) {
        const d = pData[i]
        const px = cx + wrap(d.ox - cx + Math.sin(time * d.swayFreq + d.phase) * d.swayAmp + time * (tour ? 0.9 : -1.2), spanXZ)
        const py = cy - 4 + ((((d.oy - time * d.fall) % spanY) + spanY) % spanY)
        const pz = cz + wrap(d.oz - cz + Math.cos(time * d.swayFreq * 0.8 + d.phase) * d.swayAmp, spanXZ)
        dummy.position.set(px, py, pz)
        if (tour) {
          // Billboarding golden atmospheric motes that softly pulse in the sunset light
          dummy.quaternion.copy(camera.quaternion)
          const pulse = 0.72 + 0.35 * Math.sin(time * 2.4 + d.phase)
          dummy.scale.setScalar(d.size * pulse)
        } else {
          // Tumbling 3D sakura petals fluttering gently in the breeze
          dummy.rotation.set(
            time * d.spin + d.phase,
            time * d.spin * 0.7 + d.phase,
            Math.sin(time * 2.2 + d.phase) * 0.8,
          )
          dummy.scale.set(d.size, d.size * 1.2, 1)
        }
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
        glare: Math.pow(facing, tour ? 2.6 : 3.2) * (1 - activeTheme.night * 0.72) * (tour ? 0.92 : 0.72),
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
