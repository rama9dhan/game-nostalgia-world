import * as T from 'three'
// Diffuse color is rendered in linear light. Draw graphite in display space.
export function paperPass(renderer, tour) {
  const rt = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) })
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    picture: { value: rt.texture },
    depthTex: { value: rt.depthTexture },
    px: { value: new T.Vector2() },
    rush: { value: 0 },
    quality: { value: 1 },
  }
  const mat = new T.ShaderMaterial({
    defines: tour ? { SUNSET: 1 } : {},
    uniforms,
    vertexShader: `
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,
    fragmentShader: `
 varying vec2 v;
 uniform sampler2D picture,depthTex;
 uniform vec2 px;
 uniform float rush,quality;
 float noise(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float line(float a,float width){return 1.-smoothstep(width,width+.18,abs(fract(a)-.5));}
 void main(){
   vec2 p=gl_FragCoord.xy;
   float fiber=noise(floor(p)), scratch=noise(floor(vec2(p.x*.25,p.y+p.x*.43)));
   vec2 h=px*vec2(1.,0.)*(.85+.5*scratch);
   vec3 col=texture2D(picture,v).rgb;
   vec3 dx=texture2D(picture,v+h).rgb-texture2D(picture,v-h).rgb;
   vec3 dy=texture2D(picture,v+h.yx).rgb-texture2D(picture,v-h.yx).rgb;
   float d=1.-texture2D(depthTex,v).r;
   float dz=abs(texture2D(depthTex,v+h).r-texture2D(depthTex,v-h).r)+abs(texture2D(depthTex,v+h.yx).r-texture2D(depthTex,v-h.yx).r);
   float edge=.38*smoothstep(.13,1.1,length(dx)+length(dy))+.5*smoothstep(.06,.45,dz/(d+.00052));
   col=linearToOutputTexel(vec4(col,1.)).rgb;
   #ifdef SUNSET
   col=mix(col,vec3(.125,.063,.16),edge*.77);
   col=mix(col,vec3(1.,.50,.24),.045);
   col+=.025*(fiber-.5);
   #else
   float light=dot(col,vec3(.3,.58,.12));
   float strokes=line((p.x+p.y*.76+fiber)*.164,.05)+line((p.x*.62-p.y+scratch)*.134,.036);
   col=mix(col,vec3(.13,.112,.18),edge*(.65+.35*fiber));
   col-=strokes*(.021+.10*pow(1.-light,2.))*(quality>.5?1.:.57);
   col+=.073*(fiber-.42)+.054*(scratch-.45);
   col+=.029*max(line(p.x/34.,.003),line(p.y/34.,.003))*vec3(-1.,-.48,.28);
   #endif
   if(rush>0.){
     vec2 q=v-vec2(.5,.56);
     float rays=noise(vec2(floor(atan(q.y,q.x)*118.),7.));
     col+=rush*step(.87,rays)*smoothstep(.32,.63,length(q))*vec3(.39,.43,.47);
   }
   gl_FragColor=vec4(col*.959+vec3(.044,.041,.038),1.);
 }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  scene.add(quad)
  return {
    resize(w, h, q) {
      rt.setSize(w, h)
      uniforms.px.value.set(1 / w, 1 / h)
      uniforms.quality.value = q
    },
    draw(world, camera, rush) {
      uniforms.rush.value = rush
      renderer.setRenderTarget(rt)
      renderer.render(world, camera)
      renderer.setRenderTarget(null)
      renderer.render(scene, cam)
    },
    dispose() {
      rt.dispose()
      mat.dispose()
      quad.geometry.dispose()
    },
  }
}
