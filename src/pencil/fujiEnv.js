import * as T from 'three'

// Distinct lighting & sky tint themes for Mini 4WD (Ghibli Lakeside) and Balap Bajaj (Jakarta Sunset)
const THEMES = {
  melati: {
    skyTint: '#ffffff',
    zenith: '#2c76cc',
    ground: '#5d8a55',
    waterDeep: '#1d5696',
    waterShallow: '#3d8bc2',
    fog: '#c4e0f5',
    fogDensity: 0.00072,
    sunDir: [-0.52, 0.34, -0.78],
    sunColor: '#fff5d6',
    sunIntensity: 2.3,
    hemiSky: '#d4ecff',
    hemiGround: '#73855d',
    hemiIntensity: 1.55,
    night: 0.0,
    warmth: 0.08,
  },
  pagi: {
    skyTint: '#fff2d6',
    zenith: '#3e84d6',
    ground: '#708f64',
    waterDeep: '#246294',
    waterShallow: '#58a2ba',
    fog: '#f2e0c4',
    fogDensity: 0.00078,
    sunDir: [-0.62, 0.24, -0.74],
    sunColor: '#fff0c4',
    sunIntensity: 2.35,
    hemiSky: '#ffeccc',
    hemiGround: '#7b8c68',
    hemiIntensity: 1.5,
    night: 0.0,
    warmth: 0.16,
  },
  sore: {
    skyTint: '#ffcaa3',
    zenith: '#544a75',
    ground: '#6e4e44',
    waterDeep: '#2b3d66',
    waterShallow: '#a86b5e',
    fog: '#efb088',
    fogDensity: 0.00084,
    sunDir: [-0.58, 0.19, -0.79],
    sunColor: '#ffdc9c',
    sunIntensity: 2.45,
    hemiSky: '#ffd3ad',
    hemiGround: '#755a52',
    hemiIntensity: 1.4,
    night: 0.05,
    warmth: 0.28,
  },
  malam: {
    skyTint: '#485d8f',
    zenith: '#0c1630',
    ground: '#161e30',
    waterDeep: '#0c1a33',
    waterShallow: '#1e3c66',
    fog: '#1f3052',
    fogDensity: 0.00092,
    sunDir: [-0.44, 0.42, -0.79],
    sunColor: '#d4e4ff',
    sunIntensity: 1.25,
    hemiSky: '#6889c4',
    hemiGround: '#2f384f',
    hemiIntensity: 1.1,
    night: 0.9,
    warmth: -0.15,
  },
  juara: {
    skyTint: '#f5fbff',
    zenith: '#1e64c4',
    ground: '#527f54',
    waterDeep: '#184b87',
    waterShallow: '#3184b5',
    fog: '#b8dbf5',
    fogDensity: 0.00068,
    sunDir: [-0.46, 0.41, -0.78],
    sunColor: '#fff9e6',
    sunIntensity: 2.5,
    hemiSky: '#dceeff',
    hemiGround: '#6b805e',
    hemiIntensity: 1.6,
    night: 0.0,
    warmth: 0.06,
  },
}

const BAJAJ_DEFAULT = {
  ...THEMES.sore,
  skyTint: '#ffffff',
  fog: '#f0b892',
  fogDensity: 0.00072,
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
      uTop: { value: new T.Color(tour ? '#425285' : '#2672d4') },
      uMid: { value: new T.Color(tour ? '#ffbe8a' : '#c9e8ff') },
      uBot: { value: new T.Color(tour ? '#54423b' : '#4f6e49') },
      uSun: { value: new T.Vector3(-0.55, 0.32, -0.77).normalize() },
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
        col += vec3(1.0, 0.92, 0.78) * pow(sunAmt, 40.0) * 2.8;
        col += vec3(1.0, 0.85, 0.65) * pow(sunAmt, 5.0) * 0.4;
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

  // 1. Load Nano Banana Painted Panoramic Skybox (seamless MirroredRepeatWrapping!)
  const loader = new T.TextureLoader()
  const skyPath = tour ? '/assets/racing/bajaj_sky.jpg' : '/assets/racing/mini4wd_sky.jpg'
  const skyTex = loader.load(skyPath)
  skyTex.colorSpace = T.SRGBColorSpace
  skyTex.wrapS = T.MirroredRepeatWrapping
  skyTex.wrapT = T.ClampToEdgeWrapping
  skyTex.repeat.set(2, 1)

  // Seamless 360° horizon sky cylinder following the camera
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

  // Matching zenith cap above the cylinder so looking up never reveals a hole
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

  // 2. Clean distant lake / horizon ground plane beneath the circuit
  const waterGeo = new T.CircleGeometry(1320, 40)
  waterGeo.rotateX(-Math.PI / 2)
  const waterMat = new T.MeshStandardMaterial({
    color: tour ? '#54463e' : '#3a7a42',
    roughness: 0.92,
    metalness: 0.04,
  })
  const ground = new T.Mesh(waterGeo, waterMat)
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

  const rim = new T.DirectionalLight(defaultTheme.sunColor, 0.45)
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
    rim.intensity = base.night > 0.5 ? 0.3 : 0.45
  }

  setTheme({ id: 'melati' })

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
      sunPosWorld.copy(camera.position).addScaledVector(sunDirVec, 900)
      sunNdc.copy(sunPosWorld).project(camera)
      camera.getWorldDirection(camForward)
      const facing = T.MathUtils.clamp(camForward.dot(sunDirVec), 0, 1)
      return {
        u: sunNdc.x * 0.5 + 0.5,
        v: sunNdc.y * 0.5 + 0.5,
        glare: Math.pow(facing, 3.5) * (1 - activeTheme.night * 0.72) * 0.65,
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
      envRT.dispose()
      scene.environment = null
    },
  }
}
