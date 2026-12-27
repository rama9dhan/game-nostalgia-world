import * as T from 'three'

export const polarLight=`
vec3 curtains(vec3 v,float clock){
 float h=max(v.y,.002),t=clock*.093;
 vec2 q=normalize(v.xz+vec2(.0001));
 float a=q.x*3.5+q.y*4.7;
 float curve=.162+.054*sin(2.86*a+t)+.022*sin(5.25*a-t*.67);
 float y=h-curve;
 float rays=.55+.28*sin(a*73.+sin(a*8.+t)*5.+.77*t)+.17*sin(a*169.-t*2.);
 float sheet=smoothstep(-.038,.008,y)*exp(-max(y,0.)*(8.+rays*7.));
 vec3 col=mix(vec3(.014,.53,.38),vec3(.062,.38,.66),.5+.46*sin(a*1.7+.85*t));
 col=mix(col,vec3(.38,.078,.61),smoothstep(.012,.145,y)*.93);
 float secondary=exp(-abs(y+.06+.05*sin(a*3.+t))*26.);
 return (col*sheet*(.45+.83*rays)+secondary*vec3(.105,.044,.154))*(.76+.21*cos(a-t))*smoothstep(.013,.087,h);
}`
export function horizon(){
 const uniforms={uNight:{value:0},uMix:{value:0},uClouds:{value:new T.Vector3()},uTint:{value:new T.Color()}}
 const sky=new T.Mesh(new T.SphereGeometry(129,52,30),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 viewDir;
  void main(){viewDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 viewDir; uniform float uNight,uMix;uniform vec3 uClouds,uTint;
  ${polarLight}
  float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  void main(){
   vec3 v=normalize(viewDir);
   float t=uClouds.y,h=max(v.y,0.),moon=smoothstep(.24,.995,uNight);
   vec3 sun=normalize(vec3(-1.,mix(.49,.094,uMix),-.23));
   float radius=distance(v,sun);
   vec3 zenith=mix(vec3(.057,.348,.844),vec3(.097,.142,.334),uMix);
   vec3 band=mix(vec3(.49,.784,1.),vec3(.914,.267,.154),uMix);
   vec3 edge=mix(vec3(.96,1.05,1.21),vec3(1.22,.472,.189),uMix);
   vec3 color=mix(mix(edge,band,smoothstep(0.,.21,h)),zenith,smoothstep(.07,.66,h));
   color+=vec3(1.2,.498,.095)*exp(-radius*4.35)*uMix;
   vec2 p=v.xz/max(.064,h+.073)*vec2(1.7,5.)+t*.011;
   float w=.5*noise(p)+.26*noise(p*2.3)+.15*noise(p*4.8)+.09*noise(p*9.7);
   float silk=smoothstep(.39,.74,w)*smoothstep(.01,.18,h);
   color=mix(color,mix(vec3(1.34,1.44,1.47),vec3(1.74,.68,.46),uMix),silk*.56);
   color*=mix(vec3(1.),uTint,.18);
   color+=vec3(1.,.67,.31)*(.032/(radius+.014)+8.*(1.-smoothstep(.035,.037,radius)));
   vec3 dark=mix(vec3(.035,.067,.14),vec3(.004,.009,.036),smoothstep(0.,.42,h));
   vec2 star=v.xz/(v.y+1.22)*335.;
   float s=hash(floor(star));
   float light=smoothstep(.963,1.,s)*(1.-smoothstep(.026,.22,length(fract(star)-.5)));
   dark+=vec3(.75,.91,1.)*light*(.76+.24*sin(t*1.4+s*1673.))*smoothstep(.007,.12,h);
   dark+=curtains(v,t);
   color=mix(color,dark,moon);
   color=mix(color,vec3(.22,.295,.395)*(.47+w)*mix(1.,.2,moon),uClouds.x)+uClouds.z*.47;
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-101
 return {sky,uniforms}
}

// Blend already-filtered radiance in linear HDR. No PMREM rebuild during play.
export function blendProbes(renderer,probes){
 const dst=probes[0].clone()
 dst.texture.mapping=T.CubeUVReflectionMapping
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={a:{value:probes[0].texture},b:{value:probes[1].texture},c:{value:probes[2].texture},k:{value:new T.Vector2()}}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D a,b,c; uniform vec2 k;void main(){gl_FragColor=mix(mix(texture2D(a,v),texture2D(b,v),k.x),texture2D(c,v),k.y);}'
 }))
 quad.frustumCulled=false;scene.add(quad)
 let last=-1
 return {update(e,n){
  const mark=e+2*n
  if(Math.abs(mark-last)>.001){
   last=mark;uniforms.k.value.set(e,n)
   const previous=renderer.getRenderTarget()
   renderer.setRenderTarget(dst);renderer.render(scene,cam);renderer.setRenderTarget(previous)
  }
  return dst.texture
 },dispose(){dst.dispose();quad.material.dispose();quad.geometry.dispose()}}
}
