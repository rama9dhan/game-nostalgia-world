import * as T from 'three'
// Circular history in world space. Each sample carries a wake crest and scattered motes.
export function wake(parent,level){
 const max=48,trail=Array.from({length:max},()=>({t:-10})),dummy=new T.Object3D()
 const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    uniforms:{uNight:{value:0}},
  vertexShader:`attribute float age;varying float vAge;varying vec2 p;
   void main(){vAge=age;p=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uNight; varying float vAge;varying vec2 p;
   float hash(vec2 v){return fract(sin(dot(v,vec2(12.71,31.18)))*43758.5);}
   void main(){
    float r=length(p),a=atan(p.y,p.x)+vAge*3.;
    float fold=r+.042*sin(8.*a+r*11.)+.023*cos(a*17.);
    float rings=pow(.5+.5*cos(24.*fold-vAge*8.),9.);
    float k=(1.-smoothstep(.6,.97,r))*(1.-vAge)*(1.-vAge);
    vec2 q=p*13.;
    float grain=hash(floor(q));
  float fleck=length(fract(q)-.5);
  float dust=(1.-smoothstep(.015,.31+.15*uNight,fleck))*step(.58,grain);
  float shine=.031+.117*rings+.85*dust+.13*(1.-smoothstep(.11,.6,fleck))*step(.63,grain);
  vec3 light=mix(vec3(.008,.56,1.),vec3(.12,.99,1.),min(1.,dust*.91+rings*.16));
  gl_FragColor=vec4(light,k*shine*(.82+1.29*uNight));
   }`})
 const ring=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,max)
 const age=new T.InstancedBufferAttribute(new Float32Array(max),1)
 ring.geometry.setAttribute('age',age);ring.renderOrder=7;ring.frustumCulled=false
 parent.add(ring)
 let cursor=0,last=-10,x0=0,z0=0
 return (t,x,z,yaw,night,amount,stroke)=>{
  ring.count=0
  mat.uniforms.uNight.value=night
  if(amount>0&&t-last>.078&&Math.hypot(x-x0,z-z0)>.064){
   for(const side of [-1,1]){
    const d=side*(.237+.153*Math.sin(stroke*2))
    const p=trail[cursor++%max]
    p.x=x+Math.cos(yaw)*d;p.z=z-Math.sin(yaw)*d;p.t=t;p.yaw=yaw;p.side=side;p.size=amount
   }
   x0=x;z0=z;last=t
  }
  for(const p of trail){
   const u=(t-p.t)/2.52
   if(u<0||u>=1)continue
   const a=p.x+.62*p.side*u*Math.cos(p.yaw),b=p.z-.62*p.side*u*Math.sin(p.yaw)
   dummy.position.set(a,level(a,b,t)+.069,b)
   dummy.rotation.set(-Math.PI/2,0,p.side*3*u+p.yaw)
   dummy.scale.setScalar((.22+u*.61)*p.size*(1+.19*night))
   dummy.updateMatrix();age.setX(ring.count,u);ring.setMatrixAt(ring.count++,dummy.matrix)
  }
  ring.visible=ring.count>0
  if(ring.visible)age.needsUpdate=ring.instanceMatrix.needsUpdate=true
  return ring.count
 }
}
