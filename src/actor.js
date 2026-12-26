import { hd2dActor } from './hd2d-sprite.js'
import { playerActor } from './player.js'

// Keep the optional residents independent of the playable, skinned character.
export function actor(scene, look = -1, config) {
  return look === -1 ? playerActor(scene, config) : hd2dActor(scene, look, config)
}
