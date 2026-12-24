import * as T from 'three'

// Atmospheric presets inspired by Fuji Drift's sunlit lakeside & golden-hour aesthetics
const THEMES = {
  melati: {
    zenith: '#1e63c6',
    horizon: '#a6d6f7',
    ground: '#5d8a9e',
    sunColor: '#fff4d2',
    sunGlow: '#ffd890',
    cloudLit: '#ffffff',
    cloudShadow: '#88aac9',
    waterDeep: '#16457d',
    waterShallow: '#2d7ea8',
    fog: '#b9daf2',
    fogDensity: 0.00095,
    sunDir: [-0.52, 0.34, -0.78],
    sunIntensity: 2.6,
    hemiSky: '#c7e6ff',
    hemiGround: '#7a8a62',
    hemiIntensity: 1.45,
    night: 0.0,
    warmth: 0.08,
  },
  pagi: {
    zenith: '#2c7ad6',
    horizon: '#fce7c4',
    ground: '#7e9c8c',
    sunColor: '#fff1c7',
    sunGlow: '#ffc978',
    cloudLit: '#fff8ea',
    cloudShadow: '#9db4cc',
    waterDeep: '#1d578a',
    waterShallow: '#489bb8',
    fog: '#ebd9be',
    fogDensity: 0.00105,
    sunDir: [-0.62, 0.24, -0.74],
    sunIntensity: 2.5,
    hemiSky: '#ffeccc',
    hemiGround: '#829470',
    hemiIntensity: 1.4,
    night: 0.0,
    warmth: 0.16,
  },
  sore: {
    zenith: '#2b4478',
    horizon: '#ff9c63',
    ground: '#7d534f',
    sunColor: '#ffdf9e',
    sunGlow: '#ff7b3b',
    cloudLit: '#ffd4a3',
    cloudShadow: '#73587a',
    waterDeep: '#203661',
    waterShallow: '#9e625e',
    fog: '#f0a67c',
    fogDensity: 0.00115,
    sunDir: [-0.58, 0.17, -0.79],
    sunIntensity: 2.75,
    hemiSky: '#ffd3a8',
    hemiGround: '#7d5e58',
    hemiIntensity: 1.3,
    night: 0.05,
    warmth: 0.34,
  },
  malam: {
    zenith: '#080e24',
    horizon: '#1f335c',
    ground: '#12192e',
    sunColor: '#dbe8ff',
    sunGlow: '#6f98e0',
    cloudLit: '#3c527a',
    cloudShadow: '#152038',
    waterDeep: '#09152b',
    waterShallow: '#1a365c',
    fog: '#1b2b4a',
    fogDensity: 0.00125,
    sunDir: [-0.44, 0.42, -0.79],
    sunIntensity: 1.35,
    hemiSky: '#6388c7',
    hemiGround: '#2e3852',
    hemiIntensity: 1.05,
    night: 1.0,
    warmth: -0.18,
  },
  juara: {
    zenith: '#1652b5',
    horizon: '#99d1f7',
    ground: '#4a7f9c',
    sunColor: '#fff9e6',
    sunGlow: '#ffe09e',
    cloudLit: '#ffffff',
    cloudShadow: '#7ca3cc',
    waterDeep: '#123e75',
    waterShallow: '#257aa8',
    fog: '#afd4f0',
    fogDensity: 0.00088,
    sunDir: [-0.46, 0.41, -0.78],
    sunIntensity: 2.75,
    hemiSky: '#d4ecff',
    hemiGround: '#6f8564',
    hemiIntensity: 1.5,
    night: 0.0,
    warmth: 0.06,
  },
}

const BAJAJ_DEFAULT_SORE = {
  ...THEMES.sore,
  zenith: '#284a85',
  horizon: '#ffaa6b',
  sunGlow: '#ff8a45',
  fog: '#f2b184',
  fogDensity: 0.00108,
  warmth: 0.28,
}

