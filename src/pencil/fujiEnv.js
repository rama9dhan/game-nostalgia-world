import * as T from 'three'

// Realistic Jakarta atmosphere & lighting themes:
// Mini 4WD = Jl. M.H. Thamrin / Bundaran HI (warm late-afternoon metropolitan haze)
// Balap Bajaj = Area Monas / Medan Merdeka (golden-hour Jakarta sunset haze)
const THEMES = {
  melati: {
    skyTint: '#ffffff',
    zenith: '#7da3c7',
    ground: '#3b3c42',
    fog: '#dfc8b2',
    fogDensity: 0.00105,
    sunDir: [-0.52, 0.30, -0.80],
    sunColor: '#ffe7c2',
    sunIntensity: 2.35,
    hemiSky: '#e8d8c8',
    hemiGround: '#4a4744',
    hemiIntensity: 1.45,
    night: 0.0,
    warmth: 0.16,
  },
  pagi: {
    skyTint: '#fff6e8',
    zenith: '#6298cc',
    ground: '#42454a',
    fog: '#e6d8c5',
    fogDensity: 0.00095,
    sunDir: [-0.60, 0.28, -0.75],
    sunColor: '#fff0d0',
    sunIntensity: 2.4,
    hemiSky: '#eef2f7',
    hemiGround: '#54534e',
    hemiIntensity: 1.5,
    night: 0.0,
    warmth: 0.12,
  },
  sore: {
    skyTint: '#ffd8ba',
    zenith: '#6b6485',
    ground: '#3d3738',
    fog: '#e5b899',
    fogDensity: 0.00112,
    sunDir: [-0.58, 0.18, -0.79],
    sunColor: '#ffd494',
    sunIntensity: 2.45,
    hemiSky: '#f5cfa8',
    hemiGround: '#52443e',
    hemiIntensity: 1.38,
    night: 0.05,
    warmth: 0.28,
  },
  malam: {
    skyTint: '#4f628a',
    zenith: '#141d33',
    ground: '#1a1d26',
    fog: '#232d45',
    fogDensity: 0.00118,
    sunDir: [-0.44, 0.42, -0.79],
    sunColor: '#c9dcff',
    sunIntensity: 1.25,
    hemiSky: '#6883b8',
    hemiGround: '#292e3d',
    hemiIntensity: 1.12,
    night: 0.88,
    warmth: -0.14,
  },
  juara: {
    skyTint: '#f7f9fc',
    zenith: '#5b8ec4',
    ground: '#3d4047',
    fog: '#d8cfc4',
    fogDensity: 0.00092,
    sunDir: [-0.46, 0.38, -0.80],
    sunColor: '#fff3d6',
    sunIntensity: 2.5,
    hemiSky: '#e8eef5',
    hemiGround: '#4e5054',
    hemiIntensity: 1.55,
    night: 0.0,
    warmth: 0.1,
  },
}

const BAJAJ_DEFAULT = {
  ...THEMES.sore,
  skyTint: '#ffffff',
  zenith: '#7a728e',
  fog: '#e3bc9b',
  fogDensity: 0.00108,
  warmth: 0.24,
}

function buildPmremEnv(renderer, tour) {
  const pmrem = new T.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const envScene = new T.Scene()
  const skyGeo = new T.SphereGeometry(40, 20, 12)
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: {
      uTop: { value: new T.Color(tour ? '#586285' : '#6590bf') },
      uMid: { value: new T.Color(tour ? '#f2c49b' : '#ebd9c5') },
      uBot: { value: new T.Color('#3b3d42') },
      uSun: { value: new T.Vector3(-0.55, 0.28, -0.78).normalize() },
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
          ? mix(uMid, uTop, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(uMid, uBot, pow(clamp(-h, 0.0, 1.0), 0.4));
        float sunAmt = max(dot(d, uSun), 0.0);
        col += vec3(1.0, 0.90, 0.74) * pow(sunAmt, 36.0) * 2.5;
        col += vec3(1.0, 0.84, 0.64) * pow(sunAmt, 5.0) * 0.35;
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

  // 1. Photorealistic Jakarta Skyline Panorama (Thamrin for Mini 4WD, Monas for Balap Bajaj)
  const loader = new T.TextureLoader()
  const skyPath = tour ? '/assets/racing/monas_sky.jpg' : '/assets/racing/thamrin_sky.jpg'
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

  // 2. Urban concrete ground plane beneath the city
  const groundGeo = new T.CircleGeometry(1320, 40)
  groundGeo.rotateX(-Math.PI / 2)
  const groundMat = new T.MeshStandardMaterial({
    color: '#3a3c42',
    roughness: 0.94,
    metalness: 0.04,
  })
  const ground = new T.Mesh(groundGeo, groundMat)
  ground.position.y = -18.5
  ground.receiveShadow = true
  scene.add(ground)

  // 3. Real-time Sun Lighting Rig + Following Soft Shadows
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

  const rim = new T.DirectionalLight(defaultTheme.sunColor, 0.42)
  rim.position.set(-defaultTheme.sunDir[0] * 60, 28, -defaultTheme.sunDir[2] * 60)
  scene.add(rim)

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
    rim.intensity = base.night > 0.5 ? 0.28 : 0.42
  }

  setTheme({ id: 'melati' })

  return {
    setTheme,
    update(time, camera, focusPos) {
      skyCyl.position.set(camera.position.x, camera.position.y + 205, camera.position.z)
      skyCap.position.set(camera.position.x, camera.position.y + 660, camera.position.z)
      if (focusPos) {
        sun.target.position.copy(focusPos)
        sun.position.copy(focusPos).addScaledVector(sunDirVec, 65)
        sun.target.updateMatrixWorld()
      }
      sunPosWorld.copy(camera.position).addScaledVector(sunDirVec, 900)
      sunNdc.copy(sunPosWorld).project(camera)
      camera.getWorldDirection(camForward)
      const facing = T.MathUtils.clamp(camForward.dot(sunDirVec), 0, 1)
      return {
        u: sunNdc.x * 0.5 + 0.5,
        v: sunNdc.y * 0.5 + 0.5,
        glare: Math.pow(facing, 3.5) * (1 - activeTheme.night * 0.72) * 0.55,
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
      groundGeo.dispose()
      groundMat.dispose()
      envRT.dispose()
      scene.environment = null
    },
  }
}
