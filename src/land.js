import {blade,veins,mapleEdge} from './maple.js'
import {layers} from './surfaces.js'
import {blossoms} from './blossoms.js'
import {beach,islandGLSL} from './island.js'
import * as T from 'three'
import {
  paint,
  tile,
  atlas,
  foliage,
  group,
  bake,
  bakeCells,
  batchScenery,
  ball,
  cyl,
  pole,
  box,
  shadow,
  pi,
  wood,
  dark,
  light,
  red,
  white,
  yellow,
  rnd,
  pick,
} from './art.js'

export const sightline={value:new T.Vector3()}
export const rotorWind={value:new T.Vector4()}
const windUniforms = {  uTime: { value: 0 }, uWind: { value: 1 } }
export function updateFoliage(t, low) {
  windUniforms.uTime.value = t
  windUniforms.uWind.value = low ? 0 : 1
}

function addWindSway(mat, amp = 0.09, freq = 1.35) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime
    shader.uniforms.uWind = windUniforms.uWind
    shader.uniforms.rotorWind=rotorWind
    shader.uniforms.sightline=sightline
    shader.vertexShader='varying vec3 leafView;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nleafView=mvPosition.xyz;')
    shader.fragmentShader='uniform vec3 sightline;varying vec3 leafView;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      // Open a sightline through foreground leaves as the camera orbits a tree.
      float cut=1.-smoothstep(1.42,2.92,-leafView.z);
      cut*=1.-smoothstep(.62,1.61,length(leafView.xy));
      if(sightline.z<-.08){
        float depth=leafView.z/sightline.z;
        float ray=length(leafView.xy-sightline.xy*depth);
        float opening=(1.-smoothstep(.93,1.57,ray))*(1.-smoothstep(.96,1.12,depth));
        cut=max(cut,opening);
      }
      float flying=smoothstep(3.9,6.1,cameraPosition.y);
      float aperture=(1.-smoothstep(.97,2.56,length(leafView.xy)))*(1.-smoothstep(2.35,4.93,-leafView.z));
      cut=max(cut,aperture*flying);
      float dith=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(cut>.001&&cut>mix(.46,.18+.72*dith,flying))discard;`)
    shader.vertexShader =
      'uniform vec4 rotorWind;uniform float uTime, uWind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        if(rotorWind.w>.01){
          vec4 p=vec4(transformed,1.);
          #ifdef USE_INSTANCING
           p=instanceMatrix*p;
          #endif
          vec3 wind=(modelMatrix*p).xyz-rotorWind.xyz;
          float w=rotorWind.w*(1.-smoothstep(.42,3.46,length(wind)));
          transformed.y+=w*(-.092+.052*sin(uTime*14.+wind.z));
          transformed.x+=w*.088*sin(uTime*8.+wind.x+wind.z);
        }
        if (uWind > 0.01) {
          #ifdef USE_INSTANCING
            float phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.53;
          #else
            float phase = position.x * 0.41 + position.z * 0.49;
          #endif
          float h = clamp(position.y * 0.35 + 0.35, 0.0, 1.2);
          float sway = sin(uTime * ${freq.toFixed(2)} + phase) * ${amp.toFixed(3)} * h * uWind;
          transformed.x += sway;
          transformed.z += cos(uTime * ${(freq * 0.78).toFixed(2)} + phase * 1.3) * ${(amp * 0.55).toFixed(3)} * h * uWind;
        }`,
      )
  }
}

