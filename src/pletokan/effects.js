import * as T from 'three'
import {canvasMap} from './aula.js'
const pi=Math.PI,palette=[0xff6257,0x60f4ef,0xffd431,0xfc7ac6]
function ruler(){
 const map=canvasMap(1024,512,(c,w,h)=>{
  c.fillStyle='#29bff352';c.fillRect(0,0,w,h)
  c.lineWidth=1;c.strokeStyle='#a3efff68'
  for(let i=0;i<33;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);c.stroke()}
  for(let i=0;i<16;i++){c.beginPath();c.moveTo(0,i*32);c.lineTo(w,i*32);c.stroke()}
  c.shadowColor='#0ae0ff';c.shadowBlur=12;c.lineWidth=9;c.strokeStyle='#c3ffff'
  c.beginPath();c.roundRect(7,7,w-14,h-14,29);c.stroke()
  c.font='bold 26px Arial';c.textAlign='center';c.fillStyle='#e7ffff'
  for(let j=0;j<=150;j++){
   const x=39+j*6.27,len=j%10===0?47:j%5===0?32:18
   c.fillRect(x,6,j%10?2:4,len);c.fillRect(x,h-6-len,2,len)
   if(j%10===0){c.fillText(j/10,x,85);c.fillText(j/10,x,h-61)}
  }
  c.font='bold 24px Arial';c.fillText('cm',w-55,127)
 })
 const mat=new T.ShaderMaterial({
  uniforms:{grid:{value:map},hit:{value:new T.Vector3()},team:{value:new T.Color()},alpha:{value:1}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform sampler2D grid;uniform vec3 hit,team;uniform float alpha;
   void main(){
    vec4 ink=texture2D(grid,v);float len=length((v-hit.xy)*vec2(1.7,1.));
    float ring=(1.-smoothstep(.004,.03,abs(len-(1.-hit.z)*.7)))*hit.z;
    vec3 col=mix(team,vec3(1.),ink.r*.84);
    gl_FragColor=vec4(col+ring*1.4,alpha*min(1.,ink.a+ring));
    #include <colorspace_fragment>
   }`,side:T.DoubleSide,transparent:true,depthWrite:false
 })
 const obj=new T.Mesh(new T.PlaneGeometry(5.7,3.36),mat)
 return {obj,paint(w){
  obj.position.copy(w.p)
  obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(w.r,w.up,w.n.clone().negate()))
  const u=mat.uniforms
  u.team.value.setHex(w.owner.team?0xff8c60:0x29cffe)
  u.alpha.value=Math.min(1,w.life*3,(4.36-w.life)*6)
  u.hit.value.set(.5+w.spark.dot(w.r)/5.7,.5+w.spark.dot(w.up)/3.36,w.flash/.36)
 }}
}
function tornado(){
 const obj=new T.Group(),items=54,d=new T.Object3D()
 const page=canvasMap(160,196,(c,w,h)=>{
  c.fillStyle='#fff7df';c.fillRect(0,0,w,h)
  c.fillStyle='#879eaf'
  for(let j=30;j<h;j+=13)c.fillRect(0,j,w,1.6)
  c.fillStyle='#d87465';c.fillRect(25,0,2,h)
  for(let j=15;j<h;j+=20){c.beginPath();c.arc(7,j,3.5,0,pi*2);c.fillStyle='#796a5c';c.fill()}
 })
 const notes=new T.InstancedMesh(new T.PlaneGeometry(.47,.58,2,2),new T.MeshBasicMaterial({map:page,side:T.DoubleSide}),items)
 const bands=new T.InstancedMesh(new T.TorusGeometry(.21,.021,5,19),new T.MeshBasicMaterial(),items)
 for(let i=0;i<items;i++)bands.setColorAt(i,new T.Color(palette[i%4]))
 notes.frustumCulled=bands.frustumCulled=false;obj.add(notes,bands)
 const ribbons=new T.Group();obj.add(ribbons)
 const cloth=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color()}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform vec3 tint;void main(){float a=sin(v.y*3.14159);gl_FragColor=vec4(tint,a*a*.73*(1.-v.x)*smoothstep(0.,.1,v.x));}`})
 for(let i=0;i<19;i++){
  const geo=new T.PlaneGeometry(1,1,65,6),p=geo.attributes.position
  for(let j=0;j<p.count;j++){
   const u=p.getX(j)+.5,h=(i+u*4)/23,r=.163+Math.pow(h,1.55)*2.83
   const theta=u*5.48+i*4.21
   p.setXYZ(j,r*Math.cos(theta),-.01+6.48*h+p.getY(j)*(i%3?.152:.47),r*Math.sin(theta))
  }
  ribbons.add(new T.Mesh(geo,cloth))
 }
 return {obj,paint(s){
  const t=s.age
  obj.position.copy(s.p);obj.position.y=T.MathUtils.clamp(s.p.y-2.55,.03,6.02)
  cloth.uniforms.tint.value.setHex(s.owner.team?0xffcf91:0xbef9ff)
  obj.scale.setScalar(Math.min(1,t*4,s.life*2.8))
  ribbons.rotation.y=t*6.74
  for(let i=0;i<items*2;i++){
   const h=(i*.317+t*(.28+(i%5)*.042))%1
   const angle=i*2.4-t*(6.73+i%4*.61)
   const r=.27+h*h*2.43+(i%4)*.251
   d.position.set(Math.cos(angle)*r,h*6.5,Math.sin(angle)*r)
   d.rotation.set(t*3+i,angle*1.5,t*2.4+i)
   d.scale.setScalar(Math.min(1,h*7,(1-h)*7)*(.66+(i%6)*.097))
   d.updateMatrix()
   ;(i<items?notes:bands).setMatrixAt(i%items,d.matrix)
  }
  notes.instanceMatrix.needsUpdate=bands.instanceMatrix.needsUpdate=true
 }}
}

