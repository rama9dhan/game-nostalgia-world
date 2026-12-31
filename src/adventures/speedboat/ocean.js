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
  // Two warped interference grids refract over the sand, fading before
  // their frequency would exceed the projected pixel footprint.
  float causticBand(vec2 p,float time){
    p+=.29*sin(p.yx*1.43+vec2(time,-time))+.133*sin(2.51*p+time);
    float r=cos(p.x*2.41+sin(p.y+time))+sin(p.y*2.23+sin(p.x-time))+.45*sin(p.x+p.y);
    return 1.-smoothstep(.014,.19,abs(r));
  }
  void main(){
   vec2 q=P.xz;float t=clock;
  ${coast?'float shore=-beach(q); if(shore< -1.15)discard;':''}
   float d=length(cameraPosition-P);
   vec3 eye=normalize(cameraPosition-P);
  float fine=1.-smoothstep(7.,36.,d);
  vec2 drift=vec2(.64,-.36)*t;
  vec2 s=vec2(n(q*vec2(.71,1.14)+drift),n(q.yx*vec2(.82,1.44)-drift*.73))-.5;
  vec2 w=mat2(.866,-.5,.5,.866)*q;
  vec2 crossFlow=vec2(n(w*vec2(3.76,1.84)+s-t*.51),n(w.yx*vec2(2.51,4.95)-s+t*.63))-.5;
  float micro=n(w*vec2(7.82,13.16)+crossFlow*.53+drift.yx);
  float surface=amplitude;
  vec3 phase=vec3(.32*q.x+.23*q.y+t*1.5,.54*q.y-.17*q.x+2.1*t,q.x-.7*q.y+2.6*t);
  vec3 grad=cos(phase)*vec3(.31,.19,.09)*surface;
  vec2 slope=vec2(dot(grad,vec3(.32,-.17,1.)),dot(grad,vec3(.23,.54,-.7)));
  slope+=(s*.24+crossFlow*(.057+.152*fine)+vec2(.088,-.115)*(micro-.5)*fine)*(1.-.71*smoothstep(23.,92.,d));
  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
  float f=.025+.975*pow(1.-clamp(dot(eye,N),0.,1.),4.7);
  vec3 light=${coast?'normalize(keyAxis)':'normalize(vec3(-.8,.56-dusk*.32,-.25))'};
  float spec=pow(max(0.,dot(reflect(-eye,N),light)),72.);
   vec3 sky=mix(vec3(.45,.78,.98),vec3(1.,.47,.18),dusk);
   sky=mix(sky,vec3(.035,.065,.16),night);
  float depth=${coast?'max(0.,shore+1.49*s.x+.67*s.y)':'max(0.,6.5-16.*(P.y/max(.1,amplitude)+.14*s.x))'};
  float shallow=1.-smoothstep(2.,19.,depth);
   vec3 c=mix(vec3(.002,.061,.192),vec3(.012,.61,.545),shallow);
   c=mix(c,sky,f*.83)*(.81+.33*N.y-.65*night);
   float foam=smoothstep(.31,.62,(P.y+.083)/max(amplitude,.15)+.18*s.y);
  vec3 mirror=reflect(-eye,N);
  float closeup=1.-smoothstep(9.,31.,d);
  float lagoon=1.-smoothstep(.24,5.72,depth);
  float reefs=n(q*.27+vec2(.13,-.19)*s);
 vec3 ocean=mix(vec3(.002,.040,.176),vec3(.002,.154,.368),shallow);
  ocean=mix(ocean,mix(vec3(.004,.294,.236),vec3(.008,.51,.472),reefs),shallow*shallow);
 ocean=mix(ocean,vec3(.047,.649,.616)+vec3(.28,.135,.028)*reefs,lagoon);
  vec2 bed=q*1.45-slope*(2.12+depth*.09)+s*.53;
  float net=causticBand(bed,t*.65)*.69+causticBand(bed.yx*1.57+2.,-t*.47)*.31;
  ocean+=vec3(.286,.40,.244)*net*closeup*shallow*(.48+.52*lagoon);
  ocean*=.91+.105*reefs+.13*dot(light,N);
  vec3 sunset=vec3(.096,.293,.349)+lagoon*vec3(.102,.217,.121);
  c=mix(ocean,sunset+.16*ocean,dusk*.74);
  c=mix(c,vec3(.002,.014,.063)+ocean*vec3(.015,.092,.181),night);
  float edge=pow(1.-clamp(mirror.y,0.,1.),3.);
  vec3 horizon=mix(vec3(.401,.768,.975),vec3(1.,.459,.211),dusk);
  horizon=mix(horizon,vec3(.043,.103,.22),night);
  sky=mix(mix(vec3(.049,.329,.735),vec3(.207,.126,.287),dusk),vec3(.013,.027,.102),night);
  sky=mix(sky,horizon,edge);
  ${coast?`
    if(night>.025)sky+=curtains(mirror,t)*(.73*night);
 float line=wash25(q,shore,t)+s.y*.24+crossFlow.x*.147;
 float surge=shore+.24*s.x+.22*crossFlow.y+.14*sin(q.x+q.y);
 float crest=abs(fract((surge+t*.72)/3.75)-.5)*3.75;
 float bubbles=n(w*17.5+crossFlow*2.5+drift);
 float lace=abs(micro*.69+.34*bubbles+.14*s.y-.536);
 float froth=1.-smoothstep(.012,.092+.075*reefs,lace);
 float sheet=(1.-smoothstep(.04,.8+.38*micro,abs(line-.12)))*(.12+.73*froth+.13*bubbles);
 foam=sheet+.66*(1.-smoothstep(.01,.082+.078*micro,abs(line)));
 foam+=smoothstep(.32,.95,bubbles+.17*crossFlow.x)*(1.-smoothstep(.02,.38,crest))*(1.-smoothstep(.39,5.6,shore));
 vec3 bedSand=mix(vec3(.64,.417,.21),vec3(.36,.34,.191),.28+.6*micro);
 c=mix(c,bedSand*(1.-night*.89),.64*(1.-smoothstep(-.31,1.72,line)));
  `:'foam*=smoothstep(.34,.76,micro);'}
 c=mix(c,sky,clamp(f*.79+.032,.0,.875));
  vec3 beam=mix(mix(vec3(1.18,1.09,.81),vec3(1.97,.78,.198),dusk),vec3(.231,.58,1.),night);
  float alignment=max(.0,dot(mirror,light));
  float path=length(normalize(-eye.xz+.00001)-normalize(light.xz+.00001));
  float glints=exp(-13.*path)*(1.-smoothstep(.19,.80,light.y))*smoothstep(-.13,.55,s.y+crossFlow.x*.86+micro-.31);
  c+=beam*(.21*spec+pow(alignment,348.)*(.62+micro*3.21)+1.32*glints)*(1.-night*.57);
  c=mix(c,mix(vec3(.87,.97,1.),horizon,.24)*(1.-.72*night),clamp(foam,0.,.938));
  float oceanRange=length(cameraPosition.xz-q);
  float aerial=smoothstep(9.,49.,cameraPosition.y);
 vec3 offshore=mix(mix(vec3(.008,.142,.344),vec3(.093,.188,.305),dusk),vec3(.005,.029,.090),night);
 vec3 veil=mix(horizon*.76,offshore,smoothstep(2.,39.,cameraPosition.y));
 c=mix(c,veil,smoothstep(mix(70.,121.,aerial),mix(215.,326.,aerial),oceanRange));
   gl_FragColor=vec4(c*(1.-.57*cloud),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const geo=new T.PlaneGeometry(coast?338:360,coast?420:360,coast?175:290,coast?152:290)
 geo.rotateX(-Math.PI/2)
 if(coast){
   // Spread only the offshore rings, keeping near-shore density for the surf.
   const p=geo.attributes.position
   const spread=v=>v+Math.sign(v)*Math.pow(Math.max(0,Math.abs(v)-89),2)*.042
   for(let i=0;i<p.count;i++)p.setXYZ(i,spread(p.getX(i)),0,spread(p.getZ(i)))
 }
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
