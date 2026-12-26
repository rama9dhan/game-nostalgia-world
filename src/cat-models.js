import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { shadow } from './art.js'

const files = {
  'cat-orange': 'cat_01_orange_tabby',
  'cat-calico': 'cat_02_calico_belang_tiga',
  'cat-tuxedo': 'cat_03_tuxedo_hitam_putih',
  'cat-silver': 'cat_05_solid_grey',
  'cat-grey': 'cat_04_grey_tabby',
}
const models = new Map()
let loading
export function loadCats() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loading ??= Promise.all(Object.entries(files).map(async ([coat, file]) => {
    const gltf = await loader.loadAsync('/models/cats/' + file + '.glb')
    gltf.scene.traverse(o => {
      if (!o.isMesh) return
      o.material.map.anisotropy = 4
      o.material.side = T.FrontSide
      o.material.emissiveMap = o.material.map
      o.material.emissive.setScalar(.17)
      o.material.envMapIntensity = .57
    })
    models.set(coat, gltf)
  })).catch(e => { loading = null; throw e })
  return loading
}

export function kitten(parent, coat, index) {
  const source = models.get(coat)
  const root = new T.Group()
  const mesh = clone(source.scene)
  root.name = coat + '-' + index
  root.add(mesh)
  parent.add(root)
  const shade = shadow(root, 0, 0, .42, .58, .026)
  const mixer = new T.AnimationMixer(mesh)
  const actions = Object.fromEntries(source.animations.map(clip => [clip.name, mixer.clipAction(clip)]))
  let current = actions.Idle.play()
  current.time = index * .49
  return {
    root, shade,
    get mode() { return current.getClip().name },
    animate(dt, moving, held, pace, visible) {
      root.visible = visible
      if (!visible) return
      const next = held ? actions.Carry : moving ? actions.Walking : actions.Idle
      if (next !== current) {
        current.fadeOut(.16)
        current = next.reset().fadeIn(.16).play()
      }
      current.timeScale = moving && !held ? T.MathUtils.clamp(pace / .83,.85,2.75) : 1
      mixer.update(dt)
    },
    dispose() {
      mixer.stopAllAction()
      mixer.uncacheRoot(mesh)
      mesh.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose() })
      shade.geometry.dispose()
    },
  }
}