export function terrain(scene,contact) {
  const tex = paint(2048, 2048, (c, W) => {
    c.scale(W / 96, W / 96)
    c.translate(42, 35)
    c.fillStyle = '#53733a'
    c.fillRect(-42, -35, 96, 96)
    const dot = (x, z, r, h, color) => {
      c.beginPath()
      c.ellipse(x, z, r, h, 0, 0, pi * 2)
      c.fillStyle = color
      c.fill()
    }
    for (let i = 0; i < 4200; i++)
      dot(
        rnd() * 88 - 34,
        rnd() * 62 - 18,
        0.28 + rnd() * 2.1,
        0.24 + rnd() * 1.2,
        pick(['#35592738', '#799c422c', '#2a4a2430', '#a9bf5222', '#476e3336']),
      )
    function road(x, z, w, h) {
      for (let n = 4; n >= 0; n--) {
        c.beginPath()
        c.roundRect(x - 0.15 * n, z - 0.15 * n, w + 0.3 * n, h + 0.3 * n, 1.0)
        c.fillStyle = ['#b89f82', '#a48d6f', '#867a54', '#637641', '#4d6c37'][n]
        c.fill()
      }
      for (let i = 0; i < 65 * (w + h); i++) {
        const a = rnd(),
          b = rnd(),
          s = rnd() < 0.5
        dot(
          x + (s ? a : Math.round(a)) * w,
          z + (s ? Math.round(b) : b) * h,
          0.12 + rnd() * 0.42,
          0.08 + rnd() * 0.32,
          pick(['#bfa688aa', '#8b775680', '#4f703688', '#68854266']),
        )
      }
    }
    for (const z of [0, 13, 26]) for (const x of [-14, 0, 14]) road(x - 4.68, z - 2.55, 9.36, 7.6)
    road(-5.8, 8.9, 11.5, 8.35)
    for (const x of [-7, 7]) road(x - 1.42, -7, 2.84, 45)
    for (const z of [4.75, 17.75, 30.75]) road(-28, z - 1.47, 68, 2.94)
    road(21, -2, 17, 7)
    road(24, 6, 2, 20)
    road(20, 16, 17, 3)
    road(34, 6, 2, 13)
    road(19, 7, 2, 12)
    for (const z of [4.75, 17.75, 30.75]) {
      c.fillStyle = z > 28 ? '#826959' : z < 8 ? '#c5a177' : '#887f74'
      c.fillRect(-22, z - 1.24, 60, 2.48)
      for (let j = 0; j < 240; j++)
        dot(
          rnd() * 58 - 22,
          z + (rnd() - 0.5) * 2.5,
          rnd() * 0.72,
          0.03 + rnd() * 0.16,
          pick(['#76645527', '#e9c28d39', '#6c604920']),
        )
    }
    for (const z of [0, 13, 26])
      for (const x of [-14, 0, 14, 24, 34]) {
        if ((z === 13 && x === 0) || (x > 20 && z > 0)) continue
        for (let i = 0; i < 12; i++) {
          c.fillStyle = '#3827130e'
          c.fillRect(x - 4.8 + i * 0.05, z - 5.8, 9.6 - i * 0.1, 6.65 - i * 0.14)
        }
      }
    for (let i = 0; i < 22000; i++)
      dot(
        rnd() * 54 - 27,
        rnd() * 49 - 11,
        rnd() ** 3 * 0.67 + 0.028,
        rnd() ** 4 * 0.29 + 0.024,
        pick(['#ffefb02a', '#ffed9b21', '#99312513', '#87381c0d']),
      )
    for (let i = 0; i < 14000; i++)
      dot(rnd() * 50 - 25, rnd() * 43 - 8, rnd() * 0.077 + 0.02, 0.036, pick(['#fff3aa66', '#763b2133']))
  })
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 8
  const material = new T.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grit = { value: atlas }
    for(const [name,value] of Object.entries({contact,earth:layers.earth,relief:layers.relief,soil:layers.soil}))shader.uniforms[name]={value}
    shader.vertexShader='varying vec2 shoreXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshoreXZ=(modelMatrix*vec4(position,1.)).xz;')
    shader.fragmentShader=islandGLSL+'varying vec2 shoreXZ;\n'+shader.fragmentShader
    shader.fragmentShader =
      'uniform sampler2D grit,earth,relief,soil,contact;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 uv=vMapUv*27.;
      vec3 fine=textureGrad(grit,vec2(.006,.506)+fract(uv)*.488,dFdx(uv)*.488,dFdy(uv)*.488).rgb;
      vec3 patches=texture2D(grit,vec2(.006,.506)+abs(fract(uv*.19)-.5)*.966).rgb;
      diffuseColor.rgb *= (.62 + fine*0.85)*(.82+patches.rrr*0.36);
      vec2 shore=shoreXZ;
      vec2 dirtUv=vec2(shore.x,-shore.y)*.438+patches.xy*.049;
      vec3 dirtSample=texture2D(earth,dirtUv).rgb;
      vec2 dirtArm=texture2D(soil,dirtUv).rg;
      float pathMask=1.-smoothstep(1.03,1.49,min(abs(abs(shore.x)-7.),abs(mod(shore.y+1.75,13.)-6.5))+.15*(fine.r-.5));
      float landFade=smoothstep(-.6,1.5,beach(shore));
      float earthy=mix(.24,.76,pathMask)*landFade;
      diffuseColor.rgb*=mix(vec3(1.),clamp(.46+vec3(2.65,3.78,4.18)*dirtSample,.59,1.54),earthy);
      if(shore.x>-19.4&&shore.x<39.8&&shore.y>24.2&&shore.y<32.55){
        vec2 b=(shore-vec2(-19.9,24.2))/vec2(.482,.239);
        b.x+=.5*mod(floor(b.y),2.);
        vec2 f=fract(b),uvEdge=min(f,1.-f);
        float edge=min(uvEdge.x*2.,uvEdge.y),aa=min(.056,.47*length(fwidth(b)));
        float r=fract(sin(dot(floor(b),vec2(23.19,91.7)))*7654.26);
        vec3 fired=mix(vec3(.249,.105,.052),vec3(.535,.264,.144),r);
        float bevel=(1.-smoothstep(.041,.107,edge))*(.56-f.y);
        vec3 brick=fired*(.7+.51*fine.g+.34*patches.r+bevel*.53);
        float apron=min(min(shore.x+19.4,39.8-shore.x),min(shore.y-24.2,32.55-shore.y));
        float bond=smoothstep(.035,1.14,apron+.44*(fine.g-.5)+.28*sin(shore.x*2.13+shore.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.121,.068,.041),brick,smoothstep(.039-aa,.057+aa,edge)),bond);
      }
      float bay=beach(shore);
      float sand=1.-smoothstep(3.1,6.52,bay+.37*sin(shore.y*.9)+.48*(fine.r-.42));
      float grain=fract(52.982*fract(dot(shore*86.,vec2(.067,.006))));
      vec3 dunes=mix(vec3(.58,.338,.167),vec3(.94,.703,.386),smoothstep(.31,1.27,bay+.06*grain));
      diffuseColor.rgb=mix(diffuseColor.rgb,dunes*(.83+.18*patches.g+.093*fine.r+.055*grain),sand);
    `,
      )
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.22+.69*dirtArm.g,earthy);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 slope=texture2D(relief,dirtUv).xy*2.-1.;
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,-slope.y)*(.15+earthy*.55));`)
      .replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        float aoMask=texture2D(contact,vec2(shore.x+42.,61.-shore.y)/96.).r;
        reflectedLight.indirectDiffuse*=aoMask*mix(1.,dirtArm.r,earthy);
        reflectedLight.directDiffuse*=mix(.68,1.,aoMask);`)
  }
  const ground=new T.PlaneGeometry(84,96,156,160)
  const v=ground.attributes.position
  for(let i=0;i<v.count;i++){
    const x=v.getX(i)+12,z=13-v.getY(i)
    const q=beach(x,z)
    v.setZ(i,-.232*(1-T.MathUtils.smoothstep(q,-.92,1.03))-.61*(1-T.MathUtils.smoothstep(q,-2.81,-.26)))
  }
  ground.computeVertexNormals()
  const m = new T.Mesh(ground, material)
  m.rotation.x = -pi / 2
  m.position.set(12,0,13)
  tex.repeat.x=84/96;tex.offset.x=12/96
  scene.add(m)
  m.name="VillageGround"
  m.userData.snow = 1
  m.receiveShadow = true
}
export function plant(p, x, z, pot = false, y = 0) {
  if (pot) {
    cyl(p, 0xbd5735, x, y + 0.21, z, 0.34, 0.42, 1.42)
    cyl(p, 0xea8350, x, y + 0.39, z, 0.53, 0.102)
    y += 0.4
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = 0.13 + rnd() * 0.21
    const l = ball(
      p,
      pick([0x386336, 0x7b9936, 0x9aa63d, 0x457337]),
      x + Math.sin(a) * r * 0.59,
      y + r * 0.51,
      z + Math.cos(a) * r * 0.59,
      0.115,
      r * 1.9,
      0.029,
      4,
    )
    l.rotation.set(i * 0.17, a, 0, 'YXZ')
  }
  if (rnd() > 0.15)
    for (let i = 0; i < 3; i++) {
      const a = x + rnd() * 0.34 - 0.17,
        b = z + rnd() * 0.31 - 0.155
      const color=pick([0xfff9dc,0xe33037,0xffae1c,0xf64e9c,0xa867f3,0xff592c])
      const h=y+.36+.08*rnd()
      pole(p,0x488633,[x,y,z],[a,h,b],.014)
      for(let j=0;j<13;j++){
        const angle=j*2.39996,r=j<8?.065:.034
        const petal=ball(p,color,a+r*Math.sin(angle),h+(j<8?0:.023),b+r*Math.cos(angle),.076,.032,.103,7)
        petal.rotation.set(j<8?-.29:-.68,angle,0,'YXZ')
      }
      ball(p,0xffbd39,a,h+.035,b,.066,.053,.066,8)
    }
}

let sakuraFoliageTex = null
function getSakuraFoliage() {
  if (sakuraFoliageTex) return sakuraFoliageTex
  sakuraFoliageTex = paint(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W)
    // Lush pastel-pink cherry blossom clusters (bright white-pink base so instanced colors stay vibrant pink!)
    const shades = ['#ffd6e6', '#ffecf4', '#ffb8d4', '#fff5f9', '#ffa3c7', '#ffc6dd']
    for (let i = 0; i < 64; i++) {
      const a = (i * 2.39996) % (pi * 2)
      const rad = Math.sqrt((i + 0.5) / 64) * (W * 0.37)
      const cx = W * 0.5 + Math.cos(a) * rad + (rnd() - 0.5) * 18
      const cy = W * 0.5 + Math.sin(a) * rad + (rnd() - 0.5) * 18
      const pr = 11 + rnd() * 14
      const col = shades[i % shades.length]
      // 5-petal sakura flower cluster
      c.fillStyle = col
      for (let k = 0; k < 5; k++) {
        const pa = a + k * (pi * 2 / 5)
        c.beginPath()
        c.ellipse(cx + Math.cos(pa) * pr * 0.52, cy + Math.sin(pa) * pr * 0.52, pr * 0.54, pr * 0.38, pa, 0, pi * 2)
        c.fill()
      }
      // Soft warm pink-gold blossom center
      c.fillStyle = i % 3 === 0 ? '#ffe599' : '#ff85b3'
      c.beginPath()
      c.arc(cx, cy, pr * 0.18, 0, pi * 2)
      c.fill()
    }
  })
  return sakuraFoliageTex
}

let mapleFoliageTex = null
function getMapleFoliage() {
  if (mapleFoliageTex) return mapleFoliageTex
  mapleFoliageTex = paint(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W)
    // Lush Canadian Red Maple leaf clusters (vibrant scarlet, crimson, vermilion & deep maple red)
    const shades = ['#fffdf7','#ead7c3','#ecded5','#fff3ed','#ffefcf','#fffefa','#d3b8a7']
    for (let i = 0; i < 66; i++) {
      const a = (i * 2.39996) % (pi * 2)
      const rad = Math.sqrt((i + 0.5) / 66) * (W * 0.37)
      const cx = W * 0.5 + Math.cos(a) * rad + (rnd() - 0.5) * 16
      const cy = W * 0.5 + Math.sin(a) * rad + (rnd() - 0.5) * 16
      const sz = 14 + rnd() * 14
      const rot = rnd() * pi * 2
      c.save()
      c.translate(cx, cy)
      c.rotate(rot)
      c.fillStyle = shades[i % shades.length]
      // Iconic 5-lobed Canadian maple leaf silhouette
      c.beginPath()
      blade(c,0,0,sz)
      c.closePath()
      c.fill()
      // Subtle dark crimson mid-vein accent
      c.strokeStyle = 'rgba(110, 12, 16, 0.35)'
      c.lineWidth = 1.2
      c.beginPath()
      c.moveTo(0, sz * 0.55)
      c.lineTo(0, -sz * 0.86)
      veins(c,sz)
      c.stroke()
      c.restore()
    }
  })
  return mapleFoliageTex
}

let summerFoliageTex = null
function getSummerFoliage() {
  if (summerFoliageTex) return summerFoliageTex
  summerFoliageTex = paint(256, 256, (c, W) => {
    c.clearRect(0, 0, W, W)
    // Lush sunlit tropical emerald-green leaf clusters
    const shades = ['#9cc16c', '#b1cd68', '#75a353', '#acce76', '#79bc61', '#c5da74']
    for (let i = 0; i < 107; i++) {
      const a = (i * 2.39996) % (pi * 2)
      const rad = Math.sqrt((i + 0.5) / 107) * (W * 0.37)
      const cx = W * 0.5 + Math.cos(a) * rad + (rnd() - 0.5) * 16
      const cy = W * 0.5 + Math.sin(a) * rad + (rnd() - 0.5) * 16
      const rx = 10 + rnd() * 12
      const ry = rx * 0.56
      const rot = rnd() * pi * 2
      c.save()
      c.translate(cx, cy)
      c.rotate(rot)
      c.fillStyle = shades[i % shades.length]
      c.beginPath()
      c.ellipse(0, 0, rx, ry, 0, 0, pi * 2)
      c.fill()
      c.strokeStyle = 'rgba(26, 72, 22, 0.32)'
      c.lineWidth = 1.2
      c.beginPath()
      c.moveTo(-rx * 0.72, 0)
      c.lineTo(rx * 0.72, 0)
      c.stroke()
      c.restore()
    }
  })
  return summerFoliageTex
}

let treeSeason='spring'
const seasonal=new Set()
export function canopy(scene, dynamic = false) {
  const cards = []
  const mat = new T.MeshLambertMaterial({
    map: dynamic ? getSakuraFoliage() : foliage,
    side: T.DoubleSide,
    alphaTest: 0.35,
    emissive: dynamic ? new T.Color(0xff9ec6) : new T.Color(0x000000),
    emissiveIntensity: dynamic ? 0.34 : 0,
  })
  addWindSway(mat, dynamic ? 0.066 : 0.052, dynamic ? 1.35 : 1.2)
  const palettes = {
    spring: [0xffcfe2, 0xffe6f0, 0xffb5d3, 0xfff4f8, 0xffa0c7],
    summer: [0xc3ef9d,0xe1ff87,0x67c9a3,0xa3ec8b,0x46b285],
    winter: [0xcce3e8, 0x90b2aa, 0xf1fcff, 0x8bacb0, 0x9ac0c5],
    fall: [0xed3321,0xffb621,0xff7024,0xae441f,0xd01928,0xffcc50,0xe6821c,0xad3921],
  }
  let meshRef = null
  let curSeason = null
  const seeds = [],origins=[]
  function applySeason(season = 'spring') {
    const mode = palettes[season] ? season : 'spring'
    if (curSeason === mode || !meshRef) return
    curSeason = mode
    mat.map = mode === 'spring' ? getSakuraFoliage() : mode === 'fall' ? getMapleFoliage() : getSummerFoliage()
    mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping
    if (mode === 'spring') {
      mat.emissive.setHex(0xff9ec6)
      mat.emissiveIntensity = 0.09
    } else if (mode === 'fall') {
      mat.emissive.setHex(0xa81c16)
      mat.emissiveIntensity = 0.07
    } else {
      mat.emissive.setHex(0x28541e)
      mat.emissiveIntensity = 0.14
    }
    mat.needsUpdate = true
    const pal = palettes[mode]
    const multBase = mode === 'spring' ? 0.93 : mode === 'fall' ? 0.88 : 0.86
    const multSpan = mode === 'spring' ? 0.15 : mode === 'fall' ? 0.22 : 0.24
    const col = new T.Color()
    for (let i = 0; i < cards.length; i++) {
      const sd = seeds[i]
      const tier=T.MathUtils.clamp((cards[i].elements[13]-2.15)/2.8,0,1)
      const index=mode==='fall'?((Math.floor(i/37)*5+Math.floor((i%37)/12))%pal.length):sd.pi%pal.length
      col.setHex(pal[index]).multiplyScalar((multBase+sd.r*multSpan)*(dynamic?.90+.32*tier:1.03))
      if(mode==='spring')col.lerp(new T.Color(0xf461a6),(1-tier)*.35)
      meshRef.setColorAt(i, col)
    }
    if (meshRef.instanceColor) meshRef.instanceColor.needsUpdate = true
  }
  return {
    add(x, y, z, w, h, angle, tilt,tx=x,tz=z) {
      if(dynamic)origins.push(tx,tz)
      const obj = new T.Object3D()
      obj.position.set(x, y, z)
      obj.rotation.set(tilt, angle, rnd() * 0.6 - 0.3, 'YXZ')
      obj.scale.set(w, h*.88, w*.79)
      obj.updateMatrix()
      cards.push(obj.matrix)
      seeds.push({ pi: Math.floor(rnd() * 100), r: rnd() })
    },
    finish() {
      if (!cards.length) return
      // Broad, bowed leaf sprays around an open centre. All sprays
      // in a grove share one instanced geometry and one wind uniform.
      const pos=[],uvs=[],idx=[],crown=new T.BufferGeometry()
      for(let j=0;j<10;j++){
       const a=j*2.39996,r=j<7?.26:.10,l=j<7?.39:.47
       const ca=Math.cos(a),sa=Math.sin(a),offset=pos.length/3
       for(let y=0;y<3;y++)for(let x=0;x<3;x++){
        const u=x-1,v=y-1
        const out=r-.19*v+.083*(1-u*u)*(1-v*v)
        pos.push(ca*out-sa*u*l,(j%3-1)*.128+v*.35-.07*u*u,sa*out+ca*u*l)
        uvs.push(x*.5,y*.5)
        if(x<2&&y<2){const n=offset+y*3+x;idx.push(n,n+3,n+1,n+3,n+4,n+1)}
       }
      }
      crown.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      crown.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
      crown.setIndex(idx)
      crown.computeVertexNormals()
      mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping
      if(dynamic){
        mat.defines={...mat.defines,TREE_ANCHOR:1}
        crown.setAttribute('iceRoot',new T.InstancedBufferAttribute(new Float32Array(origins),2))
      }
      meshRef = new T.InstancedMesh(crown, mat, cards.length)
      cards.forEach((m, i) => {
        meshRef.setMatrixAt(i, m)
        if (!dynamic) {
          meshRef.setColorAt(i, new T.Color(pick(palettes.summer)).multiplyScalar(0.82 + rnd() * 0.36))
        }
      })
      meshRef.userData.snow=5
      meshRef.castShadow = meshRef.receiveShadow = true
      scene.add(meshRef)
      seasonal.add(applySeason)
      applySeason(treeSeason)
    },
    setSeason: applySeason,
  }
}
// Curved coconut fronds, with separate tapered leaflets and drooping tips.
export function palm(scene, x, z, s) {
  const g = group(scene, x, 0, z)
  g.scale.setScalar(s)
  const a = rnd() * 6.28
  g.rotation.y = a
  const lean=.59+.56*Math.sin(89*x+z),curl=.38*Math.sin(x*17-z)
  const point=t=>[lean*t*(2-t)+curl*Math.sin(6.28*t),5.65*t,.32*Math.sin(t*3.14)*Math.cos(x)]
  const crown=point(1),ribs=group(g)
  for (let i = 0; i < 14; i++) {
    pole(g, i % 2 ? 0x795942 : 0x87694e, point(i / 14), point((i + 1) / 14), 0.29 - i * 0.008, 0.94, 8)
    pole(g,0x604730,point(i/14),point((i+.092)/14),.302-i*.008,1,8)
  }
  const verts = [],
    colors = []
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.4,
      slope = (i % 5) * 0.55 - 0.76,
      len = 2.4 + rnd() * 0.74
    const tip = (u, w = 0, drop = 0) => [
      crown[0] + Math.cos(angle) * u * len - Math.sin(angle) * w,
      5.65 + u * slope + Math.sin(u*pi*.93)*.96 - .44*u*u*u - drop,
      Math.sin(angle) * u * len + Math.cos(angle) * w,
    ]
    for (let k = 0; k < 5; k++) pole(ribs, 0x80532d, tip(k / 5), tip((k + 1) / 5), 0.053 - 0.009 * k, 0.7, 4)
    for (let j = 0; j < 24; j++) {
      const t = j / 24
      const w = 0.13 + 0.43 * Math.sin(t * pi) ** 0.66
      for (const side of [-1, 1]) {
        const color = new T.Color(pick([0x485e27, 0x658233, 0x789236, 0x355925, 0x547936])).multiplyScalar(
          0.78 + 0.15 * (i % 5),
        )
        const drop=w*(.45+rnd()*.68),mid=tip(t+.063,side*w*.57,drop*.23)
        verts.push(...tip(t), ...tip(t+.055), ...mid, ...tip(t+.055),...tip(t+.09,side*w,drop),...mid)
        for(let k=0;k<6;k++)colors.push(...color.toArray())
      }
    }
    if (i < 7)
      ball(
        ribs,
        0x83742d,
        crown[0] + Math.sin(i) * 0.21,
        5.39 + rnd() * 0.22,
        Math.cos(i) * 0.2,
        0.22,
        0.33,
        0.22,
        7,
      )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, leafMat)
  mesh.castShadow = true
  mesh.userData.snow=5
  g.add(mesh)
  const veins=bake(ribs)
  veins.material=leafMat
  tagTree(mesh,x,z);tagTree(veins,x,z);tagTree(bake(g),x,z)
}
const leafMat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
addWindSway(leafMat, 0.075, 1.1)
function mango(scene, leaves, x, z, s) {
  const g = group(scene, x, 0, z)
  g.scale.setScalar(s)
  shadow(g, 0, 0, 4.6, 3.6)
  pole(g, dark, [0, 0, 0], [0.14, 2.58, 0], 0.5, 0.49, 10)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a),
      h = 3.2 + rnd() * 1.64
    const branch = [dx * 1.27, h - 0.68, dz * 1.27]
    pole(g, wood, [0.11, 1.44 + rnd() * 0.85, 0], branch, 0.168, 0.48)
    pole(g, dark, [0.02, 0.47, 0], [dx * 0.53, 0.02, dz * 0.53], 0.18, 0.31)
    for (let j = -1; j <= 1; j++) {
      const b = a + j * 0.32
      pole(g, dark, branch, [1.91 * Math.cos(b), h, 1.91 * Math.sin(b)], 0.062, 0.27, 5)
      const r = j === 0 ? 1 : 1.97
      leaves.add(
        x + Math.cos(b) * s * r,
        (h + 0.44 + (j === 0 ? 0.66 : 0)) * s,
        z + Math.sin(b) * s * r,
        2.44 * s,
        2.36 * s,
        -b + j * 0.81,
        0.45 + rnd() * 0.82,x,z,
      )
    }
  }
  // Lower overlapping sprays close the gap seen from under the canopy.
  for(let i=0;i<10;i++){
    const a=i*2.39996,r=(i<7?1.218:.51)*s
    leaves.add(x+Math.cos(a)*r,(3.48+.29*Math.sin(a*3))*s,z+Math.sin(a)*r,1.84*s,1.45*s,-a,1.23,x,z)
  }
  tagTree(bake(g),x,z)
}
const rooted=new WeakMap()
function tagTree(o,x,z){
 const m=o.material
 if(!rooted.has(m)){
  const clone=m.clone()
  clone.defines={...m.defines,TREE_ANCHOR:1}
  clone.onBeforeCompile=m.onBeforeCompile;clone.customProgramCacheKey=m.customProgramCacheKey
  rooted.set(m,clone)
 }
 o.material=rooted.get(m)
 const roots=new Float32Array(o.geometry.attributes.position.count*2)
 for(let i=0;i<roots.length;i+=2){roots[i]=x;roots[i+1]=z}
 o.geometry.setAttribute('iceRoot',new T.BufferAttribute(roots,2))
}
export function garden(scene, block, hide, detail) {
  const leaves = canopy(scene, false)
  const seasonalTrees = canopy(scene, true)
  const trees = [
    [-19.8,-2,.9],[-9.3,-2,.86],[-20.2,12.62,.73],
    [-19.6,21.85,1.1],[8.69,21,.76],[19.4,21.52,.72],
    [22.82,28.91,.91],[24.2,32,1.15],[5.72,-1.15,.75],[18.78,1.34,.71],
    [29.13,1.3,.75],[24.93,.17,.69],
    [-6.02,-1.77,.76],[2.5,21.5,.96],[-4.55,20.04,.84],
  ]
  const trunks = group(scene)
  for (const [x, z, s] of trees) {
    mango(trunks, seasonalTrees, x, z, s)
    block(x, z, 0.48 * s, 0.48 * s,'pohon',4.55*s)
    hide({ position: { x, z } }, .51*s, 3.1*s)
    hide({ position: { x, z } }, 2.3*s, 6.9*s, 2.3*s)
  }
  // Evergreen coconut palms (framing Lapangan & outer Sawah/Pasar Malam, zero roof clipping)
  const palmsGroup = group(scene)
  for (const [x, z, s] of [
    [-5.4, 9.2, 1.14],
    [5.4, 9.2, 1.12],
    [-5.2, 15.3, 1.18],
    [5.65, 15.3, 1.06],
  ]) {
    palm(palmsGroup, x, z, s)
    block(x, z, 0.38, 0.38,'pohon',4.25)
    hide({ position: { x, z } }, 0.23, 5)
  }
  for(const [x,z,s] of [[-18,34.4,.94],[-15.56,36.2,.845],[-5.86,36.1,.87],[-2,34.9,.973],[3.05,35.5,1.01],[5.24,33.9,.986],[18.7,34,1.09],[21.83,33.09,1.15],[25.8,36.2,.82],[37.46,36.32,.865],[39.5,32.85,.96]] ){
    palm(palmsGroup,x,z,s)
    block(x,z,.48,.48,'pohon',5.65*s)
    hide({position:{x,z}},.28,5.66*s)
  }
  batchScenery(trunks)
  batchScenery(palmsGroup)
  palmsGroup.traverse(o=>{if(o.material?.defines?.TREE_ANCHOR)o.userData.snow=5})
  const g = group(scene)
  for (const z of [0, 13, 26]) {
    for (const x of [-14, 0, 14]) {
      if (z === 26 || (z === 13 && x === 0)) continue
      for (const side of [-1, 1]) {
        const X = x + side * 3.97
        for (const h of [0.33, 0.65]) pole(g, wood, [X - 1.18, h, z + 2.56], [X + 1.18, h, z + 2.56], 0.064)
        for (let i = -4; i <= 4; i++) {
          const a = X + i * 0.27
          cyl(
            g,
            pick([0xa5804a, 0xc1995f, 0x88613c]),
            a,
            0.435,
            z + 2.57,
            0.087,
            0.83 + rnd() * 0.16,
            1,
            6,
          ).rotation.z = rnd() * 0.1 - 0.05
          cyl(g, dark, a, 0.655, z + 2.57, 0.097, 0.034)
          if(i%2===0)leaves.add(a,.184,z+1.962,.51,.335,rnd()*3,.17)
          if (i % 3 === 0){
            const bed=scene.userData.hibiscus??=[]
            bed.push([a,-.046,z+2.86,.816+.093*Math.cos(a*1.19),Math.sin(a*9+z)*1.146,
              [0xffe491,0xffdaf7,0xf2fffd][1+i/3],x+':'+z])
          }
        }
        block(X, z + 2.56, 2.33, 0.11,'pagar',.8)
      }
    }
    for (const x of [-19.6,-5.6,8.4,22.4,36.4]) {
      const poleZ=x=>z===26?32.15:z===13?(x>21?16.24:x< -19?16.9:15.12):x< -19?-3.51:2.12
      if(z===26&&x>36)continue
      const b=poleZ(x)
      cyl(g, 0x544b43, x, 3, b, 0.147, 6, 0.76)
      box(g, dark, x, 5.64, b, 0.093, 0.097, 1.22)
      block(x, b, 0.17, 0.17)
      for (const d of [-0.47, 0.02, 0.47]) {
        cyl(g, inkColor, x, 5.8, b + d, 0.089, 0.23)
        if(x>36||z===26&&x>=22)continue
        const nextZ=poleZ(x+14)
        const pt = (u) => [x + 14 * u, 5.9 - Math.sin(u * pi) * (0.8 + 0.39 * d), b + d+(nextZ-b)*u]
        for (let j = 0; j < 10; j++) pole(g, inkColor, pt(j / 10), pt((j + 1) / 10), 0.017, 1, 4)
      }
    }
  }
  bakeCells(g)
  // Keep yards and walkways tidy without random ground leaf clutter
  leaves.finish()
  seasonalTrees.finish()
  lushUndergrowth(scene)
  const scatter=seasonFloor(scene,trees)
  let activeSeason = null
  return {
    setSeason(season = 'spring') {
      const next = ['spring', 'summer', 'fall', 'winter'].includes(season) ? season : 'spring'
      if (activeSeason === next) return
      activeSeason = treeSeason = next
      for(const set of seasonal)set(next)
      // Evergreen palms receive snow through their surface normals only.
      scatter(next)
      palmsGroup.visible = true
    },
  }
}

// Critterz-inspired lush ferns, swaying wildflowers/daisies & mossy woodland stones along paths
function lushUndergrowth(scene) {
  // 1. Arching emerald woodland fern fronds (instanced + wind-swaying)
  const fVerts = [], fCols = []
  for (let frond = 0; frond < 7; frond++) {
    const a = frond * (pi * 2 / 7) + (frond % 2) * 0.25
    const dx = Math.cos(a), dz = Math.sin(a)
    const sx = -dz, sz = dx
    const len = 0.44 + (frond % 3) * 0.12
    const arch = 0.24 + (frond % 2) * 0.1
    const baseC = new T.Color(0x285426)
    const tipC = new T.Color(frond % 2 ? 0x6ea83e : 0x569438)
    for (let k = 0; k < 4; k++) {
      const u0 = k / 4, u1 = (k + 1) / 4
      const w0 = (1 - u0 * 0.65) * 0.11
      const y0 = Math.sin(u0 * pi * 0.72) * arch
      const y1 = Math.sin(u1 * pi * 0.72) * arch
      const p0x = dx * len * u0, p0z = dz * len * u0
      const p1x = dx * len * u1, p1z = dz * len * u1
      fVerts.push(
        p0x - sx * w0, y0, p0z - sz * w0,
        p0x + sx * w0, y0, p0z + sz * w0,
        p1x, y1, p1z,
      )
      const c0 = baseC.clone().lerp(tipC, u0)
      const c1 = baseC.clone().lerp(tipC, u1)
      fCols.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b, c1.r, c1.g, c1.b)
    }
  }
  const fGeo = new T.BufferGeometry()
  fGeo.setAttribute('position', new T.Float32BufferAttribute(fVerts, 3))
  fGeo.setAttribute('color', new T.Float32BufferAttribute(fCols, 3))
  fGeo.computeVertexNormals()
  const fMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.78 })
  addWindSway(fMat, 0.05, 1.55)

  const inRiver = (x, z) => x > 18.8 && z > 6.18 && z < 8.32
  const onCrossRoad = (x, z) =>
    (z > 24.15 && z < 31.85 && Math.abs(x) < 19) ||
    Math.abs(Math.abs(x) - 7) < 1.55 ||
    (z > 5.8 && z < 26.5 && (Math.abs(x - 24.5) < 1.35 || Math.abs(x - 34.5) < 1.35)) ||
    (z > 5.5 && z < 8.9 && [25, 35].some((bx) => Math.abs(x - bx) < 1.55))

  const fernSpots = []
  // Tidy emerald ferns lining horizontal & vertical road curbs only
  for (const laneZ of [4.75, 17.75, 30.75]) {
    for (let x = -20.5; x < 36.5; x += 2.35) {
      for (const side of [-1, 1]) {
        const fx = x + rnd() * 0.7
        const fz = laneZ + side * (1.50 + rnd() * 0.14)
        if (inRiver(fx, fz) || onCrossRoad(fx, fz)) continue
        if (laneZ === 4.75 && side === 1 && fx > 8.4) continue // north bank has its own neat border
        fernSpots.push([fx, fz, 0.56 + rnd() * 0.34, rnd() * 6.28])
      }
    }
  }
  for (const laneX of [-7, 7]) {
    for (let z = -5.5; z < 32.5; z += 2.5) {
      if ([4.75, 17.75, 30.75].some((lz) => Math.abs(z - lz) < 1.85)) continue
      for (const side of [-1, 1]) {
        const fx = laneX + side * (1.48 + rnd() * 0.14)
        const fz = z + rnd() * 0.6
        if (inRiver(fx, fz)) continue
        fernSpots.push([fx, fz, 0.54 + rnd() * 0.32, rnd() * 6.28])
      }
    }
  }
  // Neat ferns along dry south riverbank (strictly outside water & bridges)
  for (let x = 19.6; x < 37.5; x += 1.65) {
    if ([25, 35].some((bx) => Math.abs(x - bx) < 1.65)) continue
    fernSpots.push([x + rnd() * 0.35, 8.38 + rnd() * 0.18, 0.68 + rnd() * 0.34, rnd() * 6.28])
  }
  const paved=(x,z)=>x>=-19.8&&x<20.25&&z>23.8&&z<32.35
  const outside=list=>{for(let i=list.length-1;i>=0;i--)if(paved(...list[i])||list[i][0]<-20.12||list[i][0]>25&&list[i][1]>28.3)list.splice(i,1)}
  outside(fernSpots)
  const ferns = new T.InstancedMesh(fGeo, fMat, fernSpots.length)
  const o = new T.Object3D()
  fernSpots.forEach(([x, z, sc, ry], i) => {
    o.position.set(x, 0.01, z)
    o.rotation.set(0, ry, 0)
    o.scale.set(sc, sc * (0.85 + rnd() * 0.35), sc)
    o.updateMatrix()
    ferns.setMatrixAt(i, o.matrix)
    ferns.setColorAt(i, new T.Color().setScalar(0.82 + rnd() * 0.34))
  })
  ferns.receiveShadow = true
  ferns.userData.snow = 4
  scene.add(ferns)

  const dSpots = []
  // Crisp, manicured wildflower borders strictly hugging road curbs (never in river or yards!)
  for (const laneZ of [4.75, 17.75, 30.75]) {
    for (let x = -20.5; x < 36.8; x += 1.05) {
      for (const side of [-1, 1]) {
        const dx = x + rnd() * 0.55
        const dz = laneZ + side * (1.42 + rnd() * 0.18)
        if (inRiver(dx, dz) || onCrossRoad(dx, dz)) continue
        if (laneZ === 4.75 && side === 1 && dx > 8.4) continue
        if (rnd() < 0.78) dSpots.push([dx, dz, 0.68 + rnd() * 0.48, rnd() * pi])
      }
    }
  }
  for (const laneX of [-7, 7]) {
    for (let z = -5.8; z < 32.5; z += 1.15) {
      if ([4.75, 17.75, 30.75].some((lz) => Math.abs(z - lz) < 1.75)) continue
      for (const side of [-1, 1]) {
        const dx = laneX + side * (1.42 + rnd() * 0.16)
        const dz = z + rnd() * 0.5
        if (inRiver(dx, dz)) continue
        if (rnd() < 0.74) dSpots.push([dx, dz, 0.66 + rnd() * 0.44, rnd() * pi])
      }
    }
  }
  outside(dSpots)
  blossoms(scene,dSpots,addWindSway)

  // 3. Mossy woodland boulders tucked beside trees & stream banks (decorative)
  const stones = group(scene)
  for (let i = 0; i < 48; i++) {
    const x = 19.5 + rnd() * 19
    const side = i % 2 ? 1 : -1
    if ([25, 35].some((bx) => Math.abs(x - bx) < 1.5)) continue
    const z = side < 0 ? 6.24 + rnd() * 0.08 : 8.24 + rnd() * 0.22
    const r = 0.18 + rnd() * 0.24
    const rock=ball(stones,pick([0x686e60,0x5c6655,0x767465]),x,r*.36,z,r*1.52,r*.94,r*1.17,7)
    rock.geometry=new T.DodecahedronGeometry(.51,1)
    const verts=rock.geometry.attributes.position
    const pigment=[]
    for(let j=0;j<verts.count;j++){
     const a=verts.getX(j),b=verts.getY(j),c=verts.getZ(j)
     const v=1+.17*Math.sin(10*a+i+3*c)*Math.cos(4*b+7*c)
     verts.setXYZ(j,v*a,v*b,v*c)
     const moss=T.MathUtils.smoothstep(v*b+.12*Math.cos(a*14+c*6),.07,.32)
     pigment.push(1-.21*moss,1+.56*moss,1-.43*moss)
    }
    rock.geometry.computeVertexNormals()
    rock.geometry.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
    rock.rotation.y=i*2.41
  }
  bake(stones)
}
const inkColor = 0x302b29

function seasonFloor(scene,trees){
 const amount=2480
 const shape=new T.Shape()
 shape.moveTo(0,.36);shape.bezierCurveTo(-.41,.84,-.62,-.18,0,-.57);shape.bezierCurveTo(.62,-.18,.41,.84,0,.36)
 const petals=new T.ShapeGeometry(shape,4).rotateX(-pi/2)
 const maple=new T.Shape()
 mapleEdge.forEach(([x,y],i)=>i?maple.lineTo(x*.56,-y*.56):maple.moveTo(x*.56,-y*.56))
 const leaf=new T.ShapeGeometry(maple).rotateX(-pi/2)
 const litter=new T.InstancedMesh(petals,new T.MeshLambertMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),amount)
 litter.receiveShadow=true;litter.visible=false;scene.add(litter)
 const transform=new T.Object3D()
 return season=>{
  litter.visible=season==='spring'||season==='fall'
  if(!litter.visible)return
  const autumn=season==='fall'
  litter.geometry=autumn?leaf:petals
  let seed=391
  const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
  const palette=autumn?[0xff8f23,0xde3919,0xffb63b,0xa84325,0xcf3b12]:[0xffb4ce,0xffedf5,0xff97ad,0xffdbed]
  let count=0
  for(let i=0;i<amount;i++){
    const [cx,cz]=trees[i%trees.length],a=random()*pi*2,r=.27+random()**1.35*2.81
    const x=cx+r*Math.sin(a),z=cz+r*Math.cos(a)
    if((cx>18&&cx<20&&cz<3&&z>2.27)||Math.abs(z-2.56)<.265||Math.abs(z-15.56)<.26)continue
    if(x< -20.6||z>32||z< -6||Math.abs(z-7.27)<1.24)continue
    const s=(autumn?.138:.077)*(.48+random())
    transform.position.set(x,.024+random()*.009,z)
    transform.scale.set(s*.79,1,s);transform.rotation.set(.081*random(),random()*pi*2,.136*random())
    transform.updateMatrix();litter.setMatrixAt(count,transform.matrix)
    litter.setColorAt(count++,new T.Color(palette[i%palette.length]))
  }
  litter.count=count;litter.instanceColor.needsUpdate=litter.instanceMatrix.needsUpdate=true;litter.computeBoundingSphere()
 }
}
