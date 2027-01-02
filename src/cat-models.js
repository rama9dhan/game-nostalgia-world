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
const dusk={value:0}
export function lightCats(night){dusk.value=T.MathUtils.clamp(night,0,1)}
let loading
export function loadCats() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loading ??= Promise.all(Object.entries(files).map(async ([coat, file]) => {
    const gltf = await loader.loadAsync('/models/cats/' + file + '.glb')
    gltf.scene.traverse(o => {
      if (!o.isMesh) return
      if(o.material.map)o.material.map.anisotropy=1
      o.receiveShadow=false;o.castShadow=true
      o.frustumCulled=false
      // Evaluate a soft sky/key light per skinned vertex. This keeps the fine
      // whiskers independent of shadow sampling and specular highlights.
      const old=o.material
      if(old.map)old.map.userData.fur=true
      o.material=new T.MeshBasicMaterial({color:old.color,map:old.map,side:T.DoubleSide})
      o.material.onBeforeCompile=s=>{
        s.uniforms.dusk=dusk
        s.vertexShader='varying vec3 furLight; uniform float dusk;\n'+s.vertexShader.replace('#include <defaultnormal_vertex>',`
          #include <defaultnormal_vertex>
          vec3 faceN=transformedNormal*inversesqrt(max(dot(transformedNormal,transformedNormal),.000001));
          vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
          vec3 key=(viewMatrix*vec4(-.54,.72,.43,0.)).xyz;
          float sky=clamp(dot(faceN,up)*.5+.5,0.,1.);
          float sun=max(0.,dot(faceN,key));
          float edge=1.-clamp(abs(faceN.z),0.,1.);
          furLight=mix(vec3(.44,.395,.365),vec3(.94,.98,1.015),sky);
          furLight+=vec3(.41,.336,.266)*sun+vec3(.18,.151,.107)*edge*edge*(.55+sun+.44*sky);
          furLight*=mix(vec3(1.),vec3(.49,.46,.50),dusk);
        `)
        s.fragmentShader='varying vec3 furLight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          diffuseColor.rgb*=furLight;
        `)
      }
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
  let bound=0,phase=index,walk=0
  let curl=0,clock=index*.72,smile=0
  const plume=mesh.getObjectByName('Plume')
  const added=[face,chest,plume,...paws.map(p=>p[0])].map(b=>[b,b.quaternion.clone()])
  let current = actions.Idle.play()
  current.time = index * .49
  return {
    root, shade,
    get mode() { return bound>.46&&current===actions.Walking?'Running':current.getClip().name },
    animate(dt, moving, held, pace, visible, love=0,rush=false,seat=0) {
      root.visible = visible
      if (!visible) return
      const next = held ? actions.Carry : moving ? actions.Walking : actions.Idle
      if (next !== current) {
        if(held) mixer.stopAllAction();else current.fadeOut(.16)
        current = next.reset().play();if(!held)current.fadeIn(.16);else current.time=.12
      }
  const strideLength=rush?Math.min(2.34,1.05+pace*.115):.48
  current.timeScale=held?0:moving?current.getClip().duration*pace/strideLength:1
      for(const [b,q] of added)b.quaternion.copy(q)
      mixer.update(dt)
      for(const [b,q] of added)q.copy(b.quaternion)
      clock+=dt
      smile=T.MathUtils.damp(smile,love>.09?1:0,6,dt)
      curl=T.MathUtils.damp(curl,held?1:0,18,dt)
      // Override only the live clone, keeping all three original GLB clips intact.
      if(curl>.001){
       chest.rotation.x=(-1.12+.009*Math.sin(clock*2.5))*curl
       face.rotation.set(face.rotation.x*(1-curl)+.988*curl,face.rotation.y*(1-curl),face.rotation.z)
       for(const [paw,h,s] of paws){
         paw.rotation.x=paw.rotation.x*(1-curl)+((h>0?.36:1.06))*curl
         paw.rotation.z=paw.rotation.z*(1-curl)+s*(.121)*curl
         paw.rotateY(.04*s*curl)
       }
       mesh.position.y=-.139*curl
       mesh.scale.setScalar(1-.11*curl)
      }else{chest.rotation.x=0;mesh.position.y=0;mesh.scale.setScalar(1)}
      const w=moving&&!held
      bound=held?0:T.MathUtils.damp(bound,w&&rush?1:0,13,dt)
      walk=held?0:T.MathUtils.damp(walk,w?1:0,16,dt)
      // A distance clock keeps paws in phase through stride length changes.
      if(w)phase=(phase+dt*pace*6.283185/T.MathUtils.lerp(.48,Math.min(2.34,1.05+pace*.115),bound))%6.283185
      if(walk>.001&&curl<.018){
        const stride=Math.cos(phase),wave=Math.sin(phase)
        const wgt=walk*(1-bound)
        chest.rotation.x=bound*(.11*wave-.045)
        chest.rotation.z=.037*wgt*wave
        chest.scale.z=1+.092*bound*stride
        mesh.position.y+=bound*(.032+.036*stride)+.004*wgt*Math.cos(phase*2)
        face.rotation.x=T.MathUtils.lerp(face.rotation.x,-.06*wave,bound)
        plume.rotation.x=T.MathUtils.lerp(plume.rotation.x,-.31+.119*Math.sin(phase-.87),bound)
        plume.rotateY(.19*Math.sin(phase-1)*walk)
        for(const [paw,h,s] of paws){
          const a=phase+s*.19+(h<0?Math.PI+.31:0)
          const beat=phase+(s>0?Math.PI:0)+(h>0?Math.PI*.5:0)
          const high=Math.max(0,Math.sin(a))
          const boundAngle=-.87*Math.cos(a)+.25*high
          const foot=T.MathUtils.lerp(-.44*Math.cos(beat)+.06*Math.sin(beat*2),boundAngle,bound)
          paw.rotation.x=T.MathUtils.lerp(paw.rotation.x,foot,walk)
          paw.rotation.z+=s*.07*high*bound
        }
      }else chest.scale.z=1
      plume.rotateY(.018*curl*Math.sin(clock*2.5))
      face.rotateZ((.14*smile+.043*curl)*Math.sin(clock*2.1))
      face.rotateX(-.11*smile+.035*curl*Math.cos(clock*3.82))
    if(seat){
      // Fold hind paws under the haunches. Front paws stay together on the grip.
      const relax=seat*(1-.08*Math.sin(clock*2))
      mesh.position.y=-.051*seat
      chest.rotation.x=-.58*seat
      face.rotation.x=.52*seat+.046*relax*Math.sin(clock*2.4)
      face.rotation.y=.21*seat*Math.sin(clock*1.37)
      plume.rotation.x=.31*seat+.18*seat*Math.sin(clock*2.62)
      plume.rotation.y=.55*seat
      for(const [paw,h,s] of paws){
        paw.rotation.x=h>0?.51*seat:-.76*seat
        paw.rotation.z=h>0?-s*.14*seat:s*.25*seat
      }
    }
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
