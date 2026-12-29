import * as T from 'three'

// Tone-map after bloom so headlamps retain their colour. The fallback
// render target is RGBA8 on devices with no filterable float buffer.
export function paperPass(renderer, tour) {
  const gl=renderer.getContext()
  const hdr=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')
  const rt = new T.WebGLRenderTarget(1, 1, {
    type:hdr&&!navigator.maxTouchPoints?T.HalfFloatType:T.UnsignedByteType,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  })
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    picture: { value: rt.texture },
    px: { value: new T.Vector2() },
    rush: { value: 0 },
    quality: { value: 1 },
    sunUv: { value: new T.Vector2(0.5, 0.72) },
    sunGlare: { value: 0.25 },
    warmth: { value: tour ? 0.26 : 0.08 },
    night: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 v;
      void main() {
        v = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 v;
      uniform sampler2D picture;
      uniform vec2 px, sunUv;
      uniform float rush, quality, sunGlare, warmth, night;

      vec3 acesFilm(vec3 x) {
        const float a = 2.51;
        const float b = 0.03;
        const float c = 2.43;
        const float d = 0.59;
        const float e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      void main() {
        vec2 uv = v;
        vec2 q = uv - vec2(0.5, 0.52);
        float dist = length(q);

        // Subtle radial chromatic speed-rush during high speed / boost
        vec3 col;
        if (rush > 0.01) {
          vec2 shift = q * rush * 0.011;
          col.r = texture2D(picture, uv + shift).r;
          col.g = texture2D(picture, uv).g;
          col.b = texture2D(picture, uv - shift).b;
        } else {
          col = texture2D(picture, uv).rgb;
        }

        // Soft bright-highlight bloom (tail lights, sun, boost flames, streetlights)
        if (quality > 0.5) {
          vec2 o1 = px * 4.5;
          vec3 s1 = texture2D(picture, uv + vec2(o1.x, o1.y)).rgb;
          vec3 s2 = texture2D(picture, uv + vec2(-o1.x, o1.y)).rgb;
          vec3 s3 = texture2D(picture, uv + vec2(o1.x, -o1.y)).rgb;
          vec3 s4 = texture2D(picture, uv + vec2(-o1.x, -o1.y)).rgb;
          vec3 avg = (s1 + s2 + s3 + s4) * 0.25;
          float lum = dot(avg, vec3(0.2126, 0.7152, 0.0722));
          vec3 bloom = min(avg,vec3(3.2))*smoothstep(.68,1.31,lum);
          col += bloom * (night > .5 ? .25 : .15);
        }

        // Warm golden sunbeam / atmospheric lens glare when facing the sun
        if (sunGlare > 0.01) {
          vec2 toSun = uv - sunUv;
          float aspect = px.y / max(px.x, 0.0001);
          toSun.x *= aspect;
          float dSun = length(toSun);
          float halo = exp(-dSun * 2.5) * 0.30 + exp(-dSun * 8.2) * 0.38;
          float streak = exp(-abs(toSun.y) * 24.0) * exp(-abs(toSun.x) * 2.3) * 0.20;
          vec3 glareCol = mix(vec3(1.0, 0.92, 0.74), vec3(1.0, 0.68, 0.38), clamp(warmth * 2.0, 0.0, 1.0));
          col += glareCol * (halo + streak) * sunGlare;
        }

        // Speed-rush peripheral rays on Nitro/Boost
        if (rush > 0.01) {
          float rays = hash(vec2(floor(atan(q.y, q.x) * 110.0), 7.0));
          col += rush * step(0.88, rays) * smoothstep(0.30, 0.64, dist) * vec3(0.68, 0.80, 0.98) * 0.38;
        }

        // Filmic exposure & ACES tone mapping
        col = max(col,vec3(0.));
        float fill=1.-smoothstep(.05,.41,dot(col,vec3(.21,.72,.07)));
        col *= (night > 0.5 ? 1.13 : 1.065)*mix(vec3(1.),vec3(.995,1.055,1.135),fill);
        col = acesFilm(col);

        // Subtle atmospheric color grade (warm sunlight highlights + crisp saturation)
        vec3 grade = vec3(1.0 + warmth * 0.12, 1.0 + warmth * 0.03, 1.0 - warmth * 0.10);
        col *= grade;
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = max(vec3(0.),mix(vec3(luma), col, 1.128));

        // Gentle cinematic vignette
        float vig = 1.0 - smoothstep(0.50, 1.0, dist) * (0.18 + rush * 0.12);
        col *= vig;

        // Convert linear -> sRGB display output
        col = linearToOutputTexel(vec4(col, 1.0)).rgb;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  scene.add(quad)
  return {
    resize(w, h, q) {
      rt.setSize(w, h)
      uniforms.px.value.set(1 / w, 1 / h)
      uniforms.quality.value = q
    },
    draw(world, camera, rush, envState) {
      uniforms.rush.value = rush
      if (envState) {
        uniforms.sunUv.value.set(envState.u, envState.v)
        uniforms.sunGlare.value = envState.glare
        uniforms.warmth.value = envState.warmth
        uniforms.night.value = envState.night
      }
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
