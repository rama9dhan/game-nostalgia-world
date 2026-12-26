import * as T from 'three'
import {model,motion,prepare} from './village.js'
const {sin,cos,PI,hypot}=Math
export function fauna(actors,street,floorY){
 let held=null,age=0
 const animals=[],wings=[]
 prepare(['bird','Chicken','butterfly']).then(()=>{
  const spawn=(n,x,z,w)=>{
   const root=model(actors,n,x,0,z,w)
   root.traverse(m=>m.layers.mask=actors.layers.mask)
   const flutter={value:0}
   if(n==='Chicken')root.traverse(m=>{
    if(!m.isMesh)return
    m.material=m.material.clone()
    m.material.onBeforeCompile=shader=>{
     shader.uniforms.flutter=flutter
     shader.vertexShader='uniform float flutter;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wingMask=smoothstep(.00165,.00297,abs(position.x))*(1.-smoothstep(.002,.004,abs(position.z-.0059)));
      transformed.x+=sign(position.x)*.00042*flutter*wingMask;
      transformed.z+=.0006*flutter*wingMask;`)
    }
   })
   return {root,flutter,scale:root.scale.x,animate:motion(root)}
  }
  for(const [i,[x,z]] of [[10.1,2],[-7.24,5.33],[16,15],[-4.1,2.56],[9.87,2.56],[-10.1,15.56]].entries()){
   const bird=i>2
   const rig=spawn(bird?'bird':'Chicken',x,z,bird?.19:.199)
   animals.push({x,z,home:[x,z],id:bird?'bird'+i:'hen'+i,kind:'wild',bird,rig,
    title:bird?['Pegang burung','Hold bird']:['Gendong ayam','Hold chicken']})
  }
  for(const [i,x] of [2.6,16.8,-16.5,-10.3,6.1,23].entries())wings.push({...spawn('butterfly',x,2,.17),x,z:[2.78,2.78,2.9,15.3,12,22][i]})
 })
 return {
  animals,get held(){return held},
  toggle(o,x,z,yaw){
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
   return held?{grip:T.MathUtils.smoothstep(age,0,.45),bend:held.bird?0:.7*sin(PI*Math.min(1,age/.65)),wild:held.bird?'bird':'hen'}:{}
  },
  update(t,dt,hero,anchor,camera){
   wings.forEach(({root,x,z,animate,scale},i)=>{
    root.position.set(x+sin(t+i),.72+.25*cos(t*2+i),z+.46*cos(t+i))
    // Ease out insects crossing the lens, especially in telephoto mode.
    const span=2*root.position.distanceTo(camera.position)*Math.tan(camera.fov*PI/360)
    const visible=T.MathUtils.smoothstep(span,.8,3.65)
    root.visible=visible>.015
    root.scale.setScalar(scale*Math.max(.01,visible))
    root.rotation.set(.3*sin(t*2),t+i,.24*cos(t*2));animate('Flying',dt,1.7)
   })
   animals.forEach((o,i)=>{
    const [x,z]=o.home,{root,animate}=o.rig
    const dist=hypot(hero.position.x-o.x,hero.position.z-o.z)
    o.rig.flutter.value=held===o?(.5+.5*sin(26*t))*(.22+.78*Math.exp(-age*1.4)):0
    if(held===o){
     const a=T.MathUtils.smoothstep(age,.06,.53)
     root.position.lerpVectors(o.start,anchor,a);root.position.y+=.08*sin(a*PI)
     root.rotation.set(.04*sin(t*5),hero.rotation.y+(o.bird?1.3:.72),.05*sin(t*9))
     animate(o.bird?'Action':'Idle',dt,o.bird?.16:1.3);return
    }
    o.freeTime=(o.freeTime||0)+dt
    o.phase=(o.phase??i*.74)+((dist>1.36||o.air)?dt:0)
    const phase=o.phase%12,air=o.bird&&phase>6&&o.freeTime>1,f=air?(phase-6)/6:0
    const walk=!o.bird&&dist>1.36&&phase<6
    o.air=air
    if(walk||o.bird){
     const a=x+(o.bird?sin(f*2*PI)*2.4:.73*sin(phase*1.05)),b=z+(o.bird?2.7*sin(f*PI):.27*cos(phase*1.05))
     if(o.bird||street.free(a,b)){o.x=a;o.z=b}
    }
    const height=o.bird?(o.homeChanged?0:.71)+sin(f*PI)*2.5:0
    if(o.start&&o.freeTime<.44){
     root.position.lerpVectors(o.start,new T.Vector3(o.x,floorY(o.x,o.z),o.z),T.MathUtils.smoothstep(o.freeTime,0,.44))
     o.homeChanged=true
    }else root.position.set(o.x,height+floorY(o.x,o.z),o.z)
    root.rotation.set(0,air?atan(f):o.bird?-.62:cos(o.phase*1.05)>0?1.62:-1.62,air?.3*sin(f*PI*2):0)
    animate(o.bird?'ArmatureAction':walk?'Run':'Idle_Peck',dt,o.bird?(air?1.9:0):walk?.6:.85)
    o.unreachable=air
   })
  }
 }
}
function atan(f){return Math.atan2(4.8*Math.cos(f*2*Math.PI),2.7*Math.cos(f*Math.PI))}