function buildPmremEnv(renderer, tour) {
  const pmrem = new T.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const envScene = new T.Scene()
  const skyGeo = new T.SphereGeometry(40, 24, 16)
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: {
      uTop: { value: new T.Color(tour ? '#2c5394' : '#1b64cc') },
      uMid: { value: new T.Color(tour ? '#ffb578' : '#b7e0ff') },
      uBot: { value: new T.Color(tour ? '#4a3d3b' : '#4a5d48') },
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
        col += vec3(1.0, 0.92, 0.78) * pow(sunAmt, 42.0) * 3.2;
        col += vec3(1.0, 0.85, 0.65) * pow(sunAmt, 5.0) * 0.45;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const sphere = new T.Mesh(skyGeo, skyMat)
  envScene.add(sphere)
  const rt = pmrem.fromScene(envScene, 0.04)
  skyGeo.dispose()
  skyMat.dispose()
  pmrem.dispose()
  return rt
}

function buildMountainRange(scene, tour) {
  const group = new T.Group()
  const pos = []
  const col = []
  const c = new T.Color()

  const addPeak = (cx, cz, radius, height, baseCol, midCol, snowCap = false) => {
    const segs = 28
    const rings = 5
    for (let r = 0; r < rings; r++) {
      const t0 = r / rings
      const t1 = (r + 1) / rings
      const rad0 = radius * (1 - t0 * 0.88)
      const rad1 = radius * (1 - t1 * 0.88)
      const y0 = -22 + Math.pow(t0, 1.25) * height
      const y1 = -22 + Math.pow(t1, 1.25) * height
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2
        const a1 = ((i + 1) / segs) * Math.PI * 2
        const ridge0 = 1 + 0.09 * Math.sin(a0 * 5 + cx * 0.01) + 0.05 * Math.cos(a0 * 9)
        const ridge1 = 1 + 0.09 * Math.sin(a1 * 5 + cx * 0.01) + 0.05 * Math.cos(a1 * 9)

        const p00 = [cx + Math.cos(a0) * rad0 * ridge0, y0, cz + Math.sin(a0) * rad0 * ridge0]
        const p10 = [cx + Math.cos(a1) * rad0 * ridge1, y0, cz + Math.sin(a1) * rad0 * ridge1]
        const p01 = [cx + Math.cos(a0) * rad1 * ridge0, y1, cz + Math.sin(a0) * rad1 * ridge0]
        const p11 = [cx + Math.cos(a1) * rad1 * ridge1, y1, cz + Math.sin(a1) * rad1 * ridge1]

        const pickColor = (t, angle) => {
          if (snowCap && t > 0.68 + 0.06 * Math.sin(angle * 7)) return c.set('#f4f8ff')
          if (t > 0.42) return c.set(midCol)
          return c.set(baseCol)
        }
        const pushV = (p, t, a) => {
          pos.push(p[0], p[1], p[2])
          pickColor(t, a)
          col.push(c.r, c.g, c.b)
        }
        pushV(p00, t0, a0)
        pushV(p10, t0, a1)
        pushV(p01, t1, a0)

        pushV(p10, t0, a1)
        pushV(p11, t1, a1)
        pushV(p01, t1, a0)
      }
    }
  }

  // Hero majestic Mount Fuji / Gunung Semeru-Salak volcanic peak across the lake
  if (!tour) {
    addPeak(-420, -960, 410, 270, '#36566e', '#4c6d8c', true)
    addPeak(260, -1040, 340, 170, '#3a5c6d', '#547387', false)
    addPeak(840, -680, 320, 150, '#3c6168', '#56787f', false)
    addPeak(-960, -340, 340, 165, '#3b5c6e', '#527387', false)
    addPeak(-780, 740, 360, 155, '#3f6368', '#577a7d', false)
    addPeak(520, 920, 380, 165, '#3d5f6b', '#547682', false)
  } else {
    // Distant misty Javanese volcanic range behind the Jakarta skyline
    addPeak(-560, -1080, 430, 210, '#4f4a68', '#6e607c', true)
    addPeak(480, -1060, 370, 155, '#524b69', '#70607a', false)
    addPeak(980, 340, 350, 130, '#4d4a66', '#695f78', false)
    addPeak(-960, 420, 360, 135, '#4c4966', '#685e78', false)
  }

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
  })
  const mesh = new T.Mesh(geo, mat)
  group.add(mesh)
  scene.add(group)
  return { group, geo, mat }
}

