// Run in tools/player with npm ci && node prepare.mjs <original.glb>
import assert from 'node:assert/strict'
import { mkdir, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
import { Euler, Quaternion } from 'three'

const [, , input, output = '../../public/models/player.glb'] = process.argv
assert(input, 'Pass the original Meshy animated boy GLB as the first argument.')
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready])
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, EXTTextureWebP])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const doc = await io.read(input)
const root = doc.getRoot()
const bones = root.listSkins()[0].listJoints()
const [material] = root.listMaterials()
assert.equal(bones.length, 22)
assert.deepEqual(root.listAnimations().map(a => a.getName()).sort(), ['Running', 'Walking'])

// Retain the source's 32-bit coordinates, inverse bind matrices, skin weights,
// and locomotion keyframes. Do not quantize or simplify the character.
doc.createExtension(EXTMeshoptCompression).setRequired(true)
doc.createExtension(EXTTextureWebP).setRequired(true)
for (const texture of root.listTextures()) {
  const quality = texture === material.getBaseColorTexture() ? 95 : 92
  const data = await sharp(texture.getImage())
    .resize(1024, 1024, { fit: 'fill' })
    .webp({ quality, effort: 6, smartSubsample: true })
    .toBuffer()
  texture.setImage(data).setMimeType('image/webp')
}

// Build the rest cycle in joint-local space. Sway the hips, counter-rotate
// both legs to keep the soles planted, and breathe above the belt line.
const idle = doc.createAnimation('Idle')
const buffer = root.listBuffers()[0]
const keys = Array.from({ length: 49 }, (_, i) => i / 48)
const times = doc.createAccessor().setBuffer(buffer).setType('SCALAR')
  .setArray(Float32Array.from(keys, u => u * 7.2))
function track(node, path, values) {
  const out = doc.createAccessor().setBuffer(buffer)
    .setType(path === 'rotation' ? 'VEC4' : 'VEC3').setArray(new Float32Array(values))
  const sampler = doc.createAnimationSampler().setInput(times).setOutput(out)
  idle.addSampler(sampler)
  idle.addChannel(doc.createAnimationChannel()
    .setTargetNode(node).setTargetPath(path).setSampler(sampler))
}
for (const bone of bones) {
  const joint = bone.getName().split(':').pop()
  const rest = new Quaternion().fromArray(bone.getRotation())
  const parent = new Quaternion().fromArray(bone.getParentNode().getWorldRotation())
  const rotations = [], translations = []
  for (const u of keys) {
    const a = 2 * Math.PI * u
    const breath = Math.sin(2 * a)
    const shift = Math.sin(a)
    const side = joint.startsWith('Left') ? 1 : -1
    const p = [...bone.getTranslation()]
    let tilt
    if (joint === 'Hips') p[0] += shift * .009
    if (joint.endsWith('UpLeg')) tilt = [0, 0, -.018 * shift]
    if (joint.endsWith('Foot')) tilt = [0, 0, .018 * shift]
    if (joint === 'Spine1') {
      p[1] += .0027 * breath
      tilt = [-.014 * breath, .018 * shift, -.013 * shift]
    }
    if (joint.endsWith('Shoulder')) p[1] += .0025 * breath
    if (joint.endsWith('Arm') && !joint.endsWith('ForeArm')) {
      tilt = [.07 + .024 * Math.sin(2 * a - .44), 0, -side * (.298 - .015 * breath)]
    }
    if (joint.endsWith('ForeArm')) tilt = [-.15, 0, -.08 * side]
    if (joint === 'Head') tilt = [.016 + .018 * Math.sin(2 * a - .25), -.055 * shift, .021 * shift]
    const q = tilt ? parent.clone().invert()
      .multiply(new Quaternion().setFromEuler(new Euler(...tilt)))
      .multiply(parent).multiply(rest).normalize() : rest
    rotations.push(...q.toArray())
    translations.push(...p)
  }
  track(bone, 'rotation', rotations)
  track(bone, 'translation', translations)
}

await mkdir(dirname(output), { recursive: true })
await io.write(output, doc)
const decoded = (await io.read(output)).getRoot()
const [primitive] = decoded.listMeshes()[0].listPrimitives()
const pos = primitive.getAttribute('POSITION')
const report = {
  bytes: (await stat(output)).size,
  triangles: primitive.getIndices().getCount() / 3,
  joints: decoded.listSkins()[0].listJoints().length,
  height: pos.getMax([])[1] - pos.getMin([])[1],
  baseY: pos.getMin([])[1],
  clips: decoded.listAnimations().map(a => a.getName()),
  extensions: decoded.listExtensionsRequired().map(ext => ext.extensionName),
  webp: await Promise.all(decoded.listTextures().map(async texture => {
    const { format, width, height } = await sharp(texture.getImage()).metadata()
    assert.equal(format, 'webp')
    assert.equal(width, 1024)
    assert.equal(height, 1024)
    return { name: texture.getName(), width, height }
  }))
}
console.log(JSON.stringify(report, null, 2))
assert(report.bytes < 2_000_000 && report.triangles === 10000 && report.joints === 22)
assert(Math.abs(report.height - 1.4) < .00001 && Math.abs(report.baseY) < .00001)
assert.deepEqual(report.clips, ['Running', 'Walking', 'Idle'])
assert.equal(report.webp.length, 3)
for (const key of ['POSITION', 'JOINTS_0', 'WEIGHTS_0', 'TEXCOORD_0', 'NORMAL']) {
  assert.deepEqual(primitive.getAttribute(key).getArray(),
    root.listMeshes()[0].listPrimitives()[0].getAttribute(key).getArray())
}
for (const [i, clip] of decoded.listAnimations().entries()) {
  const source = root.listAnimations()[i]
  assert.equal(clip.listChannels().length, source.listChannels().length)
  for (const [j, channel] of clip.listChannels().entries()) {
    const original = source.listChannels()[j]
    assert.equal(channel.getTargetNode().getName(), original.getTargetNode().getName())
    assert.equal(channel.getTargetPath(), original.getTargetPath())
    assert.deepEqual(channel.getSampler().getInput().getArray(), original.getSampler().getInput().getArray())
    assert.deepEqual(channel.getSampler().getOutput().getArray(), original.getSampler().getOutput().getArray())
  }
}