export function effects(scene,glow){
 const walls=[],storms=[],orbs=[]
 function tonic(){
  const obj=new T.Group(),bottle=new T.Group()
  obj.add(bottle)
  const gold=new T.MeshBasicMaterial({color:0xffac24,toneMapped:false})
  const white=new T.MeshBasicMaterial({color:0xfffed0,toneMapped:false})
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffb22c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  halo.scale.setScalar(2.2)
  obj.add(halo)
  bottle.add(new T.Mesh(new T.OctahedronGeometry(.39,2),gold))
  for(let i=0;i<2;i++)for(const s of [-1,1]){
   const cross=new T.Mesh(new T.BoxGeometry(.39,.103,.066),white)
   cross.position.z=.36*s;cross.rotation.z=i*pi/2;bottle.add(cross)
  }
  const base=new T.Mesh(new T.TorusGeometry(.57,.026,6,32),gold)
  base.rotation.x=pi/2;base.position.y=-1.26;obj.add(base)
  return {obj,paint(m){
   obj.position.copy(m.p);obj.visible=!m.wait
   bottle.rotation.y=clock*1.9;bottle.position.y=.135*Math.sin(clock*3)
   halo.position.y=bottle.position.y
  }}
 }
 let clock=0
 const offset22=new T.Vector3(),d=new T.Object3D(),axis=new T.Vector3(0,0,1)
 const pool=(geometry,n,opts={})=>{
  const m=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(opts),n)
  m.frustumCulled=false;scene.add(m)
  return m
 }
 const ring=pool(new T.TorusGeometry(.084,.021,6,17),150)
 const pellet=pool(new T.IcosahedronGeometry(.076,1),150)
 const trail=pool(new T.PlaneGeometry(1,1).rotateY(pi/2),150,{side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.9})
 const line=pool(new T.BoxGeometry(1,1,1),150,{transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending})
 const motes=pool(new T.BoxGeometry(.029,.029,1),390)
 const sparks=Array.from({length:390},()=>({p:new T.Vector3(),v:new T.Vector3(),color:new T.Color(),life:0}))
 const lights=Array.from({length:26},()=>{
  const g=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  scene.add(g);g.visible=false;return g
 })
 let head=0,index=0
 function burst(p,k=0){
  const color=[0xffaf45,0x76faff,0xff6a23,0xe2faff,0xffffff][k]
  const g=lights[index++%lights.length]
  g.material.color.setHex(color);g.material.opacity=.98;g.position.copy(p);g.visible=true
  g.scale.setScalar(k===2?4:1.25)
  for(let i=0;i<(k===2?42:k===4?5:13);i++){
   const a=sparks[head++%sparks.length]
   a.p.copy(p);a.v.randomDirection().multiplyScalar(1+Math.random()*(k===2?10:5))
   a.color.setHex(i%2?color:0xfffacc);a.life=.11+Math.random()*(k===2?.47:.17)
  }
 }
 function sync(list,data,make){
  while(list.length<data.length){const o=make();list.push(o);scene.add(o.obj)}
  list.forEach((o,i)=>{o.obj.visible=i<data.length;if(o.obj.visible)o.paint(data[i])})
 }
 const color=new T.Color()
 function put(mesh){
  const i=mesh.count++
  d.updateMatrix();mesh.setMatrixAt(i,d.matrix);mesh.setColorAt(i,color)
 }
 const batches=[ring,pellet,trail,line,motes]
 return {burst,step(sim,dt){
  clock+=dt;sync(orbs,sim.pickups||[],tonic)
  sync(walls,sim.walls,ruler);sync(storms,sim.storms,tornado)
  for(const m of batches)m.count=0
  for(const a of sim.units||[]){
   if(a.dead||!a.dash)continue
   const v=a.dashDir
   d.quaternion.setFromUnitVectors(axis,v)
   for(let j=0;j<9;j++){
    const len=.4+(1+Math.sin(j*26.3+sim.time*19))*.9
    d.position.copy(a.p)
    const off=offset22.set(.53*Math.sin(j*.698),.53*Math.cos(j*.698),-len*.5).applyQuaternion(d.quaternion)
    d.position.add(off)
    d.scale.set(.015,.018,len);color.setHex(palette[j%4]);put(line)
   }
  }
  for(const b of sim.shots){
   d.position.copy(b.p);d.quaternion.setFromUnitVectors(axis,b.v)
   color.setHex(b.kind?0xfff7c9:palette[b.color])
   d.scale.set(1,1,1)
   if(!b.kind){
    d.rotateY(pi/2);d.scale.set(2.86,.79,1);put(ring)
    d.quaternion.setFromUnitVectors(axis,b.v)
   }else put(pellet)
   d.position.addScaledVector(b.v,-.66)
   d.scale.set(.034,.034,1.36);put(line);d.scale.set(1.42,.07,1);put(trail)
  }
  for(const g of lights)if(g.visible){g.material.opacity*=Math.exp(-dt*12);if(g.material.opacity<.02)g.visible=false}
  for(const a of sparks)if(a.life>0){
   a.life-=dt;a.v.y-=dt*7;a.p.addScaledVector(a.v,dt);d.position.copy(a.p)
   d.quaternion.setFromUnitVectors(axis,a.v.clone().normalize());color.copy(a.color)
   d.scale.set(1,1,Math.max(.02,a.life*.84));put(motes)
  }
  for(const m of batches){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 },reset(){for(const a of sparks)a.life=0;for(const g of lights)g.visible=false}}
}