export function createFujiEnv(scene, renderer, tour) {
  const defaultTheme = tour ? BAJAJ_DEFAULT_SORE : THEMES.melati
  const envRT = buildPmremEnv(renderer, tour)
  scene.environment = envRT.texture

  // 1. Atmospheric Sky Dome with Volumetric Clouds + Glowing Sun + Stars
  const skyUniforms = {
    uZenith: { value: new T.Color(defaultTheme.zenith) },
    uHorizon: { value: new T.Color(defaultTheme.horizon) },
    uGround: { value: new T.Color(defaultTheme.ground) },
    uSunColor: { value: new T.Color(defaultTheme.sunColor) },
    uSunGlow: { value: new T.Color(defaultTheme.sunGlow) },
    uCloudLit: { value: new T.Color(defaultTheme.cloudLit) },
    uCloudShadow: { value: new T.Color(defaultTheme.cloudShadow) },
    uSunDir: { value: new T.Vector3(...defaultTheme.sunDir).normalize() },
    uTime: { value: 0 },
    uNight: { value: defaultTheme.night },
  }
  const skyGeo = new T.SphereGeometry(1480, 32, 20)
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorldDir;
      uniform vec3 uZenith, uHorizon, uGround, uSunColor, uSunGlow, uCloudLit, uCloudShadow, uSunDir;
      uniform float uTime, uNight;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.52;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p = p * 2.06 + vec2(17.1, 31.7);
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float y = d.y;
        // Rayleigh sky gradient
        vec3 sky = y >= 0.0
          ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.52))
          : mix(uHorizon, uGround, pow(clamp(-y, 0.0, 1.0), 0.35));

        // Mie sun scattering & glowing sun disc
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        sky += uSunGlow * pow(sunDot, 5.0) * 0.42 * (1.0 - 0.55 * uNight);
        sky += uSunColor * pow(sunDot, 48.0) * 0.85;
        sky += uSunColor * smoothstep(0.9965, 0.9992, sunDot) * 2.2;

        // Soft volumetric cumulus clouds above horizon
        if (y > 0.02) {
          vec2 uv = d.xz / (y + 0.16) * 0.65;
          vec2 drift = vec2(uTime * 0.0085, uTime * 0.0035);
          float c1 = fbm(uv * 1.35 + drift);
          float c2 = fbm(uv * 2.6 - drift * 0.7 + vec2(4.2, 1.9));
          float density = smoothstep(0.47, 0.78, c1 * 0.75 + c2 * 0.25);
          float horizonFade = smoothstep(0.02, 0.22, y) * (1.0 - smoothstep(0.68, 0.95, y) * 0.35);
          density *= horizonFade;
          // Sunlit cloud rim & soft underside shading
          float lit = clamp(0.48 + 0.52 * pow(sunDot, 2.0) + (c2 - 0.45) * 0.55, 0.0, 1.0);
          vec3 cloudCol = mix(uCloudShadow, uCloudLit, lit);
          cloudCol += uSunGlow * pow(sunDot, 8.0) * 0.35 * (1.0 - uNight);
          sky = mix(sky, cloudCol, density * 0.86);
        }

        // Subtle starry night sky when in Malam atmosphere
        if (uNight > 0.15 && y > 0.08) {
          vec2 starUv = floor(d.xz / (y + 0.3) * 190.0);
          float s = hash(starUv);
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + s * 62.0);
          float star = step(0.994, s) * twinkle * smoothstep(0.08, 0.35, y) * uNight;
          sky += vec3(0.88, 0.93, 1.0) * star * 1.1;
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  })
  const skyDome = new T.Mesh(skyGeo, skyMat)
  skyDome.frustumCulled = false
  scene.add(skyDome)

  // 2. Shimmering Fuji-Drift Lake Surface (animated ripples + sun glint)
  const waterUniforms = {
    uDeep: { value: new T.Color(defaultTheme.waterDeep) },
    uShallow: { value: new T.Color(defaultTheme.waterShallow) },
    uSky: { value: new T.Color(defaultTheme.horizon) },
    uSunColor: { value: new T.Color(defaultTheme.sunColor) },
    uSunDir: { value: new T.Vector3(...defaultTheme.sunDir).normalize() },
    uFogColor: { value: new T.Color(defaultTheme.fog) },
    uFogDensity: { value: defaultTheme.fogDensity },
    uTime: { value: 0 },
  }
  const waterGeo = new T.CircleGeometry(1420, 48)
  waterGeo.rotateX(-Math.PI / 2)
  const waterMat = new T.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform vec3 uDeep, uShallow, uSky, uSunColor, uSunDir, uFogColor;
      uniform float uFogDensity, uTime;

      void main() {
        vec2 p = vWorldPos.xz * 0.032;
        float w1 = sin(p.x * 2.1 + uTime * 1.35 + cos(p.y * 1.7 - uTime * 0.8));
        float w2 = cos(p.y * 3.3 - uTime * 1.1 + sin(p.x * 2.5 + uTime * 0.9));
        vec3 n = normalize(vec3((w1 + w2) * 0.045, 1.0, (w1 - w2) * 0.045));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.2);
        vec3 water = mix(uDeep, uShallow, clamp(0.25 + 0.25 * (w1 * 0.5 + 0.5), 0.0, 1.0));
        water = mix(water, uSky, clamp(fresnel * 0.72 + 0.14, 0.0, 0.85));

        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(n, halfV), 0.0), 96.0);
        water += uSunColor * spec * 1.45;

        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        water = mix(water, uFogColor, clamp(fogFactor, 0.0, 1.0));
        gl_FragColor = vec4(water, 1.0);
      }
    `,
  })
  const lake = new T.Mesh(waterGeo, waterMat)
  lake.position.y = -18.2
  scene.add(lake)

  // 3. Distant Volcanic Mountains
  const mountains = buildMountainRange(scene, tour)

  // 4. Lighting Rig (Key Sun + Hemisphere Fill + Warm Rim)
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
  const rim = new T.DirectionalLight(defaultTheme.sunGlow, 0.55)
  rim.position.set(-defaultTheme.sunDir[0] * 90, 35, -defaultTheme.sunDir[2] * 90)
  scene.add(rim)

  let activeTheme = defaultTheme
  const sunPosWorld = new T.Vector3()
  const sunNdc = new T.Vector3()
  const camForward = new T.Vector3()

  function setTheme(map) {
    const id = map?.id || 'melati'
    const base = tour && id === 'melati' ? BAJAJ_DEFAULT_SORE : THEMES[id] || THEMES.melati
    activeTheme = base
    skyUniforms.uZenith.value.set(base.zenith)
    skyUniforms.uHorizon.value.set(base.horizon)
    skyUniforms.uGround.value.set(base.ground)
    skyUniforms.uSunColor.value.set(base.sunColor)
    skyUniforms.uSunGlow.value.set(base.sunGlow)
    skyUniforms.uCloudLit.value.set(base.cloudLit)
    skyUniforms.uCloudShadow.value.set(base.cloudShadow)
    skyUniforms.uSunDir.value.set(...base.sunDir).normalize()
    skyUniforms.uNight.value = base.night

    waterUniforms.uDeep.value.set(base.waterDeep)
    waterUniforms.uShallow.value.set(base.waterShallow)
    waterUniforms.uSky.value.set(base.horizon)
    waterUniforms.uSunColor.value.set(base.sunColor)
    waterUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value)
    waterUniforms.uFogColor.value.set(base.fog)
    waterUniforms.uFogDensity.value = base.fogDensity

    scene.background = new T.Color(base.horizon)
    scene.fog = new T.FogExp2(base.fog, base.fogDensity)
    hemi.color.set(base.hemiSky)
    hemi.groundColor.set(base.hemiGround)
    hemi.intensity = base.hemiIntensity
    sun.color.set(base.sunColor)
    sun.intensity = base.sunIntensity
    sun.position.copy(skyUniforms.uSunDir.value).multiplyScalar(140)
    rim.color.set(base.sunGlow)
    rim.intensity = base.night > 0.5 ? 0.35 : 0.65
  }

  setTheme({ id: 'melati' })

  return {
    setTheme,
    update(time, camera, focusPos) {
      skyUniforms.uTime.value = time
      waterUniforms.uTime.value = time
      skyDome.position.copy(camera.position)
      if (focusPos) {
        sun.target.position.copy(focusPos)
        sun.position.copy(focusPos).addScaledVector(skyUniforms.uSunDir.value, 65)
        sun.target.updateMatrixWorld()
      }
      // Project sun direction to screen UV for cinematic sunbeam / lens glare
      sunPosWorld.copy(camera.position).addScaledVector(skyUniforms.uSunDir.value, 900)
      sunNdc.copy(sunPosWorld).project(camera)
      camera.getWorldDirection(camForward)
      const facing = T.MathUtils.clamp(camForward.dot(skyUniforms.uSunDir.value), 0, 1)
      return {
        u: sunNdc.x * 0.5 + 0.5,
        v: sunNdc.y * 0.5 + 0.5,
        glare: Math.pow(facing, 3.0) * (1 - activeTheme.night * 0.72),
        warmth: activeTheme.warmth,
        night: activeTheme.night,
      }
    },
    dispose() {
      skyGeo.dispose()
      skyMat.dispose()
      waterGeo.dispose()
      waterMat.dispose()
      mountains.geo.dispose()
      mountains.mat.dispose()
      envRT.dispose()
      scene.environment = null
    },
  }
}
