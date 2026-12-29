import * as T from 'three'

// On CPU WebGL only, cache the static colour and depth while the perspective camera is still.
export function software(gl) {
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return !!ext && /swiftshader|llvmpipe|software render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
}

export function createPass(renderer, scene, cam, actors, getQuality = () => 'mid') {
  const gl = renderer.getContext()
  const hdr = gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float')
  const colorType=hdr ? T.HalfFloatType : T.UnsignedByteType
  if (!software(gl)||new URLSearchParams(location.search).has('cinema')) {
    // GPU WebGL: Single-pass tilt shift, bloom and vignette.
    const target = new T.WebGLRenderTarget(1, 1, {
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      type: colorType,
      depthTexture:new T.DepthTexture(1,1),
      samples: 0,
    })
    // On a stationary camera, reuse the last scenery pass for up to two
    // frames on Medium. Cats, rings, snow, props and the player render every
    // frame and depth-test against the stored scene. Movement invalidates it.
    const backdrop = new T.WebGLRenderTarget(1,1,{
      type:colorType, depthTexture:new T.DepthTexture(1,1),
    })
    // Low uses a compact sRGB target only for a still camera. Dynamic objects
    // keep rendering directly to the screen with the original depth.
    const lowBuffer = new T.WebGLRenderTarget(1,1,{
      colorSpace:T.SRGBColorSpace, depthTexture:new T.DepthTexture(1,1)
    })
    const copy = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:{base:{value:backdrop.texture}, Z:{value:backdrop.depthTexture}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 v;uniform sampler2D base,Z;void main(){gl_FragColor=texture2D(base,v);gl_FragDepth=texture2D(Z,v).r;}',
    }))
    const lowCopy = copy.material.clone()
    lowCopy.uniforms={base:{value:lowBuffer.texture},Z:{value:lowBuffer.depthTexture}}
    lowCopy.fragmentShader=lowCopy.fragmentShader.replace('gl_FragDepth=', 'gl_FragColor.rgb=linearToOutputTexel(gl_FragColor).rgb;gl_FragDepth=')
    const hdrCopy=copy.material
    const backgroundCam=cam.clone()
    actors.traverse(o=>o.layers.set(1))
    scene.traverse(o=>{if(o.isLight)o.layers.enable(1)})
    copy.layers.set(2)
    copy.frustumCulled=false
    copy.renderOrder=-1000
    scene.add(copy)
    let age=3,stationary=0, lastQuality
    const postScene = new T.Scene()
    const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const postMat = new T.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: target.texture },
        sceneDepth:{value:target.depthTexture},clipRange:{value:new T.Vector2(cam.near,cam.far)},
        uTexel: { value: new T.Vector2(1 / 1280, 1 / 720) },
        uStrength: { value: 1.0 },
      },
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      fragmentShader: `varying vec2 vUv;
        uniform sampler2D tDiffuse,sceneDepth;
        uniform vec2 clipRange;
        float eyeDepth(vec2 p){
          float z=texture2D(sceneDepth,p).r;
          return clipRange.x*clipRange.y/mix(clipRange.y,clipRange.x,z);
        }
        uniform vec2 uTexel;
        uniform float uStrength;

        void main() {
          vec3 center = texture2D(tDiffuse, vUv).rgb;

          // Gentle atmospheric edge-only DOF so hero, houses & trees stay crisp and lush
          float topBlur = smoothstep(0.80, 0.99, vUv.y);
          float botBlur = (1.0 - smoothstep(0.01, 0.18, vUv.y));
          float coc = max(topBlur * 0.11, botBlur * 0.07) * uStrength;

          // 8-tap soft bokeh + dreamy storybook highlight bloom
          vec3 blurSum = center;
          vec3 bloomSum = vec3(0.0);
          if (coc > 0.002) {
          float rad = 1.0 + coc * 2.6;
          vec2 o1 = vec2(1.0, 0.0) * uTexel * rad;
          vec2 o2 = vec2(0.0, 1.0) * uTexel * rad;
          vec2 o3 = vec2(0.707, 0.707) * uTexel * rad;
          vec2 o4 = vec2(0.707, -0.707) * uTexel * rad;

          vec3 s1 = texture2D(tDiffuse, vUv + o1).rgb;
          vec3 s2 = texture2D(tDiffuse, vUv - o1).rgb;
          vec3 s3 = texture2D(tDiffuse, vUv + o2).rgb;
          vec3 s4 = texture2D(tDiffuse, vUv - o2).rgb;
          if (uStrength > 0.9) {
          vec3 s5 = texture2D(tDiffuse, vUv + o3).rgb;
          vec3 s6 = texture2D(tDiffuse, vUv - o3).rgb;
          vec3 s7 = texture2D(tDiffuse, vUv + o4).rgb;
          vec3 s8 = texture2D(tDiffuse, vUv - o4).rgb;

          blurSum = (center * 2.0 + s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8) / 10.0;
          } else {
            blurSum = (center + s1 + s2 + s3 + s4) * 0.2;
          }
          }
          vec3 col = mix(center, blurSum, clamp(coc * 0.88, 0.0, 0.88));

          // Subtle HDR bloom only on bright lamps, lanterns & warm sun highlights
          if (uStrength > .7) {
          vec2 bRad = uTexel * 4.8;
          vec3 b1 = texture2D(tDiffuse, vUv + vec2(bRad.x, 0.0)).rgb;
          vec3 b2 = texture2D(tDiffuse, vUv - vec2(bRad.x, 0.0)).rgb;
          vec3 b3 = texture2D(tDiffuse, vUv + vec2(0.0, bRad.y)).rgb;
          vec3 b4 = texture2D(tDiffuse, vUv - vec2(0.0, bRad.y)).rgb;
          vec3 bAvg = (center + b1 + b2 + b3 + b4) * 0.2;
          float lum = dot(bAvg, vec3(0.299, 0.587, 0.114));
          float hi = smoothstep(1.15, 2.25, lum);
          bloomSum = bAvg * hi * vec3(1.0, 0.97, 0.92) * 0.12 * uStrength;
          col += bloomSum;
          }

          // Paired depth taps reject planar slopes and distant silhouettes.
          float depth=eyeDepth(vUv);
          if(depth<34.&&uStrength>.7){
            float radius=clamp(63./max(.5,depth),2.,13.);
            float ao=0.;
            for(int i=0;i<4;i++){
              float a=.785398*float(i)+.19;
              vec2 offset=vec2(cos(a),sin(a))*uTexel*radius*(.54+.15*float(i));
              float l=depth-eyeDepth(vUv-offset),r=depth-eyeDepth(vUv+offset);
              float concavity=max(0.,l+r-.002*depth);
              ao+=smoothstep(.003,.13,concavity)*(1.-smoothstep(.18,.45,max(abs(l),abs(r))));
            }
            col*=1.-.064*ao*(1.-smoothstep(19.,34.,depth));
          }
          float lightness=dot(col,vec3(.2126,.7152,.0722));
          col*=mix(vec3(.959,.988,1.043),vec3(1.042,1.003,.961),smoothstep(.055,.83,lightness));
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(luma), col, 1.05);
          vec2 d = (vUv - 0.5) * vec2(1.05, 1.0);
          float vig = 1.0 - dot(d, d) * 0.06;
          col *= clamp(vig, 0.95, 1.0);

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      toneMapped: true,
    })
    const postQuad = new T.Mesh(new T.PlaneGeometry(2, 2), postMat)
    postQuad.frustumCulled = false
    postScene.add(postQuad)

    // Keep the DOM controls and the final pass at display resolution. Only
    // adjust the scene texture on Medium, in steps to avoid reallocating each frame.
    let scale = .92, last = 0, samples = 0, weight = 0, stable = 0

    return {
      get scale() { return scale },
      render(invalidate) {
        const q = getQuality()
        cam.layers.set(0)
        cam.layers.enable(1)
        if(q!==lastQuality || invalidate || renderer.shadowMap.needsUpdate)age=3
        lastQuality=q
        const now = performance.now()
        const elapsed = now - last
        last = now
        if (q !== 'mid' || !hdr) {
          scale = 1
          samples = weight = stable = 0
        } else if (elapsed > 0 && elapsed < 100) {
          weight += elapsed
          if (++samples === 24) {
            const ms = weight / samples
            if (ms > 18.3) scale = Math.max(.69, scale - (ms > 25 ? .17 : .08))
            stable = ms < 17.3 ? stable + 1 : 0
            if (stable >= 6) {
              scale = Math.min(1, scale + .04)
              stable = 0
            }
            weight = samples = 0
          }
        }
        if (q === 'low' || !hdr) {
          const still = cam.position.distanceToSquared(backgroundCam.position)<1e-8 &&
            cam.quaternion.angleTo(backgroundCam.quaternion)<.00005 && Math.abs(cam.fov-backgroundCam.fov)<.001
          stationary=still?stationary+1:0
          if (!still || stationary<4 || age>=3 || lowBuffer.width!==gl.drawingBufferWidth || lowBuffer.height!==gl.drawingBufferHeight) {
            backgroundCam.copy(cam)
            age=3
            if (!still || stationary<4) {
              renderer.render(scene,cam)
              return
            }
            lowBuffer.setSize(gl.drawingBufferWidth,gl.drawingBufferHeight)
            renderer.setRenderTarget(lowBuffer)
            cam.layers.set(0)
            renderer.render(scene,cam)
            renderer.setRenderTarget(null)
            age=0
          }
          age++
          copy.material=lowCopy
          cam.layers.set(1)
          cam.layers.enable(2)
          renderer.render(scene, cam)
          return
        }
        copy.material=hdrCopy
        const w = Math.max(1, Math.round(gl.drawingBufferWidth * scale))
        const h = Math.max(1, Math.round(gl.drawingBufferHeight * scale))
        if (target.width !== w || target.height !== h) {
          age=3
          target.setSize(w, h)
          postMat.uniforms.uTexel.value.set(1 / w, 1 / h)
        }
        postMat.uniforms.clipRange.value.set(cam.near,cam.far)
        postMat.uniforms.uStrength.value = q === 'high' ? 1.0 : scale < .78 ? .68 : .78
        const still = q==='mid' && cam.position.distanceToSquared(backgroundCam.position)<1e-8 &&
          cam.quaternion.angleTo(backgroundCam.quaternion)<.00005 && Math.abs(cam.fov-backgroundCam.fov)<.001
        stationary=still?stationary+1:0
        let callsBG=0,trisBG=0
        if (stationary>3 && scale<.94) {
          if(age>=3) {
            backdrop.setSize(w,h)
            renderer.setRenderTarget(backdrop)
            cam.layers.set(0)
            renderer.render(scene,cam)
            callsBG=renderer.info.render.calls
            trisBG=renderer.info.render.triangles
            age=0
          }
          age++
          cam.layers.set(1)
          cam.layers.enable(2)
        } else {
          age=3
          backgroundCam.copy(cam)
        }
        renderer.setRenderTarget(target)
        renderer.render(scene, cam)
        const { calls, triangles } = renderer.info.render
        renderer.setRenderTarget(null)
        renderer.render(postScene, postCam)
        renderer.info.render.calls += calls + callsBG
        renderer.info.render.triangles += triangles + trisBG
      },
      dispose() {
        backdrop.dispose()
        copy.geometry.dispose()
        hdrCopy.dispose()
        lowBuffer.dispose()
        lowCopy.dispose()
        target.dispose()
        postQuad.geometry.dispose()
        postMat.dispose()
      },
    }
  }

  scene.traverse((o) => {
    if (o.isLight) o.layers.enable(1)
  })
  actors.traverse((o) => o.layers.set(1))
  const bakeCam = cam.clone()
  const buffer = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
    samples: 0,
  })
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        layer: { value: buffer.texture },
        z: { value: buffer.depthTexture },
      },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D layer,z;
   void main(){
     gl_FragColor=texture2D(layer,v);
     gl_FragDepth=texture2D(z,v).r;
     #include <colorspace_fragment>
   }`,
    }),
  )
  quad.frustumCulled = false
  quad.renderOrder = -1000
  quad.layers.set(2)
  scene.add(quad)
  let dirty = true,
    lastCalls = 0,
    last = 0
  return {
    render(invalidate) {
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight
      if (
        invalidate ||
        dirty ||
        (renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate) ||
        buffer.width !== w ||
        buffer.height !== h ||
        cam.position.distanceToSquared(bakeCam.position) > 1e-7 ||
        cam.quaternion.angleTo(bakeCam.quaternion) > 0.0001 ||
        Math.abs(cam.fov - bakeCam.fov) > 0.001
      ) {
        buffer.setSize(w, h)
        bakeCam.copy(cam)
        bakeCam.layers.set(0)
        bakeCam.updateProjectionMatrix()
        renderer.setRenderTarget(buffer)
        renderer.render(scene, bakeCam)
        renderer.setRenderTarget(null)
        last = renderer.info.render.triangles
        lastCalls = renderer.info.render.calls
        dirty = false
      }
      cam.layers.set(1)
      cam.layers.enable(2)
      renderer.render(scene, cam)
      renderer.info.render.calls += lastCalls
      return last
    },
    dispose() {
      buffer.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    },
  }
}
