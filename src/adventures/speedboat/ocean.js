import {islandGLSL} from '../../island.js'
import {polarLight} from '../../horizon.js'
import * as T from 'three'
// Height, slopes and foam use the same travelling waves as hull buoyancy.
export function swell(x,z,t,k=1){
 return k*(.31*Math.sin(.32*x+.23*z+t*1.5)+.19*Math.sin(.54*z-.17*x+2.1*t)+.09*Math.sin(x-.7*z+2.6*t))
}
export function sea(scene,coast=false){
 const uniforms={keyAxis:{value:new T.Vector3(-.8,.56,-.25).normalize()},clock:{value:0},amplitude:{value:1},dusk:{value:0},night:{value:0},cloud:{value:0}}
 const mat=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`uniform float clock, amplitude;varying vec3 P;
  void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   float x=p.x,z=p.z,t=clock;
   p.y+=amplitude*(.31*sin(.32*x+.23*z+t*1.5)+.19*sin(.54*z-.17*x+2.1*t)+.09*sin(x-.7*z+2.6*t));
   ${coast?'p.y+=.038*sin(2.35*x-clock*1.36+.32*sin(z*.61))*smoothstep(-37.,-26.,x);':''}
   P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`uniform vec3 keyAxis;uniform float clock,amplitude,dusk,night,cloud;varying vec3 P;
  ${coast?islandGLSL+polarLight:''}
  float hash(vec2 p){return fract(sin(dot(p,vec2(41.23,289.3)))*4258.5);}
  float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
  void main(){
   vec2 q=P.xz;float t=clock;
   ${coast?'if(beach(P.xz)>1.15)discard;':''}
   float d=length(cameraPosition-P);
   vec3 eye=normalize(cameraPosition-P);
   vec3 N=normalize(cross(dFdx(P),dFdy(P)));if(N.y<0.)N=-N;
   vec2 s=vec2(n(q*vec2(1.7,3.)+t*.75),n(q.yx*2.-t*.64))-.5;
   N=normalize(N+vec3(s.x,0.,s.y)*.235);
   float f=pow(1.-max(0.,dot(eye,N)),3.);
   vec3 light=${coast?'keyAxis':'normalize(vec3(-.8,.56-dusk*.32,-.25))'};
   float spec=pow(max(0.,dot(reflect(-eye,N),light)),68.);
   vec3 sky=mix(vec3(.45,.78,.98),vec3(1.,.47,.18),dusk);
   sky=mix(sky,vec3(.035,.065,.16),night);
   float shallow=${coast?'smoothstep(-14.,-.16,beach(P.xz))':'smoothstep(.18,.68,P.y/amplitude+.16*s.x)'};
   vec3 c=mix(vec3(.002,.061,.192),vec3(.012,.61,.545),shallow);
   c=mix(c,sky,f*.83)*(.81+.33*N.y-.65*night);
   float foam=smoothstep(.31,.62,(P.y+.083)/max(amplitude,.15)+.18*s.y);
   ${coast?`
   float shore=-beach(P.xz);
   float line=shore+.16*sin(t*1.36)+s.y*.19;
   float roll=fract((shore+t*.64+.12*sin((P.z+P.x)*1.6)+.19*s.x)/3.65);
   foam=(1.-smoothstep(.04,.4,abs(line+.02)))*(.72+.46*s.x)+smoothstep(.8,.996,roll)*(1.-smoothstep(.996,1.,roll))*(1.-smoothstep(.12,5.8,shore))*(.56+s.y);
   vec3 mirror=reflect(-eye,N);
   vec3 aurora=curtains(mirror,t);
   c=mix(vec3(.003,.029,.087),vec3(.009,.327,.299),shallow)*(.85-.69*night);
   float daylight=(1.-smoothstep(.03,.88,dusk))*(1.-night);
   vec3 reef=mix(vec3(.005,.115,.31),vec3(.006,.516,.568),smoothstep(-19.,-3.,-shore));
   reef=mix(reef,vec3(.163,.764,.624),1.-smoothstep(.15,3.85,shore));
   c=mix(c,reef,daylight);
   vec3 twilight=mix(vec3(.165,.519,.89),vec3(.42,.205,.145),dusk);
   twilight=mix(twilight,vec3(.018,.041,.086)+aurora*.75,night);
   c=mix(c,twilight,.075+.66*f);
   vec2 bearing=normalize(-eye.xz+vec2(.0001));
   float angle=length(bearing-normalize(keyAxis.xz+vec2(.0001)));
   float glint=exp(-angle*15.)*(.155+1.72*smoothstep(-.07,.21,s.y+s.x*.47));
   float sunPath=1.-smoothstep(.23,.78,keyAxis.y);
   float micro=n(q*vec2(4.5,11.)-vec2(.13,t*1.28));
   float caustic=pow(max(0.,1.-5.*abs(micro+s.x*.35-.52)),3.);
   float flecks=smoothstep(.63,.89,micro+s.y*.37);
   float sparkle=pow(max(0.,dot(mirror,keyAxis)),168.);
   vec3 beam=mix(mix(vec3(1.2,1.09,.86),vec3(1.88,.75,.219),dusk),vec3(.25,.54,.96),night);
   c+=beam*(glint*sunPath*(1.-.64*night)+sparkle*(.55+2.2*flecks))*smoothstep(.03,.92,shore);
   c+=vec3(.064,.194,.125)*shallow*(.33+.085*caustic)*smoothstep(.2,2.,shore)*(1.-night);
   c+=vec3(.115,.23,.185)*caustic*(1.-smoothstep(1.,5.,shore))*(1.-night);
   c+=vec3(.012,.044,.079)*night*shallow;
   float crest=smoothstep(.62,.88,micro+.17*s.y);
   c+=vec3(.88,1.,1.12)*daylight*(crest*pow(max(.0,1.-angle*.49),9.)*.46 + .125*caustic*shallow);
   foam*=.64+.53*micro;
   sky=twilight;
   `:''}
   c=mix(c,vec3(.87,.97,1.)*(1.-.72*night),clamp(foam,0.,.96));
   c+=${coast?'.165*(1.-.85*night)':'1.7'}*spec*mix(vec3(1.,.93,.77),sky,.55);
   c=mix(c,sky,smoothstep(52.,158.,d)*.8);
   c=mix(c,sky*.84,smoothstep(39.,88.,d));
   ${coast?'c+=sky*(.095*micro-.048)*smoothstep(33.,63.,d)*(1.-smoothstep(69.,115.,d));':''}
   gl_FragColor=vec4(c*(1.-.57*cloud),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const geo=new T.PlaneGeometry(coast?338:360,coast?420:360,coast?175:290,coast?152:290)
 geo.rotateX(-Math.PI/2)
 const ocean=new T.Mesh(geo,mat)
 if(coast)ocean.position.set(7,-.112,12)
 scene.add(ocean)
 const islands=new T.Group()
 scene.add(islands)
 for(const [x,z,size] of (coast?[]:[[57,106,18],[-95,72,24],[115,-85,17],[0,3,13],[-144,-50,10]])){
  for(let j=-3;j<=3;j++){
   const h=size*(1-Math.abs(j)*.19)*(.94+.21*Math.cos(j*4))
   const hill=new T.Mesh(new T.IcosahedronGeometry(1,3),new T.MeshStandardMaterial({color:j%2?0x457965:0x325c54,flatShading:true}))
   const pos=hill.geometry.attributes.position
   for(let l=0;l<pos.count;l++){
    const a=pos.getX(l),b=pos.getY(l),c=pos.getZ(l)
    const ridge=.09*Math.sin(9*a+6*c)*Math.cos(13*c-2*b)+.042*Math.sin(26*a+15*b)
    pos.setXYZ(l,a*(1-.56*b+ridge),b*(1+ridge),c*(1-.56*b+ridge))
   }
   hill.geometry.computeVertexNormals()
   hill.position.set(x+j*size*.65,-h*.14,z+Math.sin(j)*size*.38)
   hill.scale.set(size,h,size*.98);islands.add(hill)
  }
 }
 return (t,period,k=.17,cloud=0,light)=>{
  uniforms.clock.value=t;uniforms.amplitude.value=k;uniforms.cloud.value=cloud
  if(light){if(light.keyAxis)uniforms.keyAxis.value.copy(light.keyAxis);uniforms.dusk.value=light.dusk;uniforms.night.value=T.MathUtils.smoothstep(light.night,.22,1);return}
  for(const [u,p] of [['dusk','evening'],['night','night']])uniforms[u].value+=(+(period===p)-uniforms[u].value)*(coast?.054:1)
 }
}
