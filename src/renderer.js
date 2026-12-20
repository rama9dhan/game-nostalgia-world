import * as T from 'three'
// On CPU WebGL only, cache the static colour and depth while the perspective camera is still.
export function software(gl) {
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return !!ext && /swiftshader|llvmpipe|software render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
}
export function createPass(renderer, scene, cam, actors) {
  const gl = renderer.getContext()
  if (!software(gl))
    return {
      render() {
        renderer.render(scene, cam)
      },
      dispose() {},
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
