import {flee} from './fire.js'
import * as T from 'three'
import {model,motion,prepare} from './village.js'
const {sin,cos,PI,hypot}=Math
export function fauna(actors,street,floorY){
 let held=null,age=0,releasing=false
 const releasePoint=new T.Vector3(),animals=[],wings=[]
 prepare(['bird','Chicken','butterfly']).then(()=>{
  const spawn=(n,x,z,w)=>{
   const root=model(actors,n,x,0,z,w,n==='Chicken'?.35:null)
   root.traverse(m=>m.layers.mask=actors.layers.mask)
   return {root,scale:root.scale.x,animate:motion(root)}
  }
  for(const [i,[x,z]] of [[10.1,2],[-7.24,5.33],[-1.95,2.67],[-4.1,2.56],[9.87,2.56],[-10.1,15.56]].entries()){
   const bird=i>2
   const rig=spawn(bird?'bird':'Chicken',x,z,bird?.19:null)
   if(!bird&&i)rig.root.traverse(m=>{
    if(!m.isMesh)return
    const mat=m.material=m.material.clone()
    mat.customProgramCacheKey=()=>'plumage-'+i
    mat.onBeforeCompile=shader=>{
     shader.uniforms.charcoal={value:i===2?1:0}
     shader.fragmentShader='uniform float charcoal;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 feather=diffuseColor.rgb;
      float value=dot(feather,vec3(.27,.63,.10));
      float comb=smoothstep(.32,.64,feather.r-2.65*feather.g);
      float mask=(1.-comb)*smoothstep(.004,.032,value);
      vec3 cream=vec3(1.,.87,.67)*(.28+.92*sqrt(value));
      vec3 dark=vec3(.075,.126,.15)*(.11+value*1.15);
      diffuseColor.rgb=mix(feather,mix(cream,dark,charcoal),mask*.94);`)
    }
   })
   animals.push({x,z,home:[x,z],id:bird?'bird'+i:'hen'+i,kind:'wild',bird,rig,
    title:bird?['Pegang burung','Hold bird']:['Gendong ayam','Hold chicken']})
  }
  const beds=[[-17,2.7],[-12,2.5],[-8,2],[-3,2],[3,2.6],[8,2.4],[15.8,2.64],[19,2],[24,3],[33,2.2],
    [-18,15],[-12,15.8],[-6.6,11.5],[6,12],[9,15],[18,15.5],[23,12],[34,14.2],[26.7,18.82],[32,24],
    [-18,20],[-10,19.7],[-3,20.4],[8,21],[19,20.2],[23,28],[-23,8],[-22.6,24]]
  beds.forEach(([x,z],i)=>wings.push({...spawn('butterfly',x,z,.125+.026*(i%3)),x,z}))
 }).catch(()=>{})
 return {
  animals,get count(){return wings.length},get held(){return held},
  returnCrab(){if(held?.crab){held.reset();held=null;releasing=false;age=0}},
  toggle(o,x,z,yaw){
   if(o.crab){
    if(held){if(held!==o||!o.release(x,z,yaw))return false;held=null;releasing=true}
    else{o.lift();held=o;releasing=false}
    age=0;return true
   }
   releasing=false
   if(held){
    let ok=false
    for(let a=0;a<7;a++){
     const u=x+.77*sin(yaw+a),v=z+.77*cos(yaw+a)
     if(street.free(u,v)){o.home=[u,v];o.x=u;o.z=v;ok=true;break}
    }
    if(!ok)return false
   }
   held=held?null:o;o.active=!!held;age=0;o.freeTime=0
   o.start=o.rig.root.position.clone()
   return true
  },
  pose(dt){
   age+=dt
   if(held?.crab||releasing){
    const grip=T.MathUtils.smoothstep(age,0,.54)
    if(releasing&&age>.57){releasing=false;return {}}
    return {grip:releasing?1-grip:grip,bend:.81*sin(PI*Math.min(1,age/.57)),wild:'crab'}
   }
   return held?{grip:T.MathUtils.smoothstep(age,0,.45),bend:held.bird?0:.7*sin(PI*Math.min(1,age/.65)),wild:held.bird?'bird':'hen'}:{}
  },
  update(t,dt,hero,anchor,camera){
   wings.forEach(({root,x,z,animate,scale},i)=>{
    const falloff=1-T.MathUtils.smoothstep(hypot(x-hero.position.x,z-hero.position.z),14,22)
    if(!falloff){root.visible=false;return}
    const a=t*(.59+.13*(i%5))+i*2.17
    root.position.set(x+1.38*sin(a),.81+.37*cos(2.1*a)+.123*sin(a*3.8),z+.79*cos(a*.81))
    // Ease out insects crossing the lens, especially in telephoto mode.
    const span=2*root.position.distanceTo(camera.position)*Math.tan(camera.fov*PI/360)
    const visible=falloff*T.MathUtils.smoothstep(span,.8,3.65)
    root.visible=visible>.015
    root.scale.setScalar(scale*Math.max(.01,visible))
    root.rotation.set(.3*sin(t*2),t+i,.24*cos(t*2));animate('Flying',dt,1.7)
   })
   animals.forEach((o,i)=>{
    if(o.frozen)return
    const [x,z]=o.home,{root,animate}=o.rig
   const oldX=o.x,oldZ=o.z
    const dist=hypot(hero.position.x-o.x,hero.position.z-o.z)
    if(held===o){
     const a=T.MathUtils.smoothstep(age,.06,.53)
     root.position.lerpVectors(o.start,anchor,a);root.position.y+=.08*sin(a*PI)
     root.position.y+=.003*Math.sin(t*2.9);root.rotation.set(.009*sin(t*2.9),hero.rotation.y+(o.bird?1.3:.72),.004*sin(t*2.6))
     o.clip=o.bird?'Action':'Carry';animate(o.clip,dt,o.bird?.16:0);return
    }
    if(o.shelter){
     const running=flee(o,dt)
     root.position.set(o.x,floorY(o.x,o.z),o.z);root.rotation.set(0,o.yaw||0,0)
     o.clip=running?'Run':'Idle';animate(o.clip,dt,running?Math.min(4,hypot(o.x-oldX,o.z-oldZ)/Math.max(dt,.001)/1.49):1);return
    }
    o.freeTime=(o.freeTime||0)+dt
    o.phase=(o.phase??i*.74)+((dist>1.36||o.air)?dt:0)
    const phase=o.phase%12,air=o.bird&&phase>6&&o.freeTime>1,f=air?T.MathUtils.smoothstep(phase,6,12):0
    const walk=!o.bird&&dist>1.36&&phase<6
    o.air=air
    if(walk||o.bird){
     const a=x+(o.bird?sin(f*2*PI)*2.4:2.22*sin(phase*1.05)),b=z+(o.bird?2.7*sin(f*PI):.76*cos(phase*1.05))
     if(o.bird){o.x=a;o.z=b}
     else {
      const k=Math.min(1,dt*1.72/(hypot(a-o.x,b-o.z)||1)),u=o.x+(a-o.x)*k,v=o.z+(b-o.z)*k
      if(street.free(u,o.z))o.x=u
      if(street.free(o.x,v))o.z=v
     }
    }
    const height=o.bird?(o.homeChanged?0:.71)+Math.pow(sin(f*PI),.73)*(7.65+1.39*(i%3)):0
    if(o.start&&o.freeTime<.44){
     root.position.lerpVectors(o.start,releasePoint.set(o.x,floorY(o.x,o.z),o.z),T.MathUtils.smoothstep(o.freeTime,0,.44))
     o.homeChanged=true
    }else root.position.set(o.x,height+floorY(o.x,o.z),o.z)
   const stride=hypot(o.x-oldX,o.z-oldZ)/Math.max(dt,.001)
   const heading=air?atan(f):o.bird?-.62:stride>.01?Math.atan2(o.x-oldX,o.z-oldZ):root.rotation.y
     const turn=heading-root.rotation.y
     root.rotation.y+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-8*dt))
     root.rotation.z=air?.3*sin(f*PI*2):0
    o.clip=o.bird?'ArmatureAction':walk&&stride>.018?'Run':dist<1.36||phase>10?'Idle':'Idle_Peck'
    animate(o.clip,dt,o.bird?(air?(sin(f*PI*6)>.17?.18:2.32):0):o.clip==='Run'?stride/1.49:1)
    o.unreachable=air
   })
  }
 }
}
function atan(f){return Math.atan2(4.8*Math.cos(f*2*Math.PI),2.7*Math.cos(f*Math.PI))}
