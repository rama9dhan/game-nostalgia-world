import { hd2dActor } from './hd2d-sprite.js'

// v0.5 HD-2D Pixel Art Diorama character rig (8-direction rotatable Octopath-style pixel sprites).
export function actor(scene, look = -1, config) {
  return hd2dActor(scene, look, config)
}
