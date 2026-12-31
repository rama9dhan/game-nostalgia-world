import {coastPaths} from './evacuation.js'
import * as T from 'three'
import { tr } from './island-language.js'
import {symbol} from './vectors.js'

// Instance rows: centre, size and type (flame, smoke, sparks, steam).
const vertexShader=`
 varying vec2 v;varying float style,seed,life;uniform float time;
 void main(){
  vec4 c=instanceMatrix[3];
  seed=instanceMatrix[0].y;style=instanceMatrix[0].z;
  float s=instanceMatrix[0].x;
  life=fract(time*(style==2.0?0.62:0.24)+seed);
  vec3 pos=c.xyz;vec2 p=position.xy;v=uv;
  if(style>=4.){p*=vec2(.9);}else if(style<0.5){
   p.y+=0.5;p.y*=1.45+0.19*sin(seed+time*9.0);p.x*=.84;
  }else{
   pos.y+=life*s*(style==2.0?3.18:1.94);
   pos.x+=s*life*(.45+.29*sin(seed+time*1.44));
   pos.z+=s*.32*sin(seed*7.3+life*4.);
   p*=style==2.0?vec2(.014,.041):vec2(.54+life*.61);
  }
  vec4 view=viewMatrix*vec4(pos,1.);
  view.xy+=p*s;
  gl_Position=projectionMatrix*view;
 }`
const fragmentShader=`
 varying vec2 v;varying float style,seed,life;uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.34,78.45)))*4098.21);}
 float noise(vec2 p){
  vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
  return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
 }
 float fbm(vec2 p){
   mat2 spin=mat2(1.64,1.22,-1.22,1.64);
   float f=.54*noise(p);
   p=spin*p+4.3;f+=.264*noise(p);
   p=spin*p+7.1;f+=.13*noise(p);
   return f+.066*noise(spin*p);
 }
 void main(){
   vec2 p=v-.5;
   float t=time+seed;
   vec3 rgb;float a;
   if(style>=4.){
     float r=length(p)*2.;float f=abs(cos(6.*atan(p.y,p.x)+t*4.));
     a=(1.-smoothstep(.02,1.,r))*(style==6.?(.46+.54*f):1.);
     rgb=(style==4.?vec3(1.7,.237,.014):style==5.?vec3(.02,.39,1.12):vec3(.21,.87,1.39))+vec3(1.15)*pow(max(0.,1.-r),4.);
   }else if(style<.5){
     vec2 q=vec2(p.x*4.5,v.y*2.9-t*3.3);
     float curl=fbm(q*.76+seed)-.5;
     float hot=fbm(q*vec2(2.,1.2)+vec2(1.42*curl,t*.74));
     float x=p.x+v.y*(.095*sin(v.y*12.-t*5.)+.43*curl);
     float d=1.-abs(x)*(2.24+v.y*2.75)-v.y*1.38+(hot-.49)*(.71+v.y*1.29)+.23*curl;
     a=smoothstep(-.21,.21,d)*smoothstep(0.,.084,v.y)*(1.-smoothstep(.77,.997,v.y));
     rgb=mix(vec3(.44,.019,.003),vec3(1.44,.157,.009),smoothstep(-.12,.14,d));
     rgb=mix(rgb,vec3(1.66,.69,.047),smoothstep(.12,.55,d));
     rgb+=vec3(.49,.67,.82)*smoothstep(.48,.88,d);
   }else{
     float n=noise(v*5.-vec2(t*.72,t*3.6))*.66+noise(v*11.-vec2(0,t*6.))*.34;
     a=(1.-smoothstep(.08,.48,length(p)+.19*(n-.5)))*sin(life*3.14159);
     rgb=style==2.?vec3(2.,.76,.13):style==3.?vec3(.93,.95,1.):vec3(.056,.047,.046)+.157*n;
     if(style!=2.)a*=.56;
   }
   if(a<.01)discard;
   gl_FragColor=vec4(rgb,a);
 }`
