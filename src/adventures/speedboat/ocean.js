import * as T from 'three'
// Height, slopes and foam use the same travelling waves as hull buoyancy.
export function swell(x,z,t,k=1){
 return k*(.31*Math.sin(.32*x+.23*z+t*1.5)+.19*Math.sin(.54*z-.17*x+2.1*t)+.09*Math.sin(x-.7*z+2.6*t))
}
export function sea(scene,coast=false){
 const uniforms={clock:{value:0},amplitude:{value:1},dusk:{value:0},night:{value:0},cloud:{value:0}}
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
  fragmentShader:`uniform float clock,amplitude,dusk,night,cloud;varying vec3 P;
  float hash(vec2 p){return fract(sin(dot(p,vec2(41.23,289.3)))*4258.5);}
  float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
  void main(){
   vec2 q=P.xz;float t=clock;
   ${coast?'if(P.x> -25. && P.z<34.)discard;':''}
   float d=length(cameraPosition-P);
   vec3 eye=normalize(cameraPosition-P);
   vec3 N=normalize(cross(dFdx(P),dFdy(P)));if(N.y<0.)N=-N;
   vec2 s=vec2(n(q*vec2(1.7,3.)+t*.75),n(q.yx*2.-t*.64))-.5;
   N=normalize(N+vec3(s.x,0.,s.y)*.235);
   float f=pow(1.-max(0.,dot(eye,N)),3.);
   vec3 light=normalize(vec3(-.8,.56-dusk*.32,-.25));
   float spec=pow(max(0.,dot(reflect(-eye,N),light)),68.);
   vec3 sky=mix(vec3(.45,.78,.98),vec3(1.,.47,.18),dusk);
   sky=mix(sky,vec3(.035,.065,.16),night);
   float shallow=${coast?'smoothstep(-47.,-27.,min(P.x,10.-P.z))':'smoothstep(.18,.68,P.y/amplitude+.16*s.x)'};
   vec3 c=mix(vec3(.002,.061,.192),vec3(.012,.61,.545),shallow);
   c=mix(c,sky,f*.83)*(.81+.33*N.y-.65*night);
   float foam=smoothstep(.31,.62,(P.y+.083)/max(amplitude,.15)+.18*s.y);
   ${coast?'float shore=-P.x-26.61+.39*sin(.48*P.z)+.17*cos(P.z*1.38);float line=shore+.18*sin(t*1.36)+s.y*.12;float roll=fract((shore+t*.76+.14*sin(P.z*1.24)+.16*s.x)/3.8);foam=(1.-smoothstep(.02,.39,abs(line+.08)))*(.8+.3*s.x)+smoothstep(.74,.99,roll)*(1.-smoothstep(.99,1.,roll))*(1.-smoothstep(.2,6.,shore))*(.58+1.24*s.y); c+=vec3(.028,.065,.059)*sin(.93*P.z+3.*s.x)*shallow;':''}
   c=mix(c,vec3(.87,.97,1.)*(1.-.72*night),clamp(foam,0.,.96));
   c+=${coast?'.81':'1.7'}*spec*mix(vec3(1.,.93,.77),sky,.55);
   c=mix(c,sky,smoothstep(52.,158.,d)*.8);
   c=mix(c,sky*.84,smoothstep(39.,88.,d));
   gl_FragColor=vec4(c*(1.-.57*cloud),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const geo=new T.PlaneGeometry(coast?338:360,coast?420:360,coast?175:290,coast?152:290)
 geo.rotateX(-Math.PI/2)
 const ocean=new T.Mesh(geo,mat)
 if(coast)ocean.position.set(-75,-.112,12)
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
 return (t,period,k=.17,cloud=0)=>{
  uniforms.clock.value=t;uniforms.amplitude.value=k;uniforms.cloud.value=cloud
  for(const [u,p] of [['dusk','evening'],['night','night']])uniforms[u].value+=(+(period===p)-uniforms[u].value)*(coast?.054:1)
 }
}
