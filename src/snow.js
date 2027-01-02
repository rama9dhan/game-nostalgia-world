import * as T from 'three'

// A repeating noise field, sampled at two scales in world space. No second
// mesh or material is allocated for a snow-covered building.
function driftMap() {
  let seed=7238
  const pixels=new Uint8Array(128*128)
  for(let i=0;i<pixels.length;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    pixels[i]=seed>>>24
  }
  const tex=new T.DataTexture(pixels,128,128,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}
function snowCover(scene,amount,texture) {
  const patched=new Map()
  scene.traverse(o=>{
    const mode=o.userData.snow
    const mat=o.material
    if(!mode || !mat || patched.has(mat)) return
    const prev=mat.onBeforeCompile, key=mat.customProgramCacheKey
    const cache=key.call(mat)+'-nostalgia-frost-'+mode
    patched.set(mat,()=>{mat.onBeforeCompile=prev; mat.customProgramCacheKey=key; mat.needsUpdate=true})
    mat.customProgramCacheKey=()=>cache
    mat.onBeforeCompile=function(shader,renderer){
      prev.call(this,shader,renderer)
      shader.uniforms.frost=amount
      shader.uniforms.snowNoise={value:texture}
      shader.vertexShader='varying vec4 snowPoint;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`#include <project_vertex>
        vec4 localSnow=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
          localSnow=instanceMatrix*localSnow;
        #endif
        snowPoint=vec4((modelMatrix*localSnow).xyz, inverseTransformDirection(transformedNormal,viewMatrix).y);`)
      shader.fragmentShader='varying vec4 snowPoint; uniform float frost; uniform sampler2D snowNoise;\n'+shader.fragmentShader.replace(
        '#include <color_fragment>',`#include <color_fragment>
        if(frost>.001){
          vec2 p=snowPoint.xz;
          float powder=texture2D(snowNoise,p*.24).r;
          float drifts=texture2D(snowNoise,p*.011).r*.73 + texture2D(snowNoise,p*.055).r*.27;
          float facing=snowPoint.w;
          #ifdef DOUBLE_SIDED
            if(!gl_FrontFacing)facing=-facing;
          #endif
          float up=smoothstep(.24,.76,facing+.22*(drifts-.4));
          float mask=up;
          #if SNOW_KIND == 1
            // Leave a pair of broad, meandering wheel tracks on the lanes.
            float lane=min(min(abs(p.y-4.83),abs(p.y-17.7)),abs(p.y-30.7));
            lane=min(lane,abs(abs(p.x)-7.));
            float dist=abs(lane-.54-.04*sin((p.x+p.y)*1.8));
            float tracks=1.-smoothstep(.045,.18,dist+.06*(drifts-.5));
            mask=(.72+.25*smoothstep(.16,.79,drifts))*(1.-.34*tracks);
          #elif SNOW_KIND == 2
            mask=up*(.74+.32*drifts);
          #elif SNOW_KIND == 3
            float rim=1.-smoothstep(2.7,4.2,snowPoint.y);
            mask=smoothstep(.14,.47,facing+.12*drifts)*smoothstep(.68,1.43,snowPoint.y);
          #elif SNOW_KIND == 5
            mask=.985;
          #else
            mask=.27+.59*smoothstep(.03,.29,snowPoint.y);
          #endif
          vec3 crystals=vec3(.83,.924,1.)*(.79+.20*drifts+.12*powder);
          diffuseColor.rgb=mix(diffuseColor.rgb,crystals,clamp(mask*frost,0.,1.));
        }`.replaceAll('SNOW_KIND',String(mode)))
    }
  })
  return ()=>patched.forEach(undo=>undo())
}

function crystals(){
 const a=document.createElement('canvas');a.width=384;a.height=64
 const ctx=a.getContext('2d')
 ctx.strokeStyle=ctx.fillStyle='white';ctx.lineCap='round'
 for(let i=0;i<6;i++){
   ctx.save();ctx.translate(i*64+32,32);ctx.lineWidth=2.65+i%3*.57
   ctx.beginPath()
   for(let arm=0;arm<6;arm++){
     ctx.moveTo(0,1);ctx.lineTo(0,-27)
     for(let j=0;j<2+i%2;j++)for(const s of [-1,1]){
       const y=9+j*6
       ctx.moveTo(0,-y);ctx.lineTo(s*(9-1.15*j),-y-4-(i%3)*1.4)
     }
     if(i>2){ctx.moveTo(0,-26);ctx.arc(0,-26,2.52,0,Math.PI*2)}
     if(i%2===0){ctx.moveTo(0,-10);ctx.lineTo(8.66,-5)}
     ctx.rotate(Math.PI/3)
   }
   ctx.stroke();ctx.restore()
 }
 return new T.CanvasTexture(a)
}
export function snowfall(scene,actors,lights) {
 const atlas=crystals()
  const texture=driftMap(), amount={value:0}
  const undo=snowCover(scene,amount,texture),late=[]
  const time={value:0}, ratio={value:1}
  const lamps={value:lights.map(()=>new T.Vector4())}
  // Each layer uses one GPU draw. Anchoring the lattice in world space keeps
  // the wind continuous as the camera turns or the player runs.
  const layers=[0,1].map(i=>{
    const geom=new T.BufferGeometry()
    const data=new Float32Array((i?330:1660)*3)
    for(let j=0;j<data.length;j++)data[j]=Math.random()
    geom.setAttribute('position',new T.BufferAttribute(data,3))
    const mat=new T.ShaderMaterial({
      uniforms:{crystals:{value:atlas},clock:time,dpr:ratio,lamps,large:{value:i}},
      transparent:true,depthWrite:false,depthTest:true,
      vertexShader:`
        uniform float clock,dpr,large;
        uniform vec4 lamps[4];
        varying vec4 flake;
       varying vec2 spin;
        void main(){
          float seed=position.y*92.+position.x*371.;
        spin=vec2(seed+clock*(position.z-.35)*1.66,floor(position.x*5.999));
          float speed=.55+.36*position.z-.17*large;
          float wave=clock*.73+seed;
          vec3 span=vec3(19.-large*6.,11.,19.-large*6.);
          vec3 wind=vec3(clock*.31+.43*sin(wave),-clock*speed,clock*.12+.31*cos(wave*.63));
          vec3 center=vec3(cameraPosition.x,5.5,cameraPosition.z);
          vec3 p=mod(position*span+wind-center,span)+center-span*.5;
          vec4 mv=viewMatrix*vec4(p,1.);
          float z=-mv.z;
          float heat=0.;
          for(int k=0;k<4;k++){
            vec3 toLight=p-lamps[k].xyz;
            heat=max(heat,lamps[k].w*max(0.,1.-.12*dot(toLight,toLight)));
          }
          float pulse=.76+.24*sin(seed+clock*2.85);
          float fade=smoothstep(.42,1.65,z)*(1.-smoothstep(.32,.50,length(p.xz-center.xz)/span.x))*smoothstep(0.,.24,p.y);
          flake=vec4(mix(vec3(1.22,1.42,1.7),vec3(3.3,1.83,.58),heat)*pulse,fade*(.58+.39*position.x)*pulse);
          gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((26.+large*40.)/max(1.,z),3.+large*4.,10.+large*10.)*dpr;
        }`,
      fragmentShader:`
        varying vec4 flake;
      uniform sampler2D crystals;varying vec2 spin;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;
       float c=cos(spin.x),s=sin(spin.x);
       p=mat2(c,-s,s,c)*p*.49+.5;
       if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)discard;
       float a=texture2D(crystals,vec2((spin.y+p.x)/6.,p.y)).a;
       gl_FragColor=vec4(flake.rgb,flake.a*min(1.,a*1.6));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    const flakes=new T.Points(geom,mat)
    flakes.name=i?'Snow • soft flakes':'Snow • fine crystals'
    flakes.frustumCulled=false
    flakes.visible=false
    flakes.renderOrder=6+i
    actors.add(flakes)
    return flakes
  })
  return {
    add(group){
      group.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial&&!o.material.transparent)o.userData.snow=2})
      late.push(snowCover(group,amount,texture))
    },
    update(active,t,cam,q,k,dpr){
      amount.value=active?1:0
      scene.userData.winter=active
      for(const [i,layer] of layers.entries()){
        layer.visible=active
        if(active)layer.geometry.setDrawRange(0,Math.round(layer.geometry.attributes.position.count*(q==='low'?.58:1)))
      }
      if(!active)return
      time.value=t
      ratio.value=dpr
      lights.forEach(({light},i)=>lamps.value[i].set(...light.position.toArray(),Math.min(1,light.intensity*.18)))
    },
    count:()=>layers.map(o=>o.visible?o.geometry.drawRange.count:0),
    dispose(){for(const restore of late)restore();undo();atlas.dispose();texture.dispose();for(const o of layers){o.geometry.dispose();o.material.dispose()}},
  }
}