function scorch(scene,actors){
 const map=new Uint8Array(256*256*4)
 const tex=new T.DataTexture(map,256,256,T.RGBAFormat)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const active={value:0},patched=new Set()
 function patch(o){
  if(o===actors){for(const child of o.children)if(child.userData.environment)patch(child);return}
  const m=o.material
  if((m?.isMeshStandardMaterial||m?.isMeshLambertMaterial)&&!patched.has(m)){
   patched.add(m)
   const prev=m.onBeforeCompile,k=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>k+'-elements21'
   m.onBeforeCompile=function(s,r){
    prev.call(this,s,r)
    s.uniforms.coals={value:tex};s.uniforms.burn=active
    s.vertexShader='#ifdef TREE_ANCHOR\nattribute vec2 iceRoot; varying vec2 vIceRoot;\n#endif\nvarying vec3 sootPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec4 sootPoint=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      sootPoint=instanceMatrix*sootPoint;
     #endif
     sootPos=(modelMatrix*sootPoint).xyz;
     #ifdef TREE_ANCHOR
      vIceRoot=iceRoot;
     #endif`)
    s.fragmentShader='#ifdef TREE_ANCHOR\nvarying vec2 vIceRoot;\n#endif\nvarying vec3 sootPos;uniform sampler2D coals;uniform float burn;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     if(burn>0.){
      vec2 state21=texture2D(coals,(sootPos.xz+vec2(36.,16.))/80.).rg;
      #ifdef TREE_ANCHOR
       state21.g=smoothstep(.17,.61,texture2D(coals,(vIceRoot+vec2(36.,16.))/80.).g);
      #else
       float lace=sin(sootPos.x*9.2+sin(sootPos.z*6.1))*cos(sootPos.z*8.5+sin(sootPos.x*3.7));
       state21.g=clamp(state21.g+lace*state21.g*(1.-state21.g)*.69,0.,1.);
      #endif
      float ash=state21.r*step(.13,sootPos.y);
      if(state21.g>.01){
       float rim=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),2.);
       vec3 c=sootPos*vec3(5.13,4.82,6.11);
       float vein=1.-smoothstep(.01,.079,abs(sin(c.z+c.y*.84+sin(c.x))+sin(1.63*c.x+c.y*.4)));
       outgoingLight=mix(outgoingLight,outgoingLight*.36+vec3(.12,.52,.87)*(.63+rim*.53)+(.41*vein+.62*rim)*vec3(.63,.94,1.),state21.g);
      }
      if(ash>.02){
       vec3 cell=sootPos*vec3(12.,17.,11.);
       float grain=sin(dot(cell,vec3(2.81,1.94,1.17)))+.65*cos(1.9*cell.y-4.2*cell.x+1.3*cell.z);
       float line=sin(cell.y+.29*grain+sin(cell.z*.7+cell.x*.61))+sin(cell.z+cell.x+.48*grain);
       float cracks=smoothstep(.0,1.,grain)*(1.-smoothstep(.01,.077,abs(line)));
       outgoingLight=mix(outgoingLight,outgoingLight*(.19+.039*grain)+vec3(.71,.051,.002)*cracks,ash);
      }
     }
     #include <opaque_fragment>`)
   }
  }
  o.children.forEach(patch)
 }
 patch(scene)
 return {patch,mark(o,channel=0){
  const tree=o.name==='pohon',unit=80/256
  const w=tree&&channel?3.45:o.w*.72+(channel?.96:.39)
  const d=tree&&channel?3.45:o.d*.72+(channel?.96:.39)
  const ox=o.x+36,oz=o.z+16
  const left=Math.max(0,Math.floor((ox-w*1.4)/unit)),right=Math.min(255,Math.ceil((ox+w*1.4)/unit))
  const low=Math.max(0,Math.floor((oz-d*1.4)/unit)),high=Math.min(255,Math.ceil((oz+d*1.4)/unit))
  for(let j=low;j<=high;j++)for(let i=left;i<=right;i++){
   const dx=((i+.5)*unit-ox)/w,dz=((j+.5)*unit-oz)/d
   const angle=Math.atan2(dz,dx)
   const jitter=1+.087*Math.sin(angle*5+ox)+.048*Math.sin(angle*9-oz)+.034*Math.sin((dx-dz)*12+oz)
   const r=Math.hypot(dx,dz)/jitter,at=4*(j*256+i)+channel
   const v=1-T.MathUtils.smoothstep(r,channel?.57:.76,1.11)
   map[at]=Math.max(map[at],Math.round(v*255))
  }
  active.value=1;tex.needsUpdate=true
 },clear(){map.fill(0);tex.needsUpdate=true;active.value=0},dispose(){tex.dispose()}}
}
export function bonfire(scene,actors,hud,street,sites,animals){
 const char=scorch(scene,actors),routes=coastPaths(street)
 const clock={value:0},mat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader,fragmentShader,uniforms:{time:clock}})
 const fx=new T.InstancedMesh(new T.PlaneGeometry(),mat,1024)
 fx.frustumCulled=false;fx.renderOrder=6;fx.visible=false;actors.add(fx)
 fx.instanceMatrix.setUsage(T.DynamicDrawUsage)
 // One reusable batch of faceted splinters and a pair of expanding shock rings.
 const shards=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({
  color:0xadf1ff,emissive:0x18608b,flatShading:true,roughness:.117,metalness:.27,transparent:true,opacity:.85,depthWrite:false
 }),18)
 const ripples=new T.InstancedMesh(new T.TorusGeometry(1,.018,6,44),new T.MeshBasicMaterial({
  color:0xccfaff,transparent:true,blending:T.AdditiveBlending,depthWrite:false
 }),2)
 const particle=new T.Object3D(),ray=new T.Vector3(),up=new T.Vector3(0,1,0),ahead=new T.Vector3(0,0,1)
 for(const batch of [shards,ripples]){
  batch.frustumCulled=false;batch.visible=false;batch.renderOrder=7
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);actors.add(batch)
 }
 function iceBurst(age){
  const active=handLive&&mode==='ice'&&aim===mode&&age>=0&&age<.87
  ripples.visible=shards.visible=active
  if(!active)return
  ray.subVectors(hit,tip).normalize()
  particle.quaternion.setFromUnitVectors(ahead,ray)
  for(let i=0;i<2;i++){
   const u=Math.max(0,age-.103*i),r=.075+.24*Math.sin(Math.min(1,u*1.74)*Math.PI*.66)
   particle.position.copy(tip).addScaledVector(ray,.064+u*(i?.55:1.12))
   particle.scale.setScalar(r);particle.updateMatrix();ripples.setMatrixAt(i,particle.matrix)
  }
  ripples.material.opacity=.81*(1-T.MathUtils.smoothstep(age,.18,.61));ripples.instanceMatrix.needsUpdate=true
  particle.quaternion.setFromUnitVectors(up,ray)
  for(let i=0;i<18;i++){
    const u=T.MathUtils.clamp((age-i*.014)*1.79,0,1),a=i*2.4+age*5.22,r=Math.sin(Math.PI*u)*(.104+.092*Math.sin(i*5.9))
    const length=(.066+.062*Math.cos(i*8.3))*Math.sin(Math.PI*u)
    particle.position.lerpVectors(tip,hit,u)
    particle.position.x+=r*Math.cos(a);particle.position.y+=r*Math.sin(a)+.16*Math.sin(u*3.14);particle.position.z+=r*Math.cos(a*.83)
    particle.scale.set(Math.max(.0001,.245*length),Math.max(.0001,length),Math.max(.0001,.22*length))
    particle.updateMatrix();shards.setMatrixAt(i,particle.matrix)
  }
  shards.instanceMatrix.needsUpdate=true
 }
 const lamps=[0,1].map(()=>{const l=new T.PointLight(0xff7126,0,8,1.65);l.visible=false;scene.add(l);return l})
 const frozen=new Set(),shellGeo=new T.IcosahedronGeometry(1,1)
 const crystal=new T.MeshPhysicalMaterial({flatShading:true,color:0x82eaff,emissive:0x054867,roughness:.075,clearcoat:1,transparent:true,opacity:.43,depthWrite:false})
 const panel=document.createElement('div'),types=['flame','water','ice','reset','thaw','off']
 panel.id='torch17'
 const buttons=types.map(key=>{const b=document.createElement('button');b.dataset.flame=key;panel.append(b);return b})
 hud.append(panel)
 let dirty=false,on=false,burning=[],vapor=[],until=0,next=0,now=0,source=null,waiting=[]
 let mode='flame',selected=null,aim=null,cast=-10,handLive=false,hit=new T.Vector3()
