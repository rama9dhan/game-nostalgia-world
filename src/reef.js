import * as T from 'three'
import {group,ball,pole,bake} from './art.js'
import {beach} from './island.js'

const {sin,cos,PI,hypot}=Math
const tau=PI*2
const seabed=(x,z)=>-8.46+.212*sin(x*.7+z*.19)+.112*cos(z*1.45)+.05*sin(z*3+x*1.4)
const ripples=`
float caustic(vec2 p,float time){
 vec2 a=p*3.;
 a+=.44*sin(a.yx*1.4+time*.81)+.46*cos(a.xy*1.9-time*.48);
 float v=abs(sin(a.x+time*.32)+cos(a.y-time*.54)+.53*sin(a.y*.64-a.x*.61+time));
 return pow(max(0.,1.-v),9.);
}`

// Reuse one geometry per species. Fish local +X is the nose and +Y is up.
function shape(type){
 const g=group(new T.Group())
 const oval=(c,x,y,z,w,h,d,k=8)=>ball(g,c,x,y,z,w,h,d,k)
 const rod=(c,u,v,w=.05)=>pole(g,c,u,v,w,.72,5)
 if(type<6){
  const height=[.46,.545,.735,.878,.691,.352][type]
  const tail=[0xff620e,0xffde13,0xffdd00,0x292831,0xfdd419,0x49cdf0][type]
  const body=oval(0xffffff,0,0,0,1,height,.29,16)
  body.userData.body=true
  const tint=type===0?0xff7622:type===1?0x1938aa:tail
  for(const s of [-1,1]){
   oval(tail,-.511,s*.065,0,.323,.142,.061).rotation.z=-s*.51
   oval(0x192032,.284,height*.152,s*.112,.088,.09,.032)
   oval(0xe7ffff,.304,height*.185,s*.13,.025,.023,.009,5)
   oval(tint,.018,-.061,s*.142,.249,.074,.115).rotation.y=s*.53
   oval(tint,-.112,s*height*.431,0,.56,.145,.057).rotation.z=s*.152
  }
  if(type===3){
   for(let j=0;j<8;j++){
    const p=t=>[.098-.11*t,.365+.41*(1-Math.exp(-t*.48))+.087*sin(t*.57),0]
    rod(0xfff6d9,p(j),p(j+1),.046-j*.004)
   }
  }
  if(type===2||type===3||type===4)oval(type===3?0x292332:tail,.43,-.04,0,.25,.09,.071)
  const item=bake(g,false)
  const variation=new T.InstancedBufferAttribute(new Float32Array(type===5?135:14),1)
  item.geometry.setAttribute('patternId',variation)
  // The first ellipsoid is a separate pigment region.
  const a=item.geometry.attributes.position
  const mask=new Float32Array(a.count)
  mask.fill(1,0,body.geometry.attributes.position.count)
  item.geometry.setAttribute('skin',new T.BufferAttribute(mask,1))
  return item.geometry
 }
 if(type===6){
  oval(0xccc176,0,-.044,0,1.08,.24,.84,14)
  oval(0x466141,0,.049,0,1.12,.42,.88,14)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const x=i*.193,z=j*.16,k=1-(x/.538)**2-(z/.43)**2
    if(k<.09)continue
    oval((i+j)%2?0x9da044:0x888434,x,.056+.184*Math.sqrt(k),z,.207,.058,.183,6)
  }
  oval(0xb7ba65,.586,.022,0,.403,.247,.246,12)
  for(const s of [-1,1]){
    oval(0x132532,.659,.054,s*.109,.053,.051,.028)
    oval(0x80994a,.186,-.04,s*.521,.23,.09,.74,12).rotation.y=-s*.72
    oval(0x749350,-.441,-.075,s*.322,.356,.095,.197).rotation.y=s*.6
  }
 }else if(type===7){
   oval(0x91a571,0,.16,0,1,.82,.86,11)
 }else if(type===8||type===10){
   const fan=type===10
   for(let i=0;i<(fan?8:6);i++){
    let p=[0,0,0]
    for(let j=1;j<=3;j++){
      const u=i*2.4,v=fan?(i-3.5)*.067:cos(u)*.121,w=fan?.019*cos(i):.121*sin(u)
      const q=[j*v+.037*sin(i*j),j*(.198+.064*cos(7*i)),j*w]
      rod(0xffb599,p,q,fan?.039:.092-j*.011)
      rod(0xffefdc,q,[q[0]+.124*cos(i+j),q[1]+.162,q[2]+(fan?.017:.095*sin(j))],fan?.025:.057)
      p=q
    }
   }
 }else if(type===9){
   for(let i=0;i<4;i++){
    const x=sin(i*4)*.243,z=cos(i*4)*.297,y=.17+.138*i
    rod(0xa97649,[0,0,0],[x,y,z],.135)
    oval(0xfff1ce,x,y,z,.94,.09,.79,9)
    oval(0xd59948,x,y+.031,z,.86,.083,.72,9)
   }
 }else if(type===11){
   for(let i=0;i<5;i++)rod(0xff731f,[0,.025,0],[.28*sin(i*tau/5),.067,.28*cos(i*tau/5)],.114)
   oval(0xffc134,0,.063,0,.181,.063,.181,6)
 }else if(type===12){
   for(let i=-4;i<=4;i++)oval(i%2?0xffeaca:0xcfb994,i*.078,.162,0,.122,.355+.066*cos(i*2),.48).rotation.z=-i*.136
   oval(0x47dbcf,0,.289,0,.78,.135,.31)
 }else if(type===13){
   for(let i=0;i<6;i++)oval(0x39b585,.08*cos(i*2.4),.43,.106*sin(i*2.4),.114,1+.42*cos(i),.062,6).rotation.z=sin(i)*.48
 }else if(type===14){
   for(let i=0;i<15;i++){
    const x=.243*sin(i*2.4),z=.244*cos(i*2.4),p=[x,.36+.142*cos(i),z]
    rod(0xff8f9f,[x*.45,0,z*.45],p,.054)
    oval(0xffefbe,...p,.065,.065,.065,5)
   }
 }else{
   oval(0x658687,0,.12,0,1.76,.862,1.46,6)
 }
 return bake(g,false).geometry
}
const patterns=[[0,0,0,0],[0,2,0,2],[0,3,0,4],[0,1,2,0],[1,3,4,0],[5,3,4,1,5,3]]
const pigments=[
 'mix(vec3(.01),mix(vec3(1.,.159,.01),vec3(1.),step(.67,abs(sin(10.*x+1.5*y)))),step(.064,abs(abs(sin(10.*x+1.5*y))-.67)))',
 'mix(vec3(.012,.121,1.),vec3(.006,.008,.035),max(step(.097,y-.15*x),1.-smoothstep(.049,.069,length(vec2(x+.12,y*1.27+.072)))))',
 'vec3(1.,.79,.005)',
 'mix(mix(vec3(1.),vec3(1.,.71,.012),step(.17,-x)),vec3(.011,.013,.025),step(.49,cos(x*14.+y*1.66+2.6)))',
 'mix(mix(vec3(1.,.65,.014),vec3(1.),step(-.54,cos(x*32.+y*13.))),vec3(.017,.019,.024),step(.23,x)*(1.-step(.37,x)))',
 'mix(vec3(.31,.85,.92),vec3(.017,.29,.67),smoothstep(-.13,.12,y))',
]
function habitat(type,clock){
 const mat=new T.MeshLambertMaterial({vertexColors:type!==16,color:type===16?0xedd397:0xffffff,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'reef'+type
 mat.onBeforeCompile=s=>{
   s.uniforms.reefTime=clock
   const fish=type<6
   const motion=fish?`
      float phase=reefTime*8.+instanceMatrix[3].x*.43;
      transformed.z+=sin(phase+position.x*4.)*(.012+.126*smoothstep(.03,.63,-position.x));
      transformed.y+=.034*sin(phase*1.53)*smoothstep(.12,.2,abs(position.z));`:
    type===6?`transformed.y+=.29*sin(reefTime*2.+position.x*2.4)*smoothstep(.32,.72,abs(position.z));`:
    [10,13,14].includes(type)?`transformed.x+=.18*position.y*sin(reefTime*1.49+position.y*2.2+instanceMatrix[3].z+position.x*2.);`:''
   const decl='varying vec3 reefP,localP; varying float coat,variant; uniform float reefTime;\n'
   s.vertexShader=decl+(fish?'attribute float skin,patternId;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   ${motion}
   coat=${fish?'skin':'0.'};variant=${fish?'patternId':'0.'}; localP=position;
   vec4 world=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    world=instanceMatrix*world;
   #endif
   reefP=(modelMatrix*world).xyz;`)
   if(fish)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.29,.134,.16);\n#include <opaque_fragment>')
   s.fragmentShader=decl+ripples+"\n"+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float x=localP.x,y=localP.y;
    ${fish?`if(coat>.5){
       vec3 ink=${pigments[type]};
       float u=x+.059*sin(y*7.);
       float v=y+.039*sin(x*10.);
       if(variant>.5&&variant<1.5){
         // Angelfish: dark pinstripes edge the gold and ivory bands.
         float b=cos(u*30.+.17*sin(30.*v));
         ink=mix(vec3(.003,.012,.047),vec3(1.48,.38,.003),smoothstep(-.08,.14,b));
         ink=mix(ink,vec3(.89,1.,1.),1.-smoothstep(-.56,-.36,b));
         ink=mix(ink,vec3(.004,.067,1.48),smoothstep(.154,.25,abs(y)-.18*x));
       }else if(variant>1.5&&variant<2.5){
         // Mandarin whorls with a cobalt border.
         float whorl=sin(31.*v+2.4*cos(19.*u))+sin(22.*u+3.*v);
         ink=mix(vec3(.003,.037,.67),vec3(.008,1.06,.82),smoothstep(.06,.59,whorl));
         ink=mix(ink,vec3(1.55,.152,.002),1.-smoothstep(-.57,-.31,whorl));
       }else if(variant>2.5&&variant<3.5){
         ink=mix(vec3(1.2,.018,.28),vec3(1.6,.39,.037),smoothstep(-.13,.21,y+.21*x));
         ink=mix(ink,vec3(.46,.014,.96),smoothstep(.215,.35,-x));
         ink+=vec3(.52,.4,.94)*(1.-smoothstep(.0,.022,abs(v-.05)))*smoothstep(.01,.31,x);
       }else if(variant>3.5&&variant<4.5){
         ink=mix(vec3(.45,.006,1.),vec3(1.33,.72,.005),1.-smoothstep(-.17,.05,x+.06*sin(y*20.)));
       }else if(variant>4.5){
         ink=mix(vec3(.001,.054,.53),vec3(.004,.93,1.14),smoothstep(-.09,.09,y));
         ink+=vec3(.64,.52,.30)*(1.-smoothstep(.0,.028,abs(v)));
       }
       float scale=sin(x*99.+cos(y*92.))*cos(y*92.);
       diffuseColor.rgb=ink*(.89+.19*smoothstep(-.14,.18,y)+.039*scale);
     }else if(variant>.5&&diffuseColor.r+diffuseColor.g+diffuseColor.b>.12&&min(diffuseColor.r,diffuseColor.g)<.59){
       diffuseColor.rgb=mix(diffuseColor.rgb,variant<1.5?vec3(.017,.08,1.):variant<2.5?vec3(.0,.8,.76):variant<3.5?vec3(1.,.11,.16):variant<4.5?vec3(1.,.71,.04):vec3(.04,.38,1.),.84);
     }`:''}
    ${type===7?'diffuseColor.rgb*=.52+.48*smoothstep(-.37,.45,sin(x*43.+sin(y*41.+localP.z*17.)*2.+localP.z*30.));':''}
    ${type===16?'diffuseColor.rgb*=.81+.074*sin(reefP.z*31.+3.*sin(reefP.x*1.88))+.12*fract(946.57*sin(dot(floor(reefP.xz*260.),vec2(21.71,7.26))));':''}
    float shine=caustic(reefP.xz+reefP.y*.225,reefTime);
    diffuseColor.rgb*=vec3(1.05,1.04,1.08)+vec3(1.46,1.91,1.42)*shine;`)
 }
 return mat
}
export function makeReef(){
 const scene=new T.Scene(),clock={value:0},dummy=new T.Object3D()
 scene.background=new T.Color(0x046588)
 scene.fog=new T.FogExp2(0x046588,.069)
 const sky=new T.HemisphereLight(0xe7ffff,0x4b9fb6,1.68)
 const sun=new T.DirectionalLight(0xfff2d5,2.37);sun.position.set(-6,12,4)
 scene.add(sky,sun)
 const stats={fish:0,turtles:3,coral:0}
 const floor=new T.Mesh(new T.PlaneGeometry(156,150,148,144).rotateX(-PI/2),habitat(16,clock))
 const a=floor.geometry.attributes.position
 for(let i=0;i<a.count;i++)a.setY(i,seabed(a.getX(i),a.getZ(i)))
 floor.geometry.computeVertexNormals();floor.position.z=0
 scene.add(floor)
 const roof=new T.Mesh(new T.PlaneGeometry(214,214).rotateX(PI/2),new T.ShaderMaterial({
  uniforms:{clock},side:T.DoubleSide,
  vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform float clock;
   ${ripples}
   void main(){
     vec3 v=normalize(p-cameraPosition);
     float light=caustic(p.xz*1.45,clock);
     float wave=.47+.25*sin(p.x*2.37+sin(2.42*p.z+clock))+.22*sin(p.z*5.-clock*1.5);
     float windowMask=smoothstep(.52,.807,v.y+.24*wave);
     vec3 ocean=mix(vec3(.004,.204,.35),vec3(.074,.638,.76),wave);
     vec3 sky=mix(vec3(.28,.795,1.15),vec3(1.8),smoothstep(.36,.85,wave));
     vec3 colour=mix(ocean,sky,windowMask)+light*.48;
     colour+=vec3(.86,1.,.95)*pow(max(0.,dot(v,normalize(vec3(-.48,.83,-.31)))),31.);
     gl_FragColor=vec4(mix(vec3(.001,.13,.246),colour,smoothstep(.025,.38,v.y)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }))
 scene.add(roof)
 const meshes=Array.from({length:16},(_,type)=>{
   const mesh=new T.InstancedMesh(shape(type),habitat(type,clock),type===5?135:type===6?3:type<6?14:380)
   mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);return mesh
 })
 function put(type,x,y,z,size,yaw=0,tilt=0,col=0xffffff){
    const mesh=meshes[type]
    if(mesh.count>=mesh.instanceMatrix.count)return
    dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,tilt,'YXZ')
    dummy.scale.setScalar(size);dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count,dummy.matrix)
    if(type>=7)mesh.setColorAt(mesh.count,new T.Color(col))
    mesh.count++
 }
 let seed=229
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 // Bake diffuse contact shadows into the sand once, shared by all clusters.
 const occlusion=document.createElement('canvas')
 occlusion.width=occlusion.height=768
 const ctx=occlusion.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,768,768)
 ctx.scale(768/156,768/150);ctx.translate(78,75)
 const beds=[],palette=[0xff4946,0xff84a8,0xae70ec,0xffd04c,0xf06933,0xffcb97]
 for(let x=-64;x<75;x+=2.8)for(let z=-51;z<73;z+=2.8){
   const X=x+rand()*2.5,Z=z+rand()*2.5
   const b=beach(X,Z)
   if(b>4||b< -33)continue
   const y=seabed(X,Z),k=.71+1.47*rand(),col=palette[Math.floor(rand()*palette.length)]
   const cluster=[[15,X,y-.16,Z,k,rand()*tau,0]]
   for(let j=0;j<10;j++){
     const u=rand()*tau,r=rand()*1.27
     const a=X+r*cos(u),c=Z+r*sin(u),type=[8,9,10,7,13,11,12,13,14,8][j]
     const h=seabed(a,c)+Math.max(0,.37*k-r*.55)
     cluster.push([type,a,h,c,(.61+rand()*.77)*Math.min(1.32,k),u,0,[7,8,10,14].includes(type)?(j===9?palette[j%5]:col):0xffffff])
   }
   const shade=ctx.createRadialGradient(X,Z,0,X,Z,1.28+k*.61)
   shade.addColorStop(0,'rgba(15,57,75,.82)')
   shade.addColorStop(.51,'rgba(45,80,94,.39)')
   shade.addColorStop(1,'rgba(45,80,94,0)')
   ctx.fillStyle=shade;ctx.fillRect(X-3,Z-3,6,6)
   beds.push(cluster)
 }
 // A small reusable window into a deterministic reef, stable across dives.
 floor.material.map=new T.CanvasTexture(occlusion)
 const view=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere()
 function inFrame(x,y,z,r){
   bounds.center.set(x,y,z);bounds.radius=r
   return view.intersectsSphere(bounds)
 }
 let cx=Infinity,cz=Infinity,lastQuality
 const nearby=[]
 function populate(x,z,quality){
   if(hypot(cx-x,cz-z)>.91||quality!==lastQuality){
     cx=x;cz=z;lastQuality=quality
     nearby.length=0
     const radius=quality==='low'?12.5:17.4
     for(const c of beds)if((x-c[0][1])**2+(z-c[0][3])**2<radius**2)nearby.push(c)
   }
   for(let i=7;i<16;i++)meshes[i].count=0
   for(const cluster of nearby)if(inFrame(cluster[0][1],-7.7,cluster[0][3],3.65))
    for(const part of cluster)put(...part)
   stats.coral=0
   for(let i=7;i<16;i++){
    const m=meshes[i];stats.coral+=m.count;m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
 }
 const plankton=new T.BufferGeometry(),bits=[]
 for(let i=0;i<580;i++)bits.push(rand()*28-14,-rand()*9,rand()*28-14)
 plankton.setAttribute('position',new T.Float32BufferAttribute(bits,3))
 const specks=new T.Points(plankton,new T.PointsMaterial({size:.029,color:0xcfffff,depthWrite:false,transparent:true,opacity:.43}))
 scene.add(specks)
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshPhongMaterial({color:0x97f4ff,transparent:true,opacity:.31,depthWrite:false,specular:0xffffff,shininess:12}),32)
 bubbles.frustumCulled=false;scene.add(bubbles)
 const trail=Array.from({length:32},()=>new T.Vector3())
 const shafts=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;void main(){float a=pow(sin(q.x*3.14159),3.)*smoothstep(.06,.92,q.y);gl_FragColor=vec4(.59,.91,1.,a*.124);}`
 }),27)
 shafts.frustumCulled=false;scene.add(shafts)
 let homeX,homeZ,previous=-20
 function draw(renderer,cam,hero,t,x,z,quality,night){
  clock.value=t
  sky.intensity=1.74-.55*night;sun.intensity=2.26-1.26*night
  cam.updateMatrixWorld()
  view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  populate(x,z,quality)
  roof.position.set(x,.042,z)
  specks.position.set(x,.19*sin(t),z)
  if(homeX===undefined||t-previous>1||hypot(homeX-x,homeZ-z)>14){
   homeX=x;homeZ=z
   for(const p of trail)p.set(x,2,z)
  }
  for(let type=0;type<=6;type++){
    const m=meshes[type];m.count=0
    const pigment=m.geometry.attributes.patternId
    const count=type===6?3:type===5?(quality==='low'?50:125):12
    for(let j=0;j<count;j++){
      const school=type===5?Math.floor(j/24):j%4
      const id=type*17+school*5
      const a=t*(type===6?.154:.376)+id*.77+.172*(j%6)
      const r=(type===6?5.56:1.72)+.29*sin(id)+.13*(j%7)
      const width=23
      const wrap=v=>T.MathUtils.euclideanModulo(v+width*.5,width)-width*.5
      let u=wrap(homeX-x+6.2*sin(id*2.9)+r*sin(a)+.51*sin(j*49)),v=wrap(homeZ-z+6.25*cos(id*.44)+r*cos(a)+.74*cos(j*17))
      const y=.36*sin(type*1.68+j*1.27)+(type===6?-3.79:type===5?-2.63:type===0?-5.79:-4.46)+1.1*sin(id*3)+.38*sin(j*7.36+t*.62)+.28*cos(a*1.66)
      if(type===0&&j%4===0){
        u=wrap(homeX-x-1.24+1.57*cos(a)+.44*sin(j))
        v=wrap(homeZ-z-1.5-1.67*sin(a)+.27*cos(j))
      }
      const d=Math.max(.03,hypot(u,v,y-hero.root.position.y-.71))
      const avoid=1+1.2*(1-T.MathUtils.smoothstep(d,.12,2.33))/d
      const size=type===6?1.16:type===5?.18+.081*cos(j):.393+.078*cos(j*22)+.047*type
      if(!inFrame(x+u*avoid,y,z+v*avoid,size))continue
      if(pigment){
       // Stable markings stay with the animal even when the instance buffer is compacted.
       pigment.setX(m.count,patterns[type][school])
      }
      put(type,x+u*avoid,y,z+v*avoid,size,a+(type===0&&j%4===0?PI/2:0),.09*sin(j+t*.86))
    }
    if(pigment)pigment.needsUpdate=true
    m.instanceMatrix.needsUpdate=true
  }
  stats.fish=quality==='low'?110:185
  stats.visibleFish=meshes.slice(0,6).reduce((n,m)=>n+m.count,0)
  const mouth=hero.joints.Head.bone.localToWorld(hero.joints.Head.eyes.clone())
  const dt=Math.min(.1,Math.max(0,t-previous));previous=t
  bubbles.count=0
  for(let i=0;i<32;i++){
   const p=trail[i]
   if(p.y>0&&(t*1.25+i*.077)%3<.142)p.copy(mouth)
   if(p.y>0)continue
   p.y+=dt*(.67+(i%4)*.161);p.x+=dt*.162*sin(6*t+i)
   dummy.position.copy(p);dummy.scale.setScalar(.014+.006*(i%5));dummy.updateMatrix();bubbles.setMatrixAt(bubbles.count++,dummy.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
  for(let i=0;i<27;i++){
    dummy.position.set(x+10*sin(i*4.27)+.34*sin(t*.42+i),-3.4,z+10*cos(i*4.27))
    dummy.scale.set(.58+1.93*(i%4)/3,12,1)
    dummy.rotation.set(0,Math.atan2(cam.position.x-dummy.position.x,cam.position.z-dummy.position.z),.313+.078*sin(i),'YXZ')
    dummy.updateMatrix();shafts.setMatrixAt(i,dummy.matrix)
  }
  shafts.instanceMatrix.needsUpdate=true
  const parent=hero.root.parent,mask=cam.layers.mask
  renderer.info.reset();scene.add(hero.root);cam.layers.enableAll()
  try{renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,cam)}
  finally{parent.add(hero.root);cam.layers.mask=mask}
 }
 return {draw,stats}
}