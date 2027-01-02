import * as T from 'three'
import {beach} from './island.js'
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

function sandCrab(parent,x,z,yaw,size,floorY,id,free){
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
 const startYaw=yaw
 let dx=cos(yaw),dz=-sin(yaw)
 function tangent(u,v){
  const gx=beach(u+.18,v)-beach(u-.18,v),gz=beach(u,v+.18)-beach(u,v-.18)
  if(Math.hypot(gx,gz)>.001)yaw=Math.atan2(gx,gz)
  dx=cos(yaw);dz=-sin(yaw);crab.yaw=yaw
 }
 let along=0,age=0,wait=0
 const spawnX=x,spawnZ=z,origin=new T.Vector3()
 const crab={id:'crab'+id,kind:'wild',crab:true,title:['Angkat kepiting','Hold crab'],x,z,yaw,rig:{root:p},active:false,dropping:false,
  icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="13" rx="6" ry="4"/><path d="M10 9V7m4 2V7M6 12C1 12 1 7 2 5l2 2 2-3q2 4-1 6m13 2c5 0 5-5 4-7l-2 2-2-3q-2 4 1 6M6 14l-3 1-1 2m6-1-3 2v2m13-6 3 1 1 2m-6-1 3 2v2"/></svg>',
  reset(){x=spawnX;z=spawnZ;yaw=startYaw;tangent(x,z);along=age=wait=0;crab.px=undefined;crab.x=x;crab.z=z;crab.active=crab.dropping=false;p.position.set(x,floorY(x,z)+.006,z);p.rotation.set(0,yaw,0)},
  lift(){age=0;crab.active=true;origin.copy(p.position)},
  release(hx,hz,face){
    for(let i=0;i<14;i++){
      const a=face+Math.ceil(i/2)*(i%2?-1:1)*.46
      const u=hx+.68*sin(a),v=hz+.68*cos(a),sand=beach(u,v)
      if(sand<.26||sand>3.64||!free(u,v))continue
      age=along=0;origin.copy(p.position);crab.active=false;crab.dropping=true
      x=crab.x=u;z=crab.z=v;tangent(u,v);crab.px=undefined;return true
    }
    return false
  },
  dispose(){p.removeFromParent();p.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o!==shade)o.material.dispose()}})},
  tick(t,dt,hx,hz,anchor,face){
  const dist=Math.hypot(crab.x-hx,crab.z-hz)
  p.visible=crab.active||crab.dropping||dist<28
  if(!p.visible)return
  age+=dt;pulse.value=t
  if(crab.active||crab.dropping){
    const k=ss(age,.034,.524),carry=crab.active
    shade.visible=false
    if(carry){p.position.lerpVectors(origin,anchor,k);p.position.y+=.097*sin(PI*k)}
    else{p.position.set(x,floorY(x,z)+.006,z).lerp(origin,1-k);p.position.y+=.091*sin(PI*k)}
    const a=carry?face:yaw
    p.rotation.y+=Math.atan2(sin(a-p.rotation.y),cos(a-p.rotation.y))*Math.min(1,10*dt)
    if(!carry&&k>=1){crab.dropping=false;wait=1.7}
    return
  }
  wait=Math.max(0,wait-dt)
  const target=.79*sin(t*1.31+spawnX)*cos(.38*t+spawnZ)
  let delta=T.MathUtils.clamp(target-along,-dt*.65,dt*.65)*ss(dist,.6,1.22)
  const u=x+dx*(along+delta),v=z+dz*(along+delta)
  if(wait)delta=0
   else if(beach(u,v)<.22||beach(u,v)>3.76||!free(u,v)){x=crab.x;z=crab.z;along=delta=0;tangent(x,z);wait=.34}
  along+=delta
  step.value+=delta*2*PI/(size*.412)
  pulse.value=t
  for(let i=0;i<legs.length;i++){
   const leg=legs[i],k=step.value+leg.phase*PI*.5
   leg.v.rotation.y=.33*cos(k);leg.v.position.y=.21+.067*Math.max(0,sin(k))
  }
  const px=x+dx*along,pz=z+dz*along
  p.position.set(px,floorY(px,pz)+.006,pz)
  crab.x=px;crab.z=pz;p.rotation.y=yaw
  shade.visible=dist<13
 }}
 crab.reset()
 return crab
}
export function coastLife(parent,floorY,free){
 const ray=stingray(parent,true)
 const crabs=[[-25.18,4.26,1.57,.421],[-24.96,8.05,1.57,.302],[-24.62,23.8,1.52,.38],
  [1.73,38.35,Math.PI,.37],[24.42,-11.7,0,.415],[41.87,22.6,-1.53,.38]].map((a,i)=>sandCrab(parent,...a,floorY,i,free))
 return {crabs,stats:{crabs:crabs.length,ray:ray.pos},dispose(){ray.dispose();for(const c of crabs)c.dispose()},tick(t,dt,x,z,anchor,yaw){
  ray.update(t)
 for(let i=0;i<crabs.length;i++)crabs[i].tick(t,dt,x,z,anchor,yaw)
 }}
}
