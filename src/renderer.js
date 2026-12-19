import * as T from 'three'
// Software rasterizers pay for transforming the entire district even at rest.
// With a fixed orthographic camera, a translation maps to a constant offset
// in clip space. Reuse static color AND depth. Characters stay fully 3D.
export function software(gl) {
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return (
    !!ext && /swiftshader|llvmpipe|software render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  )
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
  const bakeCam = cam.clone(),
    offset = new T.Vector3(),
    anchor = new T.Vector3()
  const scale = 1.32
  const buffer = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
    samples: 2,
  })
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        layer: { value: buffer.texture },
        z: { value: buffer.depthTexture },
        shift: { value: offset },
        zoom: { value: scale },
      },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D layer,z;uniform vec3 shift;uniform float zoom;
   void main(){
     vec2 q=(v-0.5+shift.xy)/zoom+0.5;
     gl_FragColor=texture2D(layer,q);
     gl_FragDepth=texture2D(z,q).r-shift.z;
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
      const w = Math.ceil(gl.drawingBufferWidth * scale),
        h = Math.ceil(gl.drawingBufferHeight * scale)
      offset.copy(anchor).project(cam).multiplyScalar(-0.5)
      offset.z += 0.5 * ((2 * (34 - cam.near)) / (cam.far - cam.near) - 1)
      if (
        invalidate ||
        dirty ||
        (renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate) ||
        buffer.width !== w ||
        buffer.height !== h ||
        Math.max(Math.abs(offset.x), Math.abs(offset.y)) > 0.148
      ) {
        buffer.setSize(w, h)
        bakeCam.copy(cam)
        bakeCam.layers.set(0)
        bakeCam.zoom = 1 / scale
        bakeCam.updateProjectionMatrix()
        renderer.setRenderTarget(buffer)
        renderer.render(scene, bakeCam)
        renderer.setRenderTarget(null)
        last = renderer.info.render.triangles
        cam.getWorldDirection(anchor).multiplyScalar(34).add(cam.position)
        offset.set(0, 0, 0)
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
