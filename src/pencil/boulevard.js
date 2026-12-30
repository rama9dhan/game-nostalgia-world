import {islandSeason} from '../island-language.js'
import {group as cluster,pole as rod,bake,sign as plaque} from '../art.js'
import {streetModel} from '../diorama.js'
import {palm} from '../land.js'
import * as T from 'three'
import { batch } from './art.js'
import { at, nodes, step, segments } from './track.js'
import { createLampGlowTex } from './textures.js'

// === BALAP BAJAJ: 100% LUSH EMERALD BANYAN TREES (POHON BERINGIN) CLEANLY BEHIND BORDER ===
export function boulevard(scene, banner) {
  const amber = '#ffb241',
    petrol = '#226775',
    navy = '#2b2d4a',
    brick = '#bd4542'

  const loader = new T.TextureLoader()
  const banyanTex = loader.load('/assets/racing/bajaj_tree_banyan.webp')
  banyanTex.colorSpace = T.SRGBColorSpace
  const banyanMat = new T.MeshBasicMaterial({
    map: banyanTex,
    color: '#f5e8d3',
    alphaTest: 0.34,
    fog: true,
    side: T.DoubleSide,
  })

  if(islandSeason==='fall'){
    banyanMat.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 leaf=diffuseColor.rgb;
      float brightness=dot(leaf,vec3(.22,.69,.09));
      diffuseColor.rgb=mix(leaf,vec3(1.0,.24,.018)*brightness*1.92,step(leaf.r*.78,leaf.g));`)
    }
  }
  let seed = 808
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296

  const treeMatrices = []
  // Cull whole shopfronts before drawing their textured meshes.
  const blocks=[],lines=cluster(scene)
  const kiosks=['SATE MADURA','GADO-GADO','BAKSO URAT','CENDOL','ES CAMPUR','NASI UDUK']
  const repeated=new Map()
  function queue(object,i){
    object.updateMatrixWorld(true)
    object.traverse(m=>{
     if(!m.isMesh)return
     const key=m.geometry.uuid+'-'+m.material.uuid+'-'+Math.floor(i/124)
     if(!repeated.has(key))repeated.set(key,{m,poses:[]})
     repeated.get(key).poses.push(m.matrixWorld.clone())
    })
  }
  for(let i=0;i<segments;i+=8){
    const n=nodes[i]
    if(n.bridge)continue
    const t=i%16===0?1:-1
    const house=streetModel([1,2,3,6][(i/8)%4])
    if(!house)continue
    const pos=at(i*step,t*24,-.34)
    house.rotation.y=Math.atan2(-n.r.x*t,-n.r.z*t)
    house.position.copy(pos)
    house.scale.setScalar(1.7+((i/8)%3)*.16)
    queue(house,i)
    if(i%40===0){
      const cart=streetModel(12)
      cart.position.copy(at(i*step+6,t*17.2,-.16))
      cart.scale.setScalar(1.62)
      cart.rotation.y=house.rotation.y
      queue(cart,i)
      const kiosk=cluster(scene)
      kiosk.position.copy(cart.position)
      kiosk.rotation.y=house.rotation.y
      plaque(kiosk,kiosks[(i/40)%6],0,4.43,0,4.9,.92,i%80?0xb13318:0x036866)
      for(const u of [-1,1])rod(kiosk,0x54342c,[u*1.8,0,0],[u*1.8,4.87,0],.119)
      bake(kiosk)
    }
    const off=t*18.6
    rod(lines,0x6b5e4d,at(i*step,off,0).toArray(),at(i*step,off,8.74).toArray(),.195)
    if(!nodes[(i+16)%segments].bridge){
     for(const h of [7.96,8.51]){
      const start=at(i*step,off,h),end=at((i+16)*step,off,h)
      let last=start
      for(let j=1;j<=5;j++){
       const next=start.clone().lerp(end,j/5)
       next.y-=Math.sin(Math.PI*j/5)*.68
       rod(lines,0x2b2431,last.toArray(),next.toArray(),.045)
       last=next
      }
     }
    }
    if(i%24===0){
      const grove=new T.Group()
      grove.position.copy(at(i*step+12,t*19,-.14))
      palm(grove,0,0,1.57,islandSeason)
      scene.add(grove);blocks.push(grove)
    }
  }
  bake(lines)
  for(const {m,poses} of repeated.values()){
   const layer=new T.InstancedMesh(m.geometry,m.material,poses.length)
   poses.forEach((p,i)=>layer.setMatrixAt(i,p))
   layer.computeBoundingSphere()
   scene.add(layer)
  }
  const lampPositions = []
  const dummy = new T.Object3D()
  const lamps = batch(scene, { roughness: 0.6, metalness: 0.38 })

  for (let i = 0; i < segments; i += 2) {
    const s = i * step
    const n = nodes[i]
    if (n.bridge) continue
    const faceAngle = (t) => Math.atan2(-n.r.x * t, -n.r.z * t)
    const postAngle = Math.atan2(-n.r.z, n.r.x)

    for (const t of [-1, 1]) {
      // Foreground lush emerald Banyan row — placed cleanly behind the low border (zero trunk clipping!)
      const dist1 = 36.2 + rnd() * 2.8
      const p1 = at(s, t * dist1, -0.35)
      const h1 = 13.5 + rnd() * 5.8
      const rot1 = faceAngle(t) + (rnd() - 0.5) * 0.85
      for (let k = 0; k < 2; k++) {
        dummy.position.set(p1.x, p1.y + h1 * 0.46, p1.z)
        dummy.rotation.set(0, rot1 + k * Math.PI * 0.5, 0)
        dummy.scale.set(h1 * 1.18, h1, 1)
        dummy.updateMatrix()
        treeMatrices.push(dummy.matrix.clone())
      }

      // Second dense Banyan canopy row behind for rich dramatic emerald forest depth
      if (i % 4 === 0) {
        const dist2 = 46.8 + rnd() * 4.8
        const p2 = at(s, t * dist2, -0.55)
        const h2 = 16.2 + rnd() * 6.5
        const rot2 = rnd() * Math.PI
        for (let k = 0; k < 2; k++) {
          dummy.position.set(p2.x, p2.y + h2 * 0.46, p2.z)
          dummy.rotation.set(0, rot2 + k * Math.PI * 0.5, 0)
          dummy.scale.set(h2 * 1.22, h2, 1)
          dummy.updateMatrix()
          treeMatrices.push(dummy.matrix.clone())
        }
      }

      // Warm golden sunset streetlamps tucked cleanly behind the low border
      if (i % 10 === 2) {
        const lpBase = at(s, t * 15.8, 3.6)
        const lpTop = at(s, t * 14.6, 7.1)
        const lpBulb = at(s, t * 13.6, 6.6)
        lamps.box(navy, lpBase.x, lpBase.y, lpBase.z, 0.18, 7.2, 0.18, 0, postAngle)
        lamps.box(navy, lpTop.x, lpTop.y, lpTop.z, 2.3, 0.18, 0.24, 0, postAngle)
        lamps.ball('#ffe89c', lpBulb.x, lpBulb.y, lpBulb.z, 0.46, 0.6, 0.46)
        if (i % 20 === 2) lampPositions.push(lpBulb)
      }
    }
  }
  for(let s=64;s<3820;s+=350){
    const n=nodes[Math.floor(s/step)]
    const yaw=Math.atan2(-n.r.z,n.r.x)
    for(let j=-11;j<=11;j++){
      lamps.box('#fff0d0',...at(s-6,j,.039),.56,.038,3.6,0,yaw)
      lamps.box(j%2?'#252427':'#eebb49',...at(s,j,.047),1.013,.174,1.06,0,yaw)
    }
  }
  lamps.end()

  if (treeMatrices.length) {
    const inst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), banyanMat, treeMatrices.length)
    treeMatrices.forEach((m, idx) => inst.setMatrixAt(idx, m))
    inst.instanceMatrix.needsUpdate = true
    scene.add(inst)
  }

  // Dramatic warm glowing golden streetlamp halos
  if (lampPositions.length) {
    const glowMat = new T.SpriteMaterial({
      map: createLampGlowTex(),
      color: '#ffbe58',
      transparent: true,
      opacity: 0.65,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
    for (const lp of lampPositions) {
      const sp = new T.Sprite(glowMat)
      sp.position.copy(lp)
      sp.scale.setScalar(4.0)
      scene.add(sp)
    }
  }

  // Festive Start Arch
  const arch = batch(scene, { roughness: 0.72, metalness: 0.1 })
  for (const t of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      arch.box(i % 2 ? brick : amber, ...at(23, t * 13.25, i * 1.8 + 0.9), 1.9, 1.8, 2.1)
    arch.box(petrol, ...at(23, t * 12, 10), 6, 1.16, 3)
    arch.ball(amber, ...at(23, t * 13.2, 12), 1.37, 1.99, 1.37)
  }
  arch.box(petrol, ...at(23, 0, 9.4), 26, 3.2, 1.35)
  arch.box(amber, ...at(23, 0, 11.15), 26.5, 0.47, 1.83)
  for (let j = -11; j <= 11; j++) arch.ball('#ffce58', ...at(22.2, j, 7.9), 0.21, 0.21, 0.21)
  arch.end()
  banner('PIALA   JAKARTA', at(22.28, 0, 9.44), 18, 2.55)
}
