import * as T from 'three'

// On CPU WebGL only, cache the static colour and depth while the perspective camera is still.
export function software(gl) {
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return !!ext && /swiftshader|llvmpipe|software render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
}

export function createPass(renderer, scene, cam, actors, getQuality = () => 'mid') {
  const gl = renderer.getContext()
  if (!software(gl)) {
    // GPU WebGL: Lightweight single-pass HD-2D Post-Processing (Octopath-style Tilt-Shift DOF + Warm Dusk Bloom + Vignette)
    const target = new T.WebGLRenderTarget(1, 1, {
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      type: T.HalfFloatType,
      samples: 0,
    })
    const postScene = new T.Scene()
    const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const postMat = new T.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: target.texture },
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
        uniform sampler2D tDiffuse;
        uniform vec2 uTexel;
        uniform float uStrength;

        void main() {
          vec3 center = texture2D(tDiffuse, vUv).rgb;

          // Gentle atmospheric edge-only DOF so hero, houses & trees stay crisp and lush
          float topBlur = smoothstep(0.80, 0.99, vUv.y);
          float botBlur = smoothstep(0.18, 0.01, vUv.y);
          float coc = max(topBlur * 0.55, botBlur * 0.38) * uStrength;

          // 8-tap soft bokeh + dreamy storybook highlight bloom
          vec3 blurSum = center;
          vec3 bloomSum = vec3(0.0);
          float rad = 1.0 + coc * 2.6;
          vec2 o1 = vec2(1.0, 0.0) * uTexel * rad;
          vec2 o2 = vec2(0.0, 1.0) * uTexel * rad;
          vec2 o3 = vec2(0.707, 0.707) * uTexel * rad;
          vec2 o4 = vec2(0.707, -0.707) * uTexel * rad;

          vec3 s1 = texture2D(tDiffuse, vUv + o1).rgb;
          vec3 s2 = texture2D(tDiffuse, vUv - o1).rgb;
          vec3 s3 = texture2D(tDiffuse, vUv + o2).rgb;
          vec3 s4 = texture2D(tDiffuse, vUv - o2).rgb;
          vec3 s5 = texture2D(tDiffuse, vUv + o3).rgb;
          vec3 s6 = texture2D(tDiffuse, vUv - o3).rgb;
          vec3 s7 = texture2D(tDiffuse, vUv + o4).rgb;
          vec3 s8 = texture2D(tDiffuse, vUv - o4).rgb;

          blurSum = (center * 2.0 + s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8) / 10.0;
          vec3 col = mix(center, blurSum, clamp(coc * 0.88, 0.0, 0.88));

          // Subtle HDR bloom only on bright lamps, lanterns & warm sun highlights
          vec2 bRad = uTexel * 4.8;
          vec3 b1 = texture2D(tDiffuse, vUv + vec2(bRad.x, 0.0)).rgb;
          vec3 b2 = texture2D(tDiffuse, vUv - vec2(bRad.x, 0.0)).rgb;
          vec3 b3 = texture2D(tDiffuse, vUv + vec2(0.0, bRad.y)).rgb;
          vec3 b4 = texture2D(tDiffuse, vUv - vec2(0.0, bRad.y)).rgb;
          vec3 bAvg = (center + b1 + b2 + b3 + b4) * 0.2;
          float lum = dot(bAvg, vec3(0.299, 0.587, 0.114));
          float hi = smoothstep(0.96, 1.65, lum);
          bloomSum = bAvg * hi * vec3(1.0, 0.97, 0.92) * 0.12 * uStrength;
          col += bloomSum;

          // Clean realistic Cozy 3D color balance + ultra-subtle edge vignette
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

    return {
      render() {
        const q = getQuality()
        if (q === 'low') {
          renderer.render(scene, cam)
          return
        }
        const w = Math.max(1, gl.drawingBufferWidth || 1)
        const h = Math.max(1, gl.drawingBufferHeight || 1)
        if (target.width !== w || target.height !== h) {
          target.setSize(w, h)
          postMat.uniforms.uTexel.value.set(1 / w, 1 / h)
        }
        postMat.uniforms.uStrength.value = q === 'high' ? 1.0 : 0.78
        renderer.setRenderTarget(target)
        renderer.render(scene, cam)
        renderer.setRenderTarget(null)
        renderer.render(postScene, postCam)
      },
      dispose() {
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
  quad.layers.set(1)
  scene.add(quad)
  let dirty = true,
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
        dirty = false
      }
      cam.layers.set(1)
      renderer.render(scene, cam)
      return last
    },
    dispose() {
      buffer.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    },
  }
}
