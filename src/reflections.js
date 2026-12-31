import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export function sharpen(scene, renderer) {
 const max=renderer.capabilities.getMaxAnisotropy(),seen=new Set()
 scene.traverse(o=>{
  if(!o.material)return
  for(const m of [].concat(o.material)){
   if(seen.has(m))continue
   seen.add(m)
   for(const key of ['map','normalMap','roughnessMap','aoMap','metalnessMap']){
    const tex=m[key]
    if(tex&&!tex.userData.fur&&!tex.isDataTexture&&!tex.isRenderTargetTexture&&tex.anisotropy!==max){
     tex.anisotropy=max
     tex.needsUpdate=true
    }
   }
   if(m.isMeshStandardMaterial && m.map && !m.transparent && !m.metalness && !m.roughnessMap)
    m.roughness=Math.min(.83,m.roughness)
  }
 })
}

// A single reflected view shared by the wet lanes. World-space noise keeps pools
// in place when the camera turns or the quality slider changes.
export function wetRoads(parent,renderer){
 const puddle=new Reflector(new T.PlaneGeometry(61,48),{
  clipBias:.0007,textureWidth:720,textureHeight:432,multisample:0,
  shader:{
   name:'Air di jalan',
   uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},wet:{value:1},tick:{value:0}},
   vertexShader:`uniform mat4 textureMatrix;
    varying vec4 tex; varying vec2 p;
    void main(){
     vec4 pt=vec4(position,1.);
     tex=textureMatrix*pt; p=(modelMatrix*pt).xz;
     gl_Position=projectionMatrix*modelViewMatrix*pt;
    }`,
   fragmentShader:`uniform sampler2D tDiffuse; uniform float wet,tick;
    varying vec4 tex; varying vec2 p;
    float hash(vec2 x){vec3 a=fract(x.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 x){
     vec2 i=floor(x), f=fract(x);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
     float crossroad=abs(p.y-clamp(floor((p.y+1.75)/13.),0.,2.)*13.-4.75);
     float lane=min(abs(abs(p.x)-7.),crossroad);
     float margin=min(min(p.x+21.,36.95-p.x),min(32.-p.y,p.y+6.));
     float feather=smoothstep(.03,1.36,margin+.78*(noise(p*1.76)-.5));
     if(lane>1.45||feather<.001)discard;
     float wetness=.64*noise(p*.87)+.24*noise(p*3.4)+.12*noise(p*15.);
     float pool=smoothstep(.32,.43,wetness)*(1.-smoothstep(.92,1.42,lane));
     vec2 uv=tex.xy/tex.w;
     uv.y+=.002*(noise(p*28.+tick*.23)-.5)+.0009*sin(32.*p.x+24.*p.y+tick);
     vec3 light=texture2D(tDiffuse,uv).rgb;
     float fresnel=smoothstep(1.,6.,distance(cameraPosition.xz,p));
     gl_FragColor=vec4(light*vec3(.97,1.,1.04),wet*feather*(1.-smoothstep(1.13,1.45,lane))*(.025+pool*(.56+.28*fresnel)));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  }
 })
 puddle.camera.layers.enable(1)
 const target=puddle.getRenderTarget()
 if(!renderer.extensions.has('EXT_color_buffer_float'))target.texture.type=T.UnsignedByteType
 const mat=puddle.material
 mat.transparent=true;mat.depthWrite=false
 puddle.renderOrder=-2
 puddle.rotation.x=-Math.PI/2
 puddle.position.set(7,.008,13)
 puddle.visible=false
 parent.add(puddle)
 let fade=0,last=performance.now()
const update=(t,opt,x,z)=>{
  const after=opt.wet
  const wet=opt.season!=='winter' && (after||['rain','storm'].includes(opt.weather))
  const now=performance.now()
  fade+=(Number(wet)-fade)*(1-Math.exp(-.007*Math.min(100,now-last)));last=now
  puddle.visible=fade>.003
  if(!puddle.visible)return
  const w=opt.quality==='low'?384:opt.quality==='high'?896:640
  if(target.width!==w)target.setSize(w,Math.round(w*.61))
  mat.uniforms.wet.value=fade*(after?.932:.985)
  mat.uniforms.tick.value=t
 }
update.dispose=()=>{
 puddle.removeFromParent()
 // Reflector owns its target and shader material.
 if(puddle.dispose)puddle.dispose()
 else{target.dispose();mat.dispose()}
 puddle.geometry.dispose()
}
update.surface=puddle
return update
}

