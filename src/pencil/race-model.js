import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Box3, Vector3, Float32BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial, DoubleSide } from 'three'

// Meshy packs separately modelled pieces in one primitive. Rejoin UV seams just
// for the connectivity test, then retain the original indices, normals and UVs.
function splitParts(geometry, bajaj) {
  const pos = geometry.attributes.position
  const index = geometry.index.array
  const links = new Uint32Array(pos.count)
  const samePoint = new Map()
  const v = new Vector3()
  function find(i) {
    while (links[i] !== i) i = links[i] = links[links[i]]
    return i
  }
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const key = v.toArray().map(n => Math.round(n * 10000)).join(',')
    links[i] = samePoint.get(key) ?? i
    samePoint.set(key, i)
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = find(index[i])
    links[find(index[i + 1])] = links[find(index[i + 2])] = a
  }
  const bounds = new Map()
  for (let i = 0; i < pos.count; i++) {
    const root = find(i)
    if (!bounds.has(root)) bounds.set(root, new Box3())
    bounds.get(root).expandByPoint(v.fromBufferAttribute(pos, i))
  }
  const parts = {}
  const groups = new Map()
  let nose
  for (const [root, { min, max }] of bounds) {
    // Group the two rear hubs separately for the drivable three-wheeler.
    let name = 'body'
    if (min.y < 0.03 && max.y < 0.75) name = max.z < 0 ? 'front' : 'rear'
    else if (bajaj) {
      if (min.z < -0.9 && max.y > 1.64) nose = root
      if (min.y > 1 && max.y < 1.12 && max.z < -0.48 && min.z > -0.68) name = 'bar'
      if (min.z < -1.2 && max.y < 0.62) name = 'fender'
    }
    let part = parts[name]
    if (!part) part = parts[name] = { faces: [], box: new Box3() }
    part.box.expandByPoint(min).expandByPoint(max)
    groups.set(root, part)
  }
  // The clear panel itself is welded to the orange nose. Split at the
  // windshield seam without moving the frame, handlebar or wiper.
  if (nose !== undefined) parts.screen = { faces: [], box: bounds.get(nose) }
  const onScreen = i => pos.getY(i) > 1.08 && pos.getY(i) < 1.595 && pos.getZ(i) < -0.50 && Math.abs(pos.getX(i)) < 0.535
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i], b = index[i+1], c = index[i+2]
    const group = find(a)
    const screen = group === nose && onScreen(a) && onScreen(b) && onScreen(c)
    let part = screen ? parts.screen : groups.get(group)
    // The rear axle is one welded island. Split at its centre, keeping both
    // hubs coaxial so the shared axle seam remains closed at every phase.
    if(bajaj&&part===parts.rear&&pos.getX(a)+pos.getX(b)+pos.getX(c)>0){
      if(!parts.rearRight)parts.rearRight={faces:[],box:parts.rear.box.clone()}
      part=parts.rearRight
    }
    part.faces.push(a,b,c)
  }
  if(parts.rearRight){
    parts.rearRight.box.min.x=0
    parts.rear.box.max.x=0
  }
  for (const part of Object.values(parts)) {
    const g = new BufferGeometry()
    for (const [name, attr] of Object.entries(geometry.attributes)) g.setAttribute(name, attr)
    g.setIndex(part.faces)
    g.boundingBox = part.box
    part.geometry = g
    part.center = part.box.getCenter(new Vector3())
    delete part.faces
  }
  return parts
}

// The village assets face +Z and use metres. Race physics uses -Z and an enlarged toy scale.
export async function loadRaceModel(bajaj) {
  const file = bajaj ? '07_bajaj_express' : '08_mini4wd_hero_car'
  try {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const [{scene}, merapi] = await Promise.all([
      loader.loadAsync('/models/' + file + '.glb'),
      bajaj ? null : loader.loadAsync('/models/mini27.glb').catch(()=>null)
    ])
    scene.updateMatrixWorld()
    const bounds = new Box3().setFromObject(scene, true)
    const center = bounds.getCenter(new Vector3())
    const size = bounds.getSize(new Vector3())
    const obj = scene.getObjectByProperty('isMesh', true)
    const { geometry, material } = obj
    // Applying real-world transforms directly to normalised integer attributes
    // would clamp the longer axis of both models.
    for (const key of ['position', 'normal']) {
      const original = geometry.getAttribute(key)
      if (!original?.normalized) continue
      const flat = new Float32BufferAttribute(new Float32Array(original.count * 3), 3)
      for (let i = 0; i < original.count; i++) {
        flat.setXYZ(i, original.getX(i), original.getY(i), original.getZ(i))
      }
      geometry.setAttribute(key, flat)
    }
    geometry.applyMatrix4(obj.matrixWorld)
    geometry.translate(-center.x, -bounds.min.y, -center.z)
    geometry.rotateY(Math.PI)
    if (!bajaj) geometry.scale(2.48 / size.x, 1.16 / size.y, 3.72 / size.z)
    material.map.anisotropy = 4
    const parts = splitParts(geometry, bajaj)
    if (!parts.front || !parts.rear) throw new Error('Wheel geometry missing')
    return { modern:merapi?.scene, parts, material, name: file }
  } catch (err) {
    // Use the original race rigs when opening an older offline cache.
    console.warn('Could not load ' + file, err)
  }
}

// Material instances share the atlas and geometry across the grid. Each racer
// keeps its own livery and brake uniforms without duplicating the base texture.
export function raceRig(model, root, body, uniforms, fragment) {
  const { parts, material, name } = model
  const mat = material.clone()
  mat.envMapIntensity = 0.54
  mat.customProgramCacheKey = () => name
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = 'varying vec3 localPoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nlocalPoint = position;',
    )
    const declarations = Object.entries(uniforms).map(([key, u]) =>
      'uniform ' + (u.value.isColor ? 'vec3' : typeof u.value === 'boolean' ? 'bool' : 'float') + ' ' + key + ';',
    )
    shader.fragmentShader = ['varying vec3 localPoint;', ...declarations, shader.fragmentShader]
      .join('\n').replace('#include <map_fragment>', '#include <map_fragment>\n' + fragment)
  }
  body.name = name
  body.add(new Mesh(parts.body.geometry, mat))
  const pivot = (part, parent) => {
    const hub = new Group()
    hub.position.copy(part.center)
    const mesh = new Mesh(part.geometry, mat)
    mesh.position.copy(hub.position).negate()
    hub.add(mesh)
    parent.add(hub)
    return hub
  }
  const front = pivot(parts.front, root)
  const rear = pivot(parts.rear, root)
  const fork = new Group()
  if (parts.fender) {
    fork.position.copy(front.position)
    root.add(fork)
    fork.add(front)
    front.position.setScalar(0)
    const fender = new Mesh(parts.fender.geometry, mat)
    fender.position.copy(fork.position).negate()
    fork.add(fender)
  }
  const bar = parts.bar && pivot(parts.bar, body)
  if (parts.screen) {
    const glass = new MeshStandardMaterial({
      color: 0xbfe7f4, transparent: true, opacity: 0.13, depthWrite: false,
      roughness: 0.1, side: DoubleSide, envMapIntensity: 0.5,
    })
    const pane = new Mesh(parts.screen.geometry, glass)
    pane.name = 'windscreen'
    body.add(pane)
  }
  const wheels=[front,rear]
  if(parts.rearRight)wheels.push(pivot(parts.rearRight,root))
  return {wheels,fork,bar}
}