let airborne=false
 // Selecting an element only equips it. A deliberate press or an active
 // stream drives the pose. Keep the last goal while easing back to the gait.
 const goal=new T.Vector3()
 let press=null,lift=0,strength=0
 function beginAim(id){
   if(!on||press!==null)return false
   press=id
   return true
 }
 function endAim(id){
   if(press===null||press!==id)return false
   press=null
   return true
 }
 function cancelAim(clear=false){
   press=aim=null;cast=-10
   if(clear)lift=strength=0
 }
 function locate(o,v){
   if(o.rig)o.rig.root.getWorldPosition(v).y+=.19
   else v.set(o.x,o.h?Math.min(1.35,o.h*.68):.052,o.z)
 }
 function pose(t,dt,state){
   const stream=aim===mode&&t-cast<.48
   const held=press!==null
   if(!held&&!stream&&lift===0)return
   if(held&&selected)locate(selected,goal)
   else if(stream)goal.copy(hit)
   lift=T.MathUtils.clamp(lift+dt*(held||stream?1/.17:-1/.27),0,1)
   strength=lift*lift*(3-2*lift)
   if(strength>0){state.torch=strength;state.torchTarget=goal}
 }
 const soil={id:'soil',w:2,d:2,h:0,x:0,z:0},proxy={kind:'fuel',id:'freeze'}
 function ui(){
   panel.hidden=!on&&!burning.length&&!frozen.size
   buttons.forEach((b,i)=>{
b.hidden=i===3?!burning.length&&!(airborne&&on):i===4?!frozen.size&&!(airborne&&on):!on
    b.setAttribute('aria-pressed',String(mode===types[i]))
   })
 }
 function repaint(){char.clear();for(const o of burning)char.mark(o);for(const o of frozen)if(!o.rig)char.mark(o,1);dirty=true;ui()}
 function melt(o){
  if(!frozen.delete(o))return
  o.frozen=false
  if(o.shell){o.shell.removeFromParent();o.shell=null}
 }
 function freeze(o){
  if(o===soil){
   let count=0,oldest
   for(const p of frozen)if(p.id==='soil'){
    if(Math.hypot(p.x-soil.x,p.z-soil.z)<.86)return
    oldest??=p;count++
   }
   if(count>=24)melt(oldest)
   o={...soil}
  }
  frozen.add(o);o.frozen=true
  if(o.rig){
   const box=new T.Box3().setFromObject(o.rig.root),s=o.shell=new T.Mesh(shellGeo,crystal)
   box.getCenter(s.position);box.getSize(s.scale).multiplyScalar(.7).max(new T.Vector3(.19,.22,.2))
   actors.add(s);s.layers.mask=actors.layers.mask
  }
 }
 function thaw(){for(const o of frozen)melt(o);repaint()}
 function toggle(){cancelAim();on=!on;selected=null;ui()}
 function select(key){
   if(key==='reset')return reset(true)
   if(key==='thaw')return thaw()
   if(key==='off')return toggle()
   if(mode!==key)cancelAim()
   mode=key;selected=null;on=true;ui()
 }
 ui()
 function reset(steam=false){
   if(!steam){cancelAim(true);thaw()}
  dirty=true;vapor=steam?burning:[];until=now+2.6;burning.forEach(o=>{o.lit=false})
  burning=[];waiting=[];if(!steam)on=false;selected=null;source=null;repaint()
  for(const o of animals())if(o.shelter){Object.assign(o,o.shelter.start);o.shelter=null;o.route=null}
  lamps.forEach(l=>{l.visible=false;l.intensity=0});if(!steam)handLive=fx.visible=false
 }
 function light(o){
  if(!o||o.lit||o.frozen||o.rig||!o.h)return
  if(!burning.length){next=now+4;waiting=animals().filter(a=>!a.active&&!a.bird&&!a.frozen)}
  dirty=true;o.lit=true;o.start=now;char.mark(o);burning.push(o);ui()
 }
 const dist=(o,x,z)=>Math.hypot(Math.max(0,Math.abs(o.x-x)-o.w/2),Math.max(0,Math.abs(o.z-z)-o.d/2))
 const caption=()=>mode==='ice'?tr('Bekukan','Freeze'):mode==='water'?tr('Semprot','Spray'):tr('Api','Fire')
 function near(x,z,yaw){
   const sx=Math.sin(yaw),sz=Math.cos(yaw)
   let best=null,score=4.82
   function test(o,d,bias){
    const dx=o.x-x,dz=o.z-z,r=Math.hypot(dx,dz)||1,a=(dx*sx+dz*sz)/r
    const w=d+1.32*(1-a)+bias
    if(d<4.66&&w<score&&(a>.44||d<1.34)){best=o;score=w}
   }
   for(const o of sites){
    if(Math.abs(o.x-x)>5+o.w*.5||Math.abs(o.z-z)>5+o.d*.5)continue
    if(mode==='water'?!o.lit:mode==='ice'?o.frozen:o.lit)continue
    test(o,dist(o,x,z),o.frozen?-2:o.h>2?-.32:0)
   }
   if(mode==='ice')for(const o of animals()){
    if(o.rig&&!o.perched&&!o.active&&!o.frozen&&!o.from&&!o.air)test(o,Math.hypot(o.x-x,o.z-z),-1.44)
   }
   if(mode==='flame')for(const o of frozen)if(o.id!=='soil')test(o,Math.hypot(o.x-x,o.z-z),-2.1)
   soil.x=x+2.7*sx;soil.z=z+2.7*sz
   selected=best||soil
   proxy.x=selected.x;proxy.z=selected.z
   proxy.title=selected.title||['Elemen','Elements']
   return proxy
 }
 function shoot(){
   const o=selected
   if(!on||!o||o.rig&&o.air)return
   // Short taps need a wind-up. A held shot leaves the palm immediately.
   cast=now+.14*(1-lift);aim=mode
   locate(o,hit)
   if(mode==='water'||mode==='ice'){
    if(o.lit){o.lit=false;burning.splice(burning.indexOf(o),1);until=now+1.54;vapor=[o]}
    if(mode==='ice'&&!o.frozen)freeze(o)
   }else if(o.frozen)melt(o)
   else if(o!==soil)light(o)
   if(!burning.length){
    waiting=[]
    for(const a of animals())if(a.shelter){a.shelter=null;a.route=null}
   }
   repaint()
 }
 const tip=new T.Vector3(),orange=new T.Color(0xf5874e)
 function tick(t,player,held,weather,paused,night=0,flying=false){
if(flying!==airborne){airborne=flying;ui()}
  const {root,joints}=player
  now=t;clock.value=t
  if(burning.length&&(weather==='rain'||weather==='storm'))reset(true)
  if(t>until)vapor.length=0
  handLive=on&&held
  if(!held&&on&&(press!==null||aim!==null||lift))cancelAim(true)
  if(handLive)joints.RightHand.bone.localToWorld(tip.set(0,.081,.007))
  iceBurst(t-cast)
  if(!paused){
   routes.step()
   if(routes.ready&&waiting.length){
    const o=waiting.shift(),{x,z,yaw}=o
    if(!o.active&&!o.frozen)o.shelter={start:{x,z,yaw},path:routes.path(x,z)}
   }
  }
  if(burning.length){
   if(scene.fog)scene.fog.color.lerp(orange,Math.min(.42,.13+.029*burning.length))
   if(!paused&&t>=next){
    next=t+4.6
    let closest,r=14
    for(const a of burning)for(const b of sites)if(!b.lit&&!b.frozen){
     const d=dist(b,a.x,a.z)
     if(d<r){r=d;closest=b}
    }
    if(closest)light(closest)
   }
  }
  const {x,z}=root.position,items=burning.length?burning:vapor
  for(const o of sites)if(o.parking&&!o.lit&&!o.frozen&&o.follow){
   const p=o.follow()
   o.x=p.x;o.z=p.z
  }
  items.sort((a,b)=>dist(a,x,z)-dist(b,x,z))
  source=burning[0]
  lamps.forEach((l,i)=>{
   const site=burning[i]
   l.intensity=0;l.visible=false
   if(site)l.position.set(site.x,1.65,site.z+site.d*.5+.58)
   else if(!i&&handLive&&(strength>.02||night>.12))l.position.copy(tip)
   else return
   l.color.setHex(site||mode==='flame'?0xff7126:mode==='water'?0x32aaff:0x6effff)
   l.intensity=(site?21:.18+2.02*strength)*(1+.17*Math.sin(t*12+i)+.13*Math.cos(t*19-i))
   l.visible=l.intensity>.01
  })
  let count=0
  const data=fx.instanceMatrix.array
  function emit(x,y,z,size,kind,seed){
   if(count>=1024)return
   const i=16*count++
   data[i]=size;data[i+1]=seed;data[i+2]=kind
   data[i+12]=x;data[i+13]=y;data[i+14]=z;data[i+15]=1
  }
  if(handLive){
   const type=mode==='flame'?4:mode==='water'?5:6,age=t-cast
   const glow=.3+.7*strength
   emit(tip.x,tip.y,tip.z,.19*glow,type,0)
   for(let i=0;i<4+12*strength;i++){
    const a=i*2.4+t*5
    emit(tip.x+.094*glow*Math.sin(a),tip.y+.091*glow*Math.cos(a),tip.z+.064*glow*Math.sin(a*3),.042*glow,type,i)
   }
   if(age>=0&&age<.91&&aim===mode){
    for(let i=0;i<118;i++){
     const u=(i/118+.81*age)%1
     if(u>age*5||u<(age-.48)*2.36)continue
     const a=u*18-age*22+(i%2)*3.14,r=(.017+u*.121)*(.68+.32*Math.sin(i*38.4))
     const px=tip.x+(hit.x-tip.x)*u+r*Math.cos(a),pz=tip.z+(hit.z-tip.z)*u+r*Math.sin(a)
     const py=tip.y+(hit.y-tip.y)*u+Math.sin(a)*r+Math.sin(u*Math.PI)*(type===5?.52:.136)
     emit(px,py,pz,.064+u*.192,type,i)
     if(type===4&&i%4===0)emit(px,py,pz,.22+u*.29,0,i)
     else if(i%3===0)emit(px+2*r*Math.cos(i),py+r*Math.sin(i*5),pz+2*r*Math.sin(i),.056,type,i)
    }
    if(age>.17)for(let i=0;i<27;i++){
     const k=(age*1.9+i*.33)%1
     emit(hit.x+k*Math.cos(i*2.4),hit.y+1.28*k*(1-k),hit.z+k*Math.sin(i*2.4),.14*(1-k),type,i)
    }
   }
  }
  for(let k0=0;k0<burning.length+vapor.length;k0++){
   const o=k0<burning.length?burning[k0]:vapor[k0-burning.length]
   if(count>=1024)break
   const a=Math.min(1,(t-o.start)*1.6+.25)
   const range=dist(o,x,z)
   const n=range>19?3:range>11?5:Math.ceil((o.w+o.d)*1.6)+4
   for(let j=0;j<n;j++){
    const f=6.283*j/n,u=Math.sin(f),v=Math.cos(f),r=.52/Math.max(Math.abs(u),Math.abs(v))
    const q=o.x+r*u*o.w,b=o.z+r*v*o.d,h=o.h
    const s=a*(.74+Math.min(h,4)*.28)*(.9+.22*Math.cos(j*3)),k=j*7.27+o.x
    if(!o.lit){emit(q,.3,b,Math.min(1,(until-t)*.7)*s,3,k);continue}
    emit(q,.06,b,s*.83,0,k)
    if(h>2&&!(j%2))emit(o.x+u*.31*o.w,h*.79,o.z+v*.31*o.d,s*1.1,0,k+4.7)
    if(h>1.5&&range<18)emit(q,h*.49,b,s*1.02,0,k+1.2)
    emit(q,h*.59,b,s*1.42,1,k);if(range<16)emit(q,.65,b,s,2,k)
   }
  }
  fx.visible=!!count;fx.count=count;if(count)fx.instanceMatrix.needsUpdate=true
 }
 function locked(id){
  for(const o of frozen)if(o.parking===id||id==='coaster'&&o.name==='kereta'||id==='balloons'&&o.name==='balon'||id==='cups'&&o.name==='cangkir'||id==='wheel'&&o.name==='bianglala')return true
  return false
 }
 return {locked,bind:char.patch,select,shoot,caption,pose,beginAim,endAim,cancelAim,localize(say){buttons.forEach((b,i)=>{
   const label=say(types[i]);b.setAttribute('aria-label',label)
   b.innerHTML=symbol(types[i])+'<span>'+label.replace(/ (Pulau|island)$/i,'<span class="suffix"> $1</span>')+'</span>'
  })},changed(){const flag=dirty;dirty=false;return flag},toggle,reset,near,light,tick,get on(){return on},get source(){return source},
  stats:()=>({on,clock:now,ready:routes.ready,mode,handLive,strength,aiming:press!==null,casting:aim===mode&&now>=cast&&now-cast<.91,frozen:frozen.size,target:selected?.id,count:burning.length,steam:vapor.length,sites:sites.length,shelter:animals().filter(o=>o.shelter).length}),
  dispose(){reset();shellGeo.dispose();crystal.dispose();char.dispose();mat.dispose();fx.geometry.dispose();fx.dispose();for(const b of [ripples,shards]){b.geometry.dispose();b.material.dispose();b.dispose();b.removeFromParent()}panel.remove()}}
}
export function flee(o,dt){
 const path=o.shelter.path
 if(!path.length)return 0
 const [x,z]=path[0],r=Math.hypot(x-o.x,z-o.z)
 if(r<.06){path.shift();return 1}
 o.yaw=Math.atan2(x-o.x,z-o.z)
 const pace=Math.min(1,dt*3.45/r)
 o.x+=(x-o.x)*pace;o.z+=(z-o.z)*pace
 return 3.45
}
