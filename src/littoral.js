import * as T from 'three'
import {shoalModel} from './props24.js'
import {group,shadow} from './art.js'
const {sin,cos,PI}=Math
const {smoothstep:ss}=T.MathUtils

// One orbit evaluated on the same clock above and below the meniscus.
export function stingray(parent,surface){
 const root=group(parent),wing=shoalModel('ray'),mat=wing.material
 root.scale.setScalar(1.94);root.add(wing)
 const points=[]
 for(let i=0;i<=15;i++){
  const a=i/15
  points.push(new T.Vector3(.044*sin(a*5),-.027+.041*sin(a*3),-.112-a*.843))
 }
 const tail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),19,.012,7,false),
  new T.MeshStandardMaterial({color:0x3d7178,roughness:.5}))
 root.add(tail)
 const clock={value:0}
 mat.roughness=.32
 for(const part of [wing,tail]){
  const m=part.material
  if(surface){m.transparent=true;m.depthWrite=false;part.renderOrder=2}
  m.customProgramCacheKey=()=>'ray25'+surface+(part===tail)
  m.onBeforeCompile=s=>{
   s.uniforms.glide=clock
   s.vertexShader='uniform float glide;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float rim25=smoothstep(.081,.525,abs(position.x));
    float wave25=glide*3.27+position.z*6.-3.1*rim25;
    transformed.y+=.132*rim25*sin(wave25);
    transformed.x*=1.-.056*rim25*abs(sin(wave25));
    ${part===tail?'transformed.x+=.086*sin(glide*2.4+position.z*6.)*smoothstep(.19,.88,-position.z);':''}
   `)
   if(part===wing)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 c25=diffuseColor.rgb;
    float blue25=smoothstep(-.12,.1,c25.g-c25.r*.81);
    diffuseColor.rgb=mix(c25*vec3(.49,1.,1.15),vec3(.013,.43,1.)*(.6+c25.g),blue25);
   `)
   if(surface)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,vec3(.025,.34,.47),.32);
    #include <opaque_fragment>`)
  }
 }
 const pos=root.position
 return {pos,update(t){
  const a=.304*t+.14,c=cos(a),s=sin(a),up=ss(c,.1,.975)
  clock.value=t
  const bottom=-3.35+3.08*up
  pos.set(-32.92+2.37*c,surface?-.021:bottom,4.45+4.31*s)
  root.rotation.set(surface?0:-.129*s,-Math.atan2(2.37*s,4.31*c),surface?0:.114+.081*c,'YXZ')
  if(surface){
   root.visible=up>.46
   root.scale.y=.148;mat.opacity=tail.material.opacity=.88*ss(up,.46,.985)
  }
 },dispose(){
  root.removeFromParent()
  for(const part of [wing,tail]){part.geometry.dispose();part.material.dispose()}
 }}
}

function sandCrab(parent,x,z,yaw,size,floorY){
 const body=shoalModel('crab'),p=group(parent),geo=body.geometry
 geo.computeBoundingBox()
 const base=-geo.boundingBox.min.y
 p.add(body);p.rotation.y=yaw;p.scale.setScalar(size)
 const shade=shadow(p,0,0,.86,.56,.009)
 body.position.y=base;body.material.roughness=.47
 const legs=[]
 for(const side of [-1,1])for(const phase of [-1,1]){
  const v=group(p,.115*side,.21,phase*.084)
  const points=[new T.Vector3(),new T.Vector3(side*.167,.043,phase*.033),new T.Vector3(side*.29,.02,phase*.071),new T.Vector3(side*.32,-.21,phase*.091)]
  const seg=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),8,.023,6,false),new T.MeshStandardMaterial({color:0xd85222}))
  v.add(seg);legs.push({v,phase:phase*side})
 }
 const pulse={value:0},step={value:0}
 body.material.customProgramCacheKey=()=> 'crab25'
 body.material.onBeforeCompile=s=>{
  s.uniforms.step25=step;s.uniforms.pulse25=pulse
  s.vertexShader='uniform float step25,pulse25;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float legs25=1.-smoothstep(-.26,-.046,position.y);
   float phase25=step25+step(0.,position.x)*3.14159;
   transformed.x+=legs25*.058*cos(phase25);
   transformed.y+=legs25*.049*max(0.,sin(phase25));
   transformed.z+=.055*smoothstep(.03,.36,position.y)*sin(pulse25*3.6+position.x*7.);
  `)
 }
 const dx=cos(yaw),dz=-sin(yaw)
 let along=0
 return function tick(t,dt,hx,hz){
  const dist=Math.hypot(x-hx,z-hz)
  p.visible=dist<28
  if(!p.visible)return
  const alarm=1-ss(dist,.5,1.85),target=.73*sin(t*1.31+x)*cos(.38*t+z)
  const retreat=((hx-x)*dx+(hz-z)*dz>along?-1:1)*1.05
  const goal=alarm>.06?T.MathUtils.lerp(target,retreat,alarm):target
  const delta=T.MathUtils.clamp(goal-along,-dt*1.08,dt*1.08)
  along+=delta
  step.value+=delta*2*PI/(size*.412)
  pulse.value=t
  for(let i=0;i<legs.length;i++){
   const leg=legs[i],k=step.value+leg.phase*PI*.5
   leg.v.rotation.y=.33*cos(k);leg.v.position.y=.21+.067*Math.max(0,sin(k))
  }
  const px=x+dx*along,pz=z+dz*along
  p.position.set(px,floorY(px,pz)+.006,pz)
  shade.visible=dist<13
 }
}
export function coastLife(parent,floorY){
 const ray=stingray(parent,true)
 const crabs=[[-25.18,4.26,1.57,.421],[-24.96,8.05,1.57,.302],[-24.62,23.8,1.52,.38],
  [1.73,38.35,Math.PI,.37],[24.42,-11.7,0,.415],[41.87,22.6,-1.53,.38]].map(a=>sandCrab(parent,...a,floorY))
 return {stats:{crabs:crabs.length,ray:ray.pos},tick(t,dt,x,z){
  ray.update(t)
  for(let i=0;i<crabs.length;i++)crabs[i](t,dt,x,z)
 }}
}
