import {islandRails} from './island.js'
import * as T from 'three'
import {
  group,
  bakeCells,
  bake,
  box,
  cyl,
  ball,
  pole,
  wood,
  dark,
  light,
  red,
  white,
  yellow,
  tile,
  pick,
  rnd,
  pi,
  sign,
  foliage,
} from './art.js'
import { plant, updateFoliage } from './land.js'

export const landmarks = [
  { id: 'bridge', x: 25, z: 5.94, title: ['Jembatan Bambu', 'Bamboo Bridge'] },
  { id: 'rice', x: 29, z: 16.3, title: ['Tepi Sungai', 'Riverbank'] },
  { id: 'garden', x: 28.11, z: 18.62, title: ['Kebun Cabai', 'Chilli Garden'] },
]
export function fields(scene, block, detail) {
  const g = group(scene)
  // Tiled normal field for rippling water. Two current directions break
  // up the highlight without a large reflection render pass.
  const size=128, normalData=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    const a=(i%size)*pi*2/size,b=Math.floor(i/size)*pi*2/size
    const dx=.47*Math.sin(3*a+2*b)+.24*Math.cos(5*a-6*b)+.12*Math.sin(9*a+13*b)
    const dz=.41*Math.cos(6*b-2*a)+.28*Math.sin(13*b+a)+.16*Math.cos(13*a-17*b)
    normalData.set([128+118*dx,128+118*dz,244,255],i*4)
  }
  const ripples=new T.DataTexture(normalData,size,size)
  ripples.wrapS=ripples.wrapT=T.RepeatWrapping
  ripples.magFilter=ripples.minFilter=T.LinearFilter
  ripples.needsUpdate=true
  const waterUniforms = { uTime: { value: 0 }, winterSnow:{value:0}, darkness: {value:0}, ripples:{value:ripples} }
  const surface = new T.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: `varying vec2 vUv; varying vec3 vWorld;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
    fragmentShader: `uniform float uTime, darkness, winterSnow;
    uniform sampler2D ripples;
    varying vec2 vUv; varying vec3 vWorld;
    void main() {
      vec2 p=vWorld.xz;
      vec2 n1=texture2D(ripples,p*vec2(.21,.5)+vec2(uTime*-.074,.012*uTime)).rg-.5;
      vec2 n2=texture2D(ripples,p.yx*vec2(.33,.24)+vec2(-.05,.021)*uTime).gr-.5;
      vec2 ripple=n1+.64*n2;
      vec3 N=normalize(vec3(ripple.x*.42,1.,ripple.y*.62));
      vec3 V=normalize(cameraPosition-vWorld);
      float fresnel=pow(1.-max(0.,dot(V,N)),3.);
      float edge=abs(vUv.y-.5)*2.;
      vec3 water=mix(vec3(.025,.128,.14),vec3(.11,.28,.2),smoothstep(.25,.99,edge+.19*ripple.x));
      float spec=pow(max(dot(N,normalize(V+normalize(vec3(.13,.68,-.72)))),.0),155.);
      vec3 col=mix(water,vec3(.44,.74,.84),clamp(.14+ripple.y*.19+fresnel*.8,0.,1.));
      col+=vec3(.98,.92,.75)*spec*.78;
      col+=vec3(.12,.145,.11)*smoothstep(.84,1.,edge+.16*ripple.x);
      float dust=smoothstep(.34,1.,edge+ripple.y*.58);
      float amount=mix(.15,.78,step(8.24,vWorld.z));
      col=mix(col,vec3(.62,.77,.88),winterSnow*(amount*.53+dust*.5));
      col=mix(col,col*vec3(.085,.15,.26),darkness);
      gl_FragColor=vec4(col,.96);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const water = new T.Mesh(new T.PlaneGeometry(17.45, 1.82), surface)
  water.position.set(27.925, 0.022, 7.24)
  water.rotation.x = -pi / 2
  scene.add(water)
  // Neat stone culvert headwall where the canal begins cleanly east of Toko Mainan
  box(g, 0x747768, 19.12, 0.16, 7.24, 0.36, 0.36, 2.08, 0.04)
  box(g, 0x454d48, 19.26, 0.09, 7.24, 0.12, 0.18, 1.12, 0.02)
  // Staggered retaining wall across the culvert, with continuous abutments.
  const stone=(x,y,z,w,h,d,i)=>{
    const m=box(g,[0x615f4e,0x82775d,0x878573,0x667054,0x958365][i%5],x,y,z,w,h,d,.075)
    m.rotation.y=.18*Math.sin(13*i)
    m.rotation.z=.062*Math.sin(4*i)
  }
  for(const x of [19.32,36.56])for(let j=0;j<3;j++)for(let i=0;i<6;i++)
   stone(x,.048+j*.162,6.36+i*.335+.094*(j%2),.4,.217,.397,i+3*j)
  for(const x of [25,35])for(const s of [-1,1]){
   box(g,0x67513a,x,.094,7.24+s*.87,2.33,.28,.38,.06)
   for(let i=0;i<8;i++)stone(x-1.058+.302*i,.17,7.24+s*.716,.37,.31+.055*Math.sin(i),.29,i)
  }
  const glints = group(scene)
  for (let i = 0; i < 140; i++)
    box(
      glints,
      pick([0xbeb69a, 0xffe7b6, 0x94ad9e]),
      19.4 + rnd() * 16.8,
      0.018,
      6.61 + rnd() * 1.25,
      0.07 + rnd() * 0.32,
      0.004,
      0.012 + rnd() * 0.027,
    )
  bake(glints, false)
  for (const [from, to] of [
    [19.2, 24],
    [26, 34],
    [36, 36.64],
  ]) {
    block((from + to) / 2, 7.24, to - from, 1.53)
    for (const side of [-1, 1]) {
      for (let x = from; x < to - 0.21; x += 0.51) {
        tile(
          box(
            g,
            pick([0x77796a, 0x827562, 0x6a7164]),
            x + 0.25,
            0.09,
            7.24 + side * 0.79,
            0.51,
            0.22 + rnd() * 0.12,
            0.26,
          ),
          3,
        )
        if (rnd() < 0.28) plant(g, x + 0.22, side < 0 ? 6.20 : 8.28)
      }
    }
  }
  for (const x of [26.98,30.27,33.56,36.85]) {
    box(g, 0x6d5438, x, 0.09, 19.62, 3.19, 0.17, .79, 0.05)
    block(x, 19.62, 3.19, .74)
    for (let i = 0; i < 10; i++) {
      const z=19.62,a=x-1.351+i*.30
      plant(g,a,z,false,.13)
      cyl(g,wood,a,.449,z,.025,.721)
      for(let j=0;j<4;j++)
        ball(g,pick([0xe84624,0xff782a,0x6a9241]),a+.11*Math.sin(j*2),
          0.39 + rnd() * 0.24,
          z + 0.15 * Math.cos(j * 2),
          0.041,
          0.149,
          0.042,
          5,
        ).rotation.z = j * 0.47
    }
  }
  for(const [x1,z1,x2,z2] of islandRails){
    const count=Math.ceil(Math.hypot(x2-x1,z2-z1)/1.84)
    for(const h of [.32,.69])pole(g,wood,[x1,h,z1],[x2,h,z2],.077)
    for(let i=0;i<=count;i++){
      const x=x1+(x2-x1)*i/count,z=z1+(z2-z1)*i/count
      const gate=!i||i===count
      cyl(g,dark,x,gate?.55:.43,z,gate?.17:.116,gate?1.1:.91)
      if(gate)cyl(g,0xeab879,x,1.15,z,.184,.124)
    }
  }
  bakeCells(g)
 scene.userData.stepXZ={value:new T.Vector2()}
  return (t, cam, low) => {
    waterUniforms.winterSnow.value=scene.userData.winter?1:0
    waterUniforms.uTime.value = t
    waterUniforms.darkness.value=scene.userData.night || 0
    glints.position.x = 0.09 * Math.sin(t * 1.85)
    updateFoliage(t, low)
  }
}
