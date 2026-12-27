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
  const chest=mesh.getObjectByName('Chest'),face=mesh.getObjectByName('Face')
  const paws=[-1,1].flatMap(s=>[-1,1].map(h=>[mesh.getObjectByName('Paw'+s+'_'+h),h,s]))
  let curl=0,clock=index*.72,smile=0
  const plume=mesh.getObjectByName('Plume')
  const added=[face,chest,plume,...paws.map(p=>p[0])].map(b=>[b,b.quaternion.clone()])
  let current = actions.Idle.play()
  current.time = index * .49
  return {
    root, shade,
    get mode() { return current.getClip().name },
    animate(dt, moving, held, pace, visible, love=0) {
      root.visible = visible
      if (!visible) return
      const next = held ? actions.Carry : moving ? actions.Walking : actions.Idle
      if (next !== current) {
        current.fadeOut(.16)
        current = next.reset().fadeIn(.16).play()
      }
      current.timeScale = moving && !held ? T.MathUtils.clamp(pace / .83,.85,2.75) : 1
      for(const [b,q] of added)b.quaternion.copy(q)
      mixer.update(dt)
      for(const [b,q] of added)q.copy(b.quaternion)
      clock+=dt
      smile=T.MathUtils.damp(smile,love>.09?1:0,6,dt)
      curl=T.MathUtils.damp(curl,held?1:0,18,dt)
      // Override only the live clone, keeping all three original GLB clips intact.
      if(curl>.001){
       chest.rotation.x=-1.12*curl
       face.rotation.set(face.rotation.x*(1-curl)+.988*curl,face.rotation.y*(1-curl),face.rotation.z)
       for(const [paw,h,s] of paws){
         paw.rotation.x=paw.rotation.x*(1-curl)+((h>0?.36:1.06)+.185*Math.sin(clock*4.8+s*1.65+h*.88)+.088*Math.sin(clock*2.6+h))*curl
         paw.rotation.z=paw.rotation.z*(1-curl)+s*(.121+.085*Math.cos(clock*4.7+s+h))*curl
         paw.rotateY(.14*Math.sin(clock*3.8+s*1.1+h)*curl)
       }
       mesh.position.y=-.139*curl
       mesh.scale.setScalar(1-.11*curl)
      }else{chest.rotation.x=0;mesh.position.y=0;mesh.scale.setScalar(1)}
      plume.rotateY(.22*curl*Math.sin(clock*3.2))
      face.rotateZ((.14*smile+.043*curl)*Math.sin(clock*2.1))
      face.rotateX(-.11*smile+.035*curl*Math.cos(clock*3.82))
      face.rotateY(.13*curl*Math.sin(clock*1.68))
    },
    dispose() {
      mixer.stopAllAction()
      mixer.uncacheRoot(mesh)
      mesh.traverse(o => { if (o.isSkinnedMesh){o.skeleton.dispose()} })
      shade.geometry.dispose()
    },
  }
}
