// Run with the game's normal dependencies, without a browser or the original GLB.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { AnimationMixer, Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const bytes = await readFile(new URL('../../public/models/player.glb', import.meta.url))
const size = bytes.readUInt32LE(12)
const gltf = JSON.parse(bytes.subarray(20, 20 + size))
assert(bytes.byteLength < 2_000_000)
assert(gltf.extensionsRequired.includes('EXT_meshopt_compression'))
assert(gltf.extensionsRequired.includes('EXT_texture_webp'))
assert.equal(gltf.images.length, 3)
for (const image of gltf.images) {
  assert.equal(image.mimeType, 'image/webp')
  const view = gltf.bufferViews[image.bufferView]
  const offset = 28 + size + (view.byteOffset || 0)
  const webp = bytes.subarray(offset, offset + view.byteLength)
  assert.equal(webp.toString('ascii', 8, 12), 'WEBP')
  const format = webp.toString('ascii', 12, 16)
  if (format === 'VP8 ') {
    assert.equal(webp.readUInt16LE(26) & 16383, 1024)
    assert.equal(webp.readUInt16LE(28) & 16383, 1024)
  } else if (format === 'VP8X') {
    assert.equal(webp.readUIntLE(24, 3) + 1, 1024)
    assert.equal(webp.readUIntLE(27, 3) + 1, 1024)
  } else {
    assert.equal(format, 'VP8L')
    assert.equal((webp.readUInt32LE(21) & 16383) + 1, 1024)
    assert.equal(((webp.readUInt32LE(21) >>> 14) & 16383) + 1, 1024)
  }
}
// Drop the material in the in-memory copy only. Node has no ImageBitmap.
gltf.materials = [{}]
bytes.write(JSON.stringify(gltf).padEnd(size), 20)
const { scene, animations } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
const body = scene.getObjectByName('Mesh_0')
assert(body.isSkinnedMesh)
assert.equal(body.geometry.index.count, 30_000)
assert.equal(body.skeleton.bones.length, 22)
const bounds = new Box3().setFromObject(scene, true)
assert(Math.abs(bounds.min.y) < 0.00001)
assert(Math.abs(bounds.max.y - 1.4) < 0.00001)
assert.deepEqual(animations.map(a => a.name).sort(), ['Idle', 'Running', 'Walking'])
const mixer = new AnimationMixer(scene)
for (const clip of animations) {
  mixer.stopAllAction()
  mixer.clipAction(clip).play()
  let low = Infinity, high = -Infinity, lateral = 0
  const hips = scene.getObjectByName('mixamorigHips')
  for (let i = 0; i < 24; i++) {
    mixer.setTime(clip.duration * i / 24)
    scene.updateMatrixWorld(true)
    bounds.setFromObject(scene, true)
    assert(bounds.min.y > -.025 && bounds.max.y < 1.46)
    low = Math.min(low, bounds.max.y)
    high = Math.max(high, bounds.max.y)
    lateral = Math.max(lateral, Math.abs(hips.position.x))
    if (clip.name === 'Idle') {
      assert(Math.abs(bounds.min.y) < .001)
      for (const side of ['Left', 'Right']) {
        const hand = scene.getObjectByName('mixamorig' + side + 'Hand').getWorldPosition(new Vector3())
        assert(hand.y > .55 && hand.y < .72 && Math.abs(hand.x) < .21)
      }
    }
  }
  if (clip.name === 'Idle') {
    assert(high - low > .002 && high - low < .012)
    assert(lateral > .005 && lateral < .015)
  }
  console.log(clip.name, clip.duration.toFixed(3) + 's', 'head range', low.toFixed(4), high.toFixed(4))
}
console.log(bytes.length, 'bytes, 3 × 1024² WebP, Meshopt, 10,000 triangles, 22 bones, Y=0, height 1.40 m')
