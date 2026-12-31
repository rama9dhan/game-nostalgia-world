import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {nursery} from './tropical.js'
const scratchColor=new T.Color()
import * as T from 'three'
import {group,ball,pole,bake,shadow} from './art.js'
import {beach} from './island.js'

const {sin,cos,PI,hypot}=Math
const tau=PI*2
import {inlet,rock,seabed} from './shoal.js'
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
  const tint=[0xff7123,0x274dca,0xffe800,0xffdf40,0xffb517,0x43c7db][type]
  // Loft cross-sections from the caudal peduncle to the snout. Keep
  // attachment points on the body so the same wave moves skin and fins.
  function surface(w,h,sample){
   const pos=[],idx=[],rgb=[]
   for(let i=0;i<=w;i++)for(let j=0;j<=h;j++){
    const [x,y,z,col]=sample(i/w,j/h)
    pos.push(x,y,z);rgb.push(...col.toArray())
    const k=i*(h+1)+j,l=k+h+1
    if(i<w&&j<h)idx.push(k,k+1,l,k+1,l+1,l)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   const o=new T.Mesh(geo);o.userData.tint=new T.Color(0xffffff);g.add(o)
   return o
  }
  const profile=u=>Math.pow(Math.max(0,sin(PI*u)),type===0?.69:.81)*(.76+.51*u)
  const body=surface(32,18,(u,v)=>{
    const p=profile(u),a=tau*v,s=type>1&&type<5?.092:.017
    return [u-.5,height*.5*(p+.135*(1-u))*cos(a)-s*u**7,.144*(p+.088*(1-u))*sin(a),new T.Color(0xffffff)]
  })
  function stripe(c,u,v){
   const k=(type===0||type===3)&&v>.78?.086:.79+.19*cos(u*76)+.2*v
   return new T.Color(v>.97?0xffedcf:c).multiplyScalar(k)
  }
  surface(21,6,(u,v)=>{
    const end=.163+.085*Math.pow(Math.abs(u*2-1),1.65)
    return [-.414-end*v,(u-.5)*(.065+v*(type===5?.31:.34)),.019*sin(u*PI*2)*v,stripe(tail,u,v)]
  })
  for(const s of [-1,1]){
   surface(18,5,(u,v)=>{
    let x=.215-u*.584,y=height*.45*profile(x+.5)
    return [x-.16*v,s*(y+(.062+height*.17)*v*(.24+sin(PI*u))),s*.011*v,stripe(type===1?0x1e3480:tint,u,v)]
   })
   surface(10,5,(u,v)=>[.155-.249*v+.022*cos(u*PI),-.018+(u-.61)*(.044+.109*v),s*(.121+.134*v-.086*v*v),stripe(type===1?tail:tint,u,v)])
   const x=type===3?.254:.29,y=height*.126
   oval(0xffcf67,x,y,s*.105,.093,.093,.033,12)
   oval(0x121b35,x+.004,y,s*.117,.075,.077,.026,12)
   oval(0xffffff,x+.014,y+.017,s*.13,.022,.022,.011)
  }
  if(type===3)surface(23,3,(u,v)=>[.067-.83*u+(v-.5)*(.13-.122*u),.36+.46*(1-Math.exp(-u*4))+.11*sin(u*5),.047*sin(u*6),new T.Color(0xfff6d9)])
  oval(type===3?0x282332:tail,.46,type>1&&type<5?-.075:-.019,0,.115,.052,.059)
  const item=bake(g,false)
  const variation=new T.InstancedBufferAttribute(new Float32Array(type===5?135:14),1)
  item.geometry.setAttribute('patternId',variation)
  // The lofted body is a separate pigment region.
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
const wrap=v=>T.MathUtils.euclideanModulo(v+11.5,23)-11.5
const patterns=[[0,0,0,0],[0,2,0,2],[0,3,0,4],[0,1,2,0],[1,3,4,0],[5,3,4,1,5,3]]
const pigments=[
 'mix(vec3(.01),mix(vec3(1.,.159,.01),vec3(1.),step(.67,abs(sin(10.*x+1.5*y)))),step(.064,abs(abs(sin(10.*x+1.5*y))-.67)))',
 'mix(vec3(.014,.12,1.3),vec3(.002,.004,.017),max(step(.146,y+.031*cos(9.*x)),smoothstep(.73,1.,length(vec2(x+.128,y*2.)*4.))*step(.065, y-.012+.24*cos(x*6.))*step(x,.292)))',
 'vec3(1.,.79,.005)',
 'mix(mix(vec3(1.),vec3(1.,.71,.012),step(.17,-x)),vec3(.011,.013,.025),step(.49,cos(x*14.+y*1.66+2.6)))',
 'mix(mix(vec3(1.,.65,.014),vec3(1.),step(-.54,cos(x*32.+y*13.))),vec3(.017,.019,.024),step(.23,x)*(1.-step(.37,x)))',
 'mix(vec3(.31,.85,.92),vec3(.017,.29,.67),smoothstep(-.13,.12,y))',
]
function habitat(type,clock,granite){
 const mat=new T.MeshStandardMaterial({roughness:type<6?.32:type===17?.67:.77,metalness:type<6?.114:.015,vertexColors:type!==16,color:type===16?0xedd397:0xffffff,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'reef'+type
 mat.onBeforeCompile=s=>{
   s.uniforms.reefTime=clock
   if(granite){
    s.uniforms.granite={value:granite}
    s.fragmentShader='uniform sampler2D granite;\n'+s.fragmentShader
   }
   const fish=type<6
   const motion=fish?`
      float phase=reefTime*8.+instanceMatrix[3].x*.43;
      transformed.z+=sin(phase+position.x*4.)*(.012+.126*smoothstep(.03,.63,-position.x));
      transformed.z+=.117*smoothstep(.46,.74,position.y)*sin(phase*.42+position.x*5.);
      transformed.y+=.034*sin(phase*1.53)*smoothstep(.12,.2,abs(position.z));`:
    type===6?`transformed.y+=.29*sin(reefTime*2.+position.x*2.4)*smoothstep(.32,.72,abs(position.z));`:
    [10,13,14].includes(type)?`transformed.x+=.18*position.y*sin(reefTime*1.49+position.y*2.2+instanceMatrix[3].z+position.x*2.);`:''
   if(type<6||type>=7&&type<16){
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       float grooves=sin(localP.x*104.+sin(localP.y*76.)+localP.z*28.);
       float edge=cos(localP.y*138.+grooves*1.84);
       normal=normalize(normal+vec3(grooves,edge,0.)*${fish?'.042':'.087'});
       roughnessFactor=clamp(roughnessFactor+.076*edge,.2,.94);`)
   }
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
       float scale=sin(x*122.+cos(y*127.))*cos(y*127.);
       if(variant<.5){
         ${type===1?`float arch=length(vec2(x+.013,y*1.12-.045));
         float stripe=max(smoothstep(.082,.123,y+.043*cos(8.*x)),(1.-smoothstep(.036,.075,abs(y+.064-.31*x)))*step(x,.071));
         ink=mix(vec3(.008,.101,1.16),vec3(.001,.006,.023),stripe);
         ink=mix(ink,vec3(.015,.19,1.39),1.-smoothstep(.079,.11,arch));`:''}
         ${type===2?`ink=mix(vec3(1.18,.68,.013),vec3(.068,.016,.006),1.-smoothstep(.055,.079,abs(x-.299-.121*y)));
         ink=mix(ink,vec3(.014,.006,.018),1.-smoothstep(.055,.069,length(vec2(x+.232,y-.126))));`:''}
         ink=mix(ink,vec3(1.,.94,.82),.27*smoothstep(.029,.224,-y));
       }
       diffuseColor.rgb=ink*(.89+.19*smoothstep(-.14,.18,y)+.065*scale)+vec3(.2,.28,.36)*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.);
     }else if(variant>.5&&diffuseColor.r+diffuseColor.g+diffuseColor.b>.12&&min(diffuseColor.r,diffuseColor.g)<.59){
       diffuseColor.rgb=mix(diffuseColor.rgb,variant<1.5?vec3(.017,.08,1.):variant<2.5?vec3(.0,.8,.76):variant<3.5?vec3(1.,.11,.16):variant<4.5?vec3(1.,.71,.04):vec3(.04,.38,1.),.84);
     }`:''}
    ${type===7?'diffuseColor.rgb*=.52+.48*smoothstep(-.37,.45,sin(x*43.+sin(y*41.+localP.z*17.)*2.+localP.z*30.));':''}
    ${type===16?'diffuseColor.rgb*=.81+.074*sin(reefP.z*31.+3.*sin(reefP.x*1.88))+.12*fract(946.57*sin(dot(floor(reefP.xz*260.),vec2(21.71,7.26))));':''}
    ${type===17?`
    vec3 relief=localP*.51;
    vec2 cut=vec2(relief.x+relief.z*.53,relief.y+relief.z*.32);
    float P=texture2D(granite,cut).r;
    float Q=texture2D(granite,cut.yx*3.46).r;
    float grit=.55*P+.45*Q;
    float stone=1.-smoothstep(.96,1.73,abs(localP.x+3.4));
    float flecks=smoothstep(.61,.755,Q)-smoothstep(.62,.72,1.-P);
    float wear=clamp(1.02+3.26*(grit-.48)+flecks*.53,.45,1.87);
    float surface=localP.z>1.04&&abs(localP.x)<.52?.41:1.;
    float fibre=sin((atan(localP.x-3.41,localP.z)+.037*P)*115.+4.*grit);
    if(localP.x>2.04)diffuseColor.rgb*=.95+.077*fibre+.11*grit;
    diffuseColor.rgb*=mix(1.,wear,mix(.81,.25,stone)*surface);
    diffuseColor.rgb*=mix(vec3(.66,.72,.82),vec3(1.27,1.18,1.09),smoothstep(.08,1.8,localP.y));
    diffuseColor.rgb+=smoothstep(.08,.27,diffuseColor.b-diffuseColor.r)*smoothstep(.19,.58,diffuseColor.g)*vec3(.06,.41,.51);
    `:''}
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
 const floor=new T.Mesh(new T.PlaneGeometry(156,150,260,250).rotateX(-PI/2),habitat(16,clock))
 const a=floor.geometry.attributes.position
 for(let i=0;i<a.count;i++)a.setY(i,seabed(a.getX(i),a.getZ(i)))
 floor.geometry.computeVertexNormals();floor.position.z=0
 scene.add(floor)
 const mouth=new T.Vector3(),shallows=new T.Color(0x0eaeb2),deep=new T.Color(0x024579)
 const beds=[]
 const granite=new T.TextureLoader().load('/reef-rock.webp')
 granite.wrapS=granite.wrapT=T.RepeatWrapping;granite.anisotropy=4
 const blooms=[]
 const village=inlet(scene,habitat(17,clock,granite),blooms)
 for(let i=0;i<19;i++){
  const X=-35.1+.74*sin(i*1.67),Z=4.5+5.24*cos(i*.694)
  if(i%4===0||Math.abs(Z-4.5)>4.2){
   const bed=[]
   for(let k=0;k<8;k++)bed.push([k%3?14:10,X+.28*cos(k*2.4),seabed(X,Z)-.024,Z+.28*sin(k*2.4),.47+.19*cos(k),k,0,[0xff6583,0xa861cf,0xffbd24][i%3]])
   beds.push(bed)
  }
 }
 const coast=new T.WebGLRenderTarget(512,320),above=new T.PerspectiveCamera()
 const windowUniforms={clock,haze:{value:scene.background},above:{value:coast.texture},viewport:{value:new T.Vector2()},blend:{value:0}}
 let lastCoast=-100
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:windowUniforms,depthTest:false,depthWrite:false,transparent:true,
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D above;uniform vec2 viewport;uniform float blend;
    void main(){
      vec2 uv=gl_FragCoord.xy/viewport;
      gl_FragColor=vec4(texture2D(above,uv).rgb,blend);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }))
 veil.frustumCulled=false;veil.renderOrder=999;scene.add(veil)
 const roof=new T.Mesh(new T.PlaneGeometry(214,214).rotateX(PI/2),new T.ShaderMaterial({
  uniforms:windowUniforms,side:T.DoubleSide,
  vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform float clock;uniform vec3 haze;uniform sampler2D above;uniform vec2 viewport;
   ${ripples}
   void main(){
     vec3 v=normalize(p-cameraPosition);
     float light=caustic(p.xz*1.45,clock);
     float wave=.47+.25*sin(p.x*2.37+sin(2.42*p.z+clock))+.22*sin(p.z*5.-clock*1.5);
     float windowMask=smoothstep(.026,.316,v.y+.078*wave);
     vec3 ocean=mix(vec3(.004,.204,.35),vec3(.074,.638,.76),wave);
     vec2 uv=gl_FragCoord.xy/viewport+vec2(wave-.5,.42-wave)*.026;
     uv.y=clamp(uv.y-.192*(1.-smoothstep(.19,.78,v.y)),.003,.997);
     vec3 sky=texture2D(above,uv).rgb*vec3(.52,.95,1.12)+vec3(.006,.11,.16);
     vec3 colour=mix(ocean,sky,.82*windowMask)+light*.36;
     colour+=vec3(.86,1.,.95)*pow(max(0.,dot(v,normalize(vec3(-.48,.83,-.31)))),31.);
     gl_FragColor=vec4(mix(haze,colour,smoothstep(.015,.267,v.y)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }))
 scene.add(roof)
 const meshes=Array.from({length:16},(_,type)=>{
   const mesh=new T.InstancedMesh(shape(type),habitat(type,clock),type===5?135:type===6?3:type<6?14:380)
   mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);return mesh
 })
 let retired=false
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 stats.detailed=0
 function reefFish(name,index){
  loader.load('/models/'+name+'.glb',asset=>{
   const src=asset.scene.getObjectByProperty('isMesh',true),mesh=meshes[index],geo=src.geometry,mat=src.material
   if(retired){mat.map?.dispose();geo.dispose();mat.dispose();return}
   asset.scene.updateMatrixWorld(true)
   geo.applyMatrix4(src.matrixWorld)
   geo.computeBoundingBox()
   const b=geo.boundingBox,c=b.getCenter(new T.Vector3()),s=1.12/(b.max.x-b.min.x)
   geo.translate(-c.x,-c.y,-c.z);geo.scale(s,s,s)
   if(mat.map)mat.map.anisotropy=8;mat.side=T.DoubleSide;mat.roughness=.31;mat.metalness=.026
   mat.customProgramCacheKey=()=>name+'-tide22'
   mat.onBeforeCompile=shader=>{
    shader.uniforms.clock22=clock
    const header='uniform float clock22; varying vec3 ray22, scale22;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float beat=clock22*9.1+instanceMatrix[3].z*.62+position.x*6.;
     float tail=smoothstep(.016,.52,-position.x);
     transformed.z+=(.009+.137*tail)*sin(beat);
     transformed.y+=.023*sin(beat*1.33)*smoothstep(.081,.163,abs(position.z));
     scale22=position;
     ray22=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
    shader.fragmentShader=header+ripples+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float sun=caustic(ray22.xz+ray22.y*.18,clock22);
     float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.7);
     float glint=.5+.5*sin(scale22.x*139.+sin(scale22.y*173.));
     outgoingLight+=diffuseColor.rgb*(.39+.41*sun+.075*glint)+vec3(.071,.13,.17)*rim;
     #include <opaque_fragment>`)
   }
   mesh.geometry.dispose();mesh.material.dispose()
   mesh.geometry=geo;mesh.material=mat;stats.detailed++
  },undefined,err=>console.warn('Reef fish '+name,err))
 }
 reefFish('ocellaris',0);reefFish('tang',1)
 function put(type,x,y,z,size,yaw=0,tilt=0,col=0xffffff){
    const mesh=meshes[type]
    if(mesh.count>=mesh.instanceMatrix.count)return
    dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,tilt,'YXZ')
    dummy.scale.setScalar(size);dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count,dummy.matrix)
    if(type>=7)mesh.setColorAt(mesh.count,scratchColor.setHex(col))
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
 const palette=[0xff4946,0xff84a8,0xae70ec,0xffd04c,0xf06933,0xffcb97]
 for(let x=-64;x<75;x+=2.8)for(let z=-51;z<73;z+=2.8){
   const X=x+rand()*2.5,Z=z+rand()*2.5
   const b=beach(X,Z)
   if(b>-4.35||b< -33||Math.abs(X+36.5)<4.8&&Math.abs(Z-4.5)<5.75)continue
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
 // Local contact occlusion under the three foundations, baked once.
 for(const Z of [1.15,4.5,7.85]){
   const edge=ctx.createRadialGradient(-36.5,Z,.76,-36.5,Z,2.74)
   edge.addColorStop(0,'rgba(22,41,73,.92)');edge.addColorStop(.47,'rgba(33,44,81,.44)');edge.addColorStop(1,'rgba(35,65,95,0)')
   ctx.fillStyle=edge;ctx.fillRect(-39.5,Z-3,6,6)
 }
 for(let i=0;i<14;i++){
   const z=4.5+(i%2?1:-1)*(1.53+1.44*Math.floor(i/4)),x=-34.26+Math.floor(i/2)%2*1.67+.49*sin(3*i)
   if(Math.abs(z-4.5)>4.54&&x< -34)continue
   const size=.67+.41*(.5+.5*sin(17.15*i))
   blooms.push([x,seabed(x,z)-.107,z,size,1.56+.74*sin(i*2.4),[0xffda9e,0xffbbee,0xabedff,0xffffff][i%4],'fore'])
   const contact=ctx.createRadialGradient(x,z,0,x,z,size*.84)
   contact.addColorStop(0,'rgba(15,47,63,.88)');contact.addColorStop(1,'rgba(36,62,80,0)')
   ctx.fillStyle=contact;ctx.fillRect(x-1,z-1,2,2)
 }
 const gardens=nursery(scene,'coral',blooms)
 floor.material.map=new T.CanvasTexture(occlusion)
 const shade=new T.Color()
 const stamp=shadow(scene,0,0,1)
 stamp.removeFromParent()
 const shadows=new T.InstancedMesh(stamp.geometry,stamp.material.clone(),196)
 shadows.frustumCulled=false;shadows.material.opacity=.56
 shadows.material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.a*=vColor.r;')
 }
 scene.add(shadows)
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
   fragmentShader:`varying vec2 q;void main(){float a=pow(sin(q.x*3.14159),3.)*smoothstep(.06,.92,q.y);gl_FragColor=vec4(.59,.91,1.,a*.152);}`
 }),27)
 shafts.frustumCulled=false;scene.add(shafts)
 let homeX,homeZ,previous=-20
 function draw(renderer,cam,hero,t,x,z,quality,night,world,depth,adaptive){
  const fade=1-T.MathUtils.smoothstep(depth,.15,1.67)
  windowUniforms.blend.value=fade
  veil.visible=fade>.001
  renderer.getDrawingBufferSize(windowUniforms.viewport.value)
  const w=Math.round((quality==='low'?416:704)*adaptive),h=Math.min(900,Math.round(w/cam.aspect))
  if(w!==coast.width||h!==coast.height){coast.setSize(w,h);lastCoast=-100}
  village.visible=x< -15&&Math.abs(z-4.5)<22
  scene.background.copy(shallows).lerp(deep,T.MathUtils.smoothstep(-cam.position.y,0,7)).multiplyScalar(1-.42*night)
  scene.fog.color.copy(scene.background)
  scene.fog.density=.095-.035*T.MathUtils.smoothstep(depth,.14,5.2)+.012*night
  stats.depth=depth;stats.scale=adaptive;stats.shore=w
  clock.value=t
  sky.intensity=1.74-.55*night;sun.intensity=2.26-1.26*night
  cam.updateMatrixWorld()
  view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  gardens.update(t,night);stats.fans=gardens.count
  populate(x,z,quality)
  roof.position.set(x,.042,z)
  specks.position.set(x,.19*sin(t),z)
  if(homeX===undefined||t-previous>1||hypot(homeX-x,homeZ-z)>14){
   homeX=x;homeZ=z
   for(const p of trail)p.set(x,2,z)
  }
  shadows.count=0
  for(let type=0;type<=6;type++){
    const m=meshes[type];m.count=0
    const pigment=m.geometry.attributes.patternId
    const count=type===6?3:type===5?(quality==='low'?50:125):12
    for(let j=0;j<count;j++){
      const school=type===5?Math.floor(j/24):j%4
      const id=type*17+school*5
      const a=t*(type===6?.154:.376)+id*.77+.172*(j%6)
      const r=(type===6?5.56:1.72)+.29*sin(id)+.13*(j%7)
      
      let u=wrap(homeX-x+6.2*sin(id*2.9)+r*sin(a)+.51*sin(j*49)),v=wrap(homeZ-z+6.25*cos(id*.44)+r*cos(a)+.74*cos(j*17))
      const y=.36*sin(type*1.68+j*1.27)+(type===6?-3.79:type===5?-2.63:type===0?-5.79:-4.46)+1.1*sin(id*3)+.38*sin(j*7.36+t*.62)+.28*cos(a*1.66)
      if(type===0&&j%4===0){
        u=wrap(homeX-x-1.24+1.57*cos(a)+.44*sin(j))
        v=wrap(homeZ-z-1.5-1.67*sin(a)+.27*cos(j))
      }
      const d=Math.max(.03,hypot(u,v,y-hero.root.position.y-.71))
      const avoid=1+1.2*(1-T.MathUtils.smoothstep(d,.12,2.33))/d
      const size=type===6?1.16:type===5?.18+.081*cos(j):.393+.078*cos(j*22)+.047*type
      const X=x+u*avoid,Z=z+v*avoid
      if(!inFrame(X,y,Z,size)||y<seabed(X,Z)+size*.48||rock(X,Z,y))continue
      const scale=T.MathUtils.smoothstep(y-seabed(X,Z),size*.48,size*1.17)*(1-T.MathUtils.smoothstep(Math.max(Math.abs(u),Math.abs(v)),9.52,11.42))
      const floorY=seabed(X,Z),gap=y-floorY,fade=1-T.MathUtils.smoothstep(gap,.32,4.77)
      if(fade>.02&&beach(X,Z)<-5.87){
        const radius=size*(1.46+.28*gap)
        dummy.position.set(X,floorY+.095,Z)
        dummy.rotation.set(-PI/2,a,0,'YXZ')
        dummy.scale.set(radius,radius*(type===6?.84:.48),1)
        dummy.updateMatrix()
        shadows.setColorAt(shadows.count,shade.setScalar(fade))
        shadows.setMatrixAt(shadows.count++,dummy.matrix)
      }
      if(pigment){
       // Stable markings stay with the animal even when the instance buffer is compacted.
       pigment.setX(m.count,patterns[type][school])
      }
      put(type,x+u*avoid,y,z+v*avoid,size*scale,a+(type===0&&j%4===0?PI/2:0),.09*sin(j+t*.86))
    }
    if(pigment)pigment.needsUpdate=true
    m.instanceMatrix.needsUpdate=true
  }
  shadows.instanceMatrix.needsUpdate=true
  if(shadows.instanceColor)shadows.instanceColor.needsUpdate=true
  stats.fish=quality==='low'?110:185
  stats.visibleFish=meshes.slice(0,6).reduce((n,m)=>n+m.count,0)
  hero.joints.Head.bone.localToWorld(mouth.copy(hero.joints.Head.eyes))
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
  renderer.info.reset();cam.layers.enableAll()
  try{
   // Only refresh the refracted view when the surface is in view, or at the waterline.
   if(fade>0||t-lastCoast>1||t-lastCoast>.14&&(cam.matrixWorld.elements[6]<.49||cam.position.y> -2)){
    above.copy(cam);above.position.y=Math.max(.58,cam.position.y+.57+fade*.94)
    if(!fade)scene.add(hero.root)
    renderer.setRenderTarget(coast);renderer.clear();renderer.render(world,above)
    lastCoast=t
   }
   if(hero.root.parent!==scene)scene.add(hero.root)
   renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,cam)
  }
  finally{if(hero.root.parent!==parent)parent.add(hero.root);cam.layers.mask=mask;renderer.setRenderTarget(null)}
 }
 return {draw,stats,dispose(){retired=true;for(const m of meshes){m.material.map?.dispose();m.material.dispose();m.geometry.dispose();m.dispose()}gardens.dispose();coast.dispose();granite.dispose()}}
}