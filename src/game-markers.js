import * as T from 'three'
import { createElement, Gamepad2 } from 'lucide'
import { approach } from './spots.js'
import {relief27} from './island.js'
import './game-markers.css'

// All rings share one draw, including during software WebGL's cached scene pass.
// Depth testing keeps each ring behind feet, counters and terrain.
export function gameMarkers(parent, camera, prompt, games) {
  const uniforms = {
    player: { value: new T.Vector2() },
    time: { value: 0 },
    selected: { value: -1 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform vec2 player;
      uniform float time;
      uniform int selected;
      varying vec2 pos;
      varying float fade, highlight, pulse;
      void main() {
        vec2 center = instanceMatrix[3].xz;
        fade = 1.0 - smoothstep(5.0, 11.0, distance(player, center));
        highlight = gl_InstanceID == selected ? 1.0 : 0.0;
        pulse = sin(time * 2.7 + center.x);
        pos = uv * 2.0 - 1.0;
        vec3 local = position * (1.0 + pulse * 0.022 + 0.085 * highlight);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(local, 1.0);
      }`,
    fragmentShader: `
      varying vec2 pos;
      varying float fade, highlight, pulse;
      void main() {
        float r = length(pos);
        float edge = max(fwidth(r), 0.006);
        float d = abs(r - 0.67);
        float ring = 1.0 - smoothstep(0.026, 0.038 + edge, d);
        float halo = exp(-42.0 * d*d) * (0.42 + pulse * 0.06);
        vec2 p = abs(pos);
        vec2 a = abs(vec2(max(p.x, p.y), min(p.x, p.y)) - vec2(0.79, 0.0));
        float glint = 1.0 - smoothstep(0.085, 0.10 + edge, a.x * 0.75 + a.y * 1.15);
        float core = max(ring, glint);
        float opacity = max(core, halo + 0.15 * (1.0 - smoothstep(0.55, 0.8, r)));
        vec3 color = mix(vec3(1.45, 0.48, 0.055), vec3(2.2, 1.55, 0.55), core);
        color += highlight * vec3(0.75, 0.74, 0.45);
        gl_FragColor = vec4(color, opacity * fade * (0.80 + 0.20 * highlight));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const plane = new T.PlaneGeometry(1.53, 1.53).rotateX(-Math.PI / 2)
  const rings = new T.InstancedMesh(plane, material, games.length)
  rings.name = 'Game spots'
  const matrix = new T.Matrix4()
  games.forEach((o, i) => rings.setMatrixAt(i, matrix.makeTranslation(o.x, 0.055+relief27(o.x,o.z+approach(o)), o.z + approach(o))))
  rings.renderOrder = 2
  parent.add(rings)

  const glyph = createElement(Gamepad2, { 'aria-hidden': true })
  const anchor = new T.Vector3()
  const head = new T.Vector3()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const { clamp } = T.MathUtils
  return {
    update(t, x, z, near, hidden) {
      rings.visible = !hidden
      if (hidden) return
      const index = games.indexOf(near)
      const clock = motion.matches ? 0 : t
      uniforms.time.value = clock
      uniforms.player.value.set(x, z)
      uniforms.selected.value = index
      if (!near) return
      if(near.kind==='vehicle'){
        prompt.classList.remove('game-spot');prompt.style.left='';prompt.style.top=''
        return
      }
      // The existing prompt remains the real, keyboard-accessible tap target.
      // World.focus() replaces its text node on target or language changes.
      if (index >= 0 && glyph.parentNode !== prompt) prompt.prepend(glyph)
      prompt.classList.toggle('game-spot', index >= 0)
      camera.updateMatrixWorld()
      const height = near.kind === 'cat' || near.kind === 'pet' ? .92 : near.zone === 'fair' && !near.native ? 2.97 : 1.98
      anchor.set(near.x, height + relief27(near.x,near.z)+ Math.sin(clock * 2.6) * 0.038, near.z).project(camera)
      head.set(x, 1.74+relief27(x,z), z).project(camera)
      const margin = prompt.offsetWidth * 0.5 + 8
      const px = clamp((anchor.x + 1) * innerWidth * 0.5, margin, innerWidth - margin)
      let py = (1 - anchor.y) * innerHeight * 0.5 - 9
      if (Math.abs(px - (1 + head.x) * innerWidth * 0.5) < margin + 30)
        py = Math.min(py, (1 - head.y) * innerHeight * 0.5 - 33)
      prompt.style.left = Math.round(px) + 'px'
      prompt.style.top = Math.round(clamp(py, innerHeight < 480 ? 90 : 118, innerHeight * 0.68)) + 'px'
    },
    hide() {
      rings.visible = false
    },
    dispose() {
      rings.removeFromParent()
      rings.dispose()
      plane.dispose()
      material.dispose()
    },
  }
}
