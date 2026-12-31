import {tr} from './island-language.js'
import * as T from 'three'
import {mesh,tex,slab} from './village.js'
import {symbol} from './vectors.js'
import {group} from './art.js'
export function actions(parent,hud){
 const deck=group(parent),wheels=[],shape=new T.Shape()
 shape.moveTo(-.14,-.344);shape.bezierCurveTo(-.14,-.55,.14,-.55,.14,-.344);shape.lineTo(.14,.344);shape.bezierCurveTo(.14,.55,-.14,.55,-.14,.344);shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:true,bevelSegments:2,bevelThickness:.004,bevelSize:.004})
 g.rotateX(-Math.PI/2)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+1.81*Math.max(0,Math.abs(p.getZ(i))-.31)**2)
 g.computeVertexNormals()
 mesh(deck,g,0xa76834,0,.089,0)
 const surface=g.clone()
 // Flat grip tape top = 98 mm base + extrusion + bevel.
 const top=.120
 mesh(deck,surface,0x154568,0,top-.022,0)
 for(let i=0;i<3;i++)slab(deck,[0xffa73d,0xec6244,0x59c9ac][i],0,top+.00025,i*.036-.049,.266,.0005,.02,.001).rotation.y=.26
 for(const s of [-1,1]){
  const axle=group(deck,0,.046,.308*s)
  mesh(axle,new T.CylinderGeometry(.015,.015,.256),0xc9caca,0,0,0).rotation.z=1.571
  slab(axle,0x424853,0,.023,0,.082,.041,.082)
  for(const k of [-1,1]){
   const w=group(axle,k*.116,0,0)
   mesh(w,new T.CylinderGeometry(.043,.043,.047,18),0xffba4b,0,0,0).rotation.z=1.571
   mesh(w,new T.CylinderGeometry(.022,.022,.049,14),0x434653,0,0,0).rotation.z=1.571
   slab(w,0xe06b24,k*.024,.028,0,.006,.014,.01,.002)
   wheels.push(w)
  }
 }
 const tools=document.createElement('div')
 tools.className='gestures'
 const acts={bike:tr('Sepeda (Q)','Bicycle (Q)'),cycleBell:tr('Bel (K)','Bell (K)'),board:'Skateboard (B)',wave:tr('Lambaikan tangan','Wave'),sit:tr('Duduk','Sit')}
 tools.innerHTML=Object.entries(acts).map(([k,title])=>'<button title="'+title+'" aria-label="'+title+'" data-emote="'+k+'">'+symbol(k)+'</button>').join('')
 hud.append(tools)
 let skate=false,sitting=0,seat=null,mount=0,pose='',age=0,carve=0,prev=0,phase=0,still=0,standing=false
 let impulse=0,glide=0,prevSpeed=0
 const board={deck,top,errors:[0,0],push:0,phase:0}
 function park({x,z,yaw},y){
  reset()
  deck.visible=true
  deck.position.set(x,y,z)
  deck.rotation.set(0,yaw,0,'YXZ')
 }
 function reset(){
  sitting=0;seat=null;skate=false;mount=0;pose='';impulse=phase=glide=prevSpeed=0
  tools.querySelector('[data-emote=board]').setAttribute('aria-pressed','false')
 }
 function act(k,player,place){
  if(k==='board'){
   if(seat)return
   skate=!skate;pose=''
   tools.querySelector('[data-emote=board]').setAttribute('aria-pressed',String(skate))
  }else if(k==='sit'&&!skate){seat=seat?null:place||{};standing=false}
  else if(k==='wave')player.greet()
  else if(!seat&&!skate){pose=k;age=0}
 }
 function step(dt,player,yaw,speed,state,move){
  const root=player.root
  still=speed<.03?still+dt:0
  if(move&&seat)seat=null
  sitting=T.MathUtils.damp(sitting,seat?1:0,12,dt)
  mount=T.MathUtils.damp(mount,skate?1:0,16,dt)
  if(seat?.seat){
   const f=T.MathUtils.smoothstep(sitting,.01,.98)
   root.position.x=T.MathUtils.lerp(root.position.x,seat.x-.274,f)
   root.position.z=T.MathUtils.lerp(root.position.z,seat.z,f)
   yaw=-Math.PI/2
  }
  if(sitting>.01){
    state.sit=!!seat;state.groundSit=!seat?.seat
    root.position.y-=(seat?.seat ? -.037 : .505)*sitting
    player.contact.visible=false
  }else player.contact.visible=true
  root.scale.setScalar(1)
  const d=skate&&mount<.26?0:yaw-prev;prev=yaw
  carve=T.MathUtils.damp(carve,T.MathUtils.clamp(Math.atan2(Math.sin(d),Math.cos(d))/dt,-2.6,2.6),8,dt)
  glide=Math.max(0,glide-dt)
  if(!move&&speed<.28)glide=0
  if(skate&&!impulse&&move&&(!glide||(speed-prevSpeed>dt*5&&glide<1.16))){
   impulse=1;phase=0
  }
  if(impulse){
   phase=Math.min(1,phase+dt*(1.25+.035*speed))
   if(phase>=1){impulse=0;phase=0;glide=1.76+.093*speed}
  }
  prevSpeed=speed
  if(skate){
   deck.position.copy(root.position)
   deck.rotation.set(0,yaw,-carve*.023,'YXZ')
   deck.position.y+=.003*Math.abs(carve);board.turn=carve
   deck.visible=true
   wheels.forEach(w=>w.rotation.x+=dt*speed/.043)
   board.phase=phase;board.push=impulse;state.board=board
   state.skate=mount;state.carve=carve;state.kickOff=board.push*Math.sin(phase*Math.PI)**2
  }
  return yaw
 }
 return {act,reset,step,board,park,tools,display(visible){tools.style.display=visible?'':'none'},get skating(){return skate},get seated(){return seat}}
}
