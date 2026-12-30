import * as T from 'three'
// Circular history in world space. Each sample carries a wake crest and scattered motes.
export function wake(parent,level){
 const max=48,trail=Array.from({length:max},()=>({t:-10})),dummy=new T.Object3D()
 const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
  vertexShader:`attribute float age;varying float vAge;varying vec2 p;
   void main(){vAge=age;p=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float vAge;varying vec2 p;
   float hash(vec2 v){return fract(sin(dot(v,vec2(12.71,31.18)))*43758.5);}
   void main(){
    float r=length(p),a=atan(p.y,p.x)+vAge*3.;
    float fold=r+.042*sin(8.*a+r*11.)+.023*cos(a*17.);
    float rings=pow(.5+.5*cos(24.*fold-vAge*8.),9.);
    float k=(1.-smoothstep(.6,.97,r))*(1.-vAge)*(1.-vAge);
    vec2 q=p*13.;
    float grain=hash(floor(q));
    float dust=(1.-smoothstep(.0,.38,length(fract(q)-.5)))*step(.61,grain);
    float shine=.041+.22*rings+.82*dust;
    gl_FragColor=vec4(mix(vec3(.003,.43,1.),vec3(.17,1.,.86),rings+dust*.61),k*shine);
   }`})
 const ring=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,max)
 const age=new T.InstancedBufferAttribute(new Float32Array(max),1)
 ring.geometry.setAttribute('age',age);ring.renderOrder=7;ring.frustumCulled=false
 parent.add(ring)
 let cursor=0,last=-10,x0=0,z0=0
 return (t,x,z,yaw,night,amount,stroke)=>{
  ring.count=0
  if(night>.45&&amount>0&&t-last>.078&&Math.hypot(x-x0,z-z0)>.064){
   for(const side of [-1,1]){
    const d=side*(.237+.153*Math.sin(stroke*2))
    const p=trail[cursor++%max]
    p.x=x+Math.cos(yaw)*d;p.z=z-Math.sin(yaw)*d;p.t=t;p.yaw=yaw;p.side=side;p.size=amount
   }
   x0=x;z0=z;last=t
  }
  if(night>.45)for(const p of trail){
   const u=(t-p.t)/2.52
   if(u<0||u>=1)continue
   const a=p.x+.62*p.side*u*Math.cos(p.yaw),b=p.z-.62*p.side*u*Math.sin(p.yaw)
   dummy.position.set(a,level(a,b,t)+.069,b)
   dummy.rotation.set(-Math.PI/2,0,p.side*3*u+p.yaw)
   dummy.scale.setScalar((.24+u*.69)*p.size)
   dummy.updateMatrix();age.setX(ring.count,u);ring.setMatrixAt(ring.count++,dummy.matrix)
  }
  ring.visible=ring.count>0
  if(ring.visible)age.needsUpdate=ring.instanceMatrix.needsUpdate=true
  return ring.count
 }
}