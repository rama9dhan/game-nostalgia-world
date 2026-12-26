import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { group, sign, shadow, bake, batchScenery, pole, cyl, box, wood, dark, ink, yellow, teal, pi } from './art.js'
import { mini, bajajGame, games, tokoSpots } from './registry.js'
import { saved, paints } from './adventures/bajaj/model.js'

const names = ["01_rumahku","02_warung_bu_sari","03_pos_ronda","04_jembatan_bambu","05_sd_tunas_jaya","06_toko_mainan","07_bajaj_express","08_mini4wd_hero_car","09_mini4wd_track_table","10_mini_bianglala","11_tenda_pasar_malam","12_gerobak_bakso_pasar_malam"]
const assets = new Map()
export const streetModel=id=>assets.get(id)?.clone()
let ready
export function loadSet() {
  if (!ready) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    ready = Promise.all(names.map(async (name, i) => {
      const { scene } = await loader.loadAsync('/models/' + name + '.glb')
      scene.traverse(o => {
        if (!o.isMesh) return
        o.castShadow = o.receiveShadow = true
        o.material.map.anisotropy = 4
        o.material.envMapIntensity = i === 6 || i === 7 ? 1.25 : .62
      })
      assets.set(i+1, scene)
    })).catch(e => { ready = null; throw e })
  }
  return ready
}

export const carts = [[-18.25,26.1],[-4.5,22.8],[0,22.8],[4.5,22.8]]

// The axle and suspension points are measured in the normalized GLB's local space.
function ferris(model) {
  const frame = model.getObjectByName('10_mini_bianglala')
  const axle = group(frame,-.036,5.15,-.24)
  const rim = model.getObjectByName('Wheel')
  axle.attach(rim)
  const baskets = []
  for (let i=0; i<8; i++) {
    const a = pi*i/4
    const hinge = group(axle,3.22*Math.cos(a),3.22*Math.sin(a),0)
    hinge.attach(model.getObjectByName('Car'+i))
    baskets.push(hinge)
  }
  const bulb = new T.MeshBasicMaterial({color:0xffbd55})
  const lamps = new T.InstancedMesh(new T.SphereGeometry(.047,6,4),bulb,128)
  const mat = new T.Matrix4()
  const spokes = group(axle)
  for(let i=0;i<8;i++) {
    const a = pi*i/4
    for (const dz of [-.63,.63]) {
      pole(spokes,0xe5ae63,[0,0,dz],[3.22*Math.cos(a),3.22*Math.sin(a),dz],.045)
    }
    for(let j=0;j<16;j++) {
      const phi = j<10 ? a+pi*j/40 : a
      const r = j<10 ? 3.22 : .56+(j-10)*.44
      lamps.setMatrixAt(i*16+j,mat.makeTranslation(r*Math.cos(phi),r*Math.sin(phi),.67))
    }
  }
  bake(spokes,false)
  axle.add(lamps)
  return (time,k) => {
    axle.rotation.z = time*.127
    for(const hinge of baskets) hinge.rotation.z = -axle.rotation.z
    bulb.color.setHex(0xffb749).multiplyScalar(1+9*k)
  }
}

export function assemble(scene, street, obstacle, templates = assets) {
  const props=group(scene)
  const lit=[]
  // A low, texture-modulated bounce keeps distant stalls legible when the
  // small pool of point lights moves to a different part of the street.
  const lamps=[]
  function model(id,x,z,angle=0,sx=1,sy=sx,sz=sx) {
    const g=templates.get(id).clone()
    g.position.set(x,0,z)
    g.rotation.y=angle
    g.scale.set(sx,sy,sz)
    if ([2,3,6,9,10,11,12].includes(id)) {
      g.traverse(o => {
        if(!o.isMesh) return
        const m=o.material=o.material.clone()
        m.emissiveMap=m.map
        m.emissive.setHex(0xffb666)
        m.emissiveIntensity=0
        lit.push([m,id===11 || id===12 ? .62 : id===10 || id===9 ? .46 : .12])
      })
    }
    if ([1,2,3,4,5,6,11,12].includes(id)) {
      g.traverse(o => { if (o.isMesh) o.userData.snow = id === 4 ? 2 : 3 })
    }
    g.name=names[id-1]+' @ '+x+', '+z
    scene.add(g)
    return g
  }
  function solid(x,z,w,h,d) {
    street.block(x,z,w,d)
    obstacle(x,z,w,h,d)
    shadow(props,x,z,w*1.54,d*1.52,.021)
  }
  function building(id,x,z,w,h,d) {
    const g = model(id,x,z,0,w,h,d)
    const size = new T.Box3().setFromObject(g).getSize(new T.Vector3())
    if(id===1 && x===0){
      solid(x,z-.5,7.43,size.y*.87,5.2)
      for (const post of [-3.3,-1.08,1.1,3.3]) street.block(post,-1.28,.1,.15)
    } else solid(x,z,size.x*.96,size.y*.87,size.z*.96)
    return g
  }
  building(1,0,-4.02,1,1,1)
  building(2,14,-3.66,1.09,1,1)
  building(3,-14,-3.23,1.28,1.15,1.28)
  building(5,-14,8.78,.745,.88,.545)
  building(6,14,9.59,1,1,1)
  building(1,24,-4,.95,.89,.98)
  building(2,34,-3.84,1.08,.92,1)
  building(1,14,22.35,1.15,.94,.84)
  // Beyond the boundary the tiled roofs lead into the distant hills.
  for (const [x,z,angle,i] of [[7,-13,-.3,1],[-8,-14,.12,2],[27,-13,.32,1],[12,41,pi,1]]) {
    model(i,x,z,angle)
  }
  const signs = [
    ['WARUNG BU SARI',14,2.68,-.93,3,.48,0x215e59],
    ['POS RONDA',-14,2.29,-1.32,2.16,.39,0x7a4025],
    ['SD TUNAS JAYA',-13.12,1.47,12.13,2.6,.4,0x994630],
    ['PUSAT HIBURAN',14,2.36,25.08,3.65,.56,0x245d58],
  ]
  for(const [s,x,y,z,w,h,col] of signs){
    sign(props,s,x,y,z,w,h,col)
    for(const dir of [-1,1]) pole(props,dark,[x+dir*w*.4,y,z-.06],[x+dir*w*.4,y+.64,z-.34],.04)
  }
  for (const [x,z] of carts) {
    model(12,x,z)
    solid(x,z,1.8,2.07,.95)
  }
  const colors = [0xb93c29,0x1e6b65,0x996334,0x254a76]
  for(const [i,game] of games.filter(g=>g.zone==='fair').sort((a,b)=>a.x-b.x).entries()) {
    const {x,z}=game
    const booth=model(11,x,z-.33,0,.766,.982,.758)
    booth.traverse(o=>{
      if(!o.isMesh) return
      o.material.color.setHex([0xfff3ed,0xe1fffc,0xffefc8,0xe7edff][i])
    })
    solid(x,z-.33,2.81,2.83,1.96)
    sign(props,['PANCING BOTOL','LEMPAR GELANG','LEMPAR KALENG','PING PONG'][i],x,2.42,z+.7,2.14,.4,colors[i])
  }
  const wheel=model(10,-12.66,21.77)
  solid(-12.66,21.77,7.5,8.3,4.18)
  const spin=ferris(wheel)
  const bridges = []
  for (const x of [25,35]) {
    const bridge=model(4,x,7.24,pi/2,.77,.86,.98)
    bridge.position.y=-.16
    bridge.updateMatrixWorld(true)
    bridges.push(bridge)
    for(const s of [-1,1])street.block(x+s*.93,7.24,.12,3.6)
  }
  // Sample the actual deck at load time. Walking uses interpolated heights with
  // no per-frame GLB raycasts, including on the lightest mobile setting.
  const ray = new T.Raycaster(),deck = []
  for(let j=0;j<=80;j++) {
    ray.set(new T.Vector3(25,1.7,5.24+j*.05),new T.Vector3(0,-1,0))
    const top=ray.intersectObject(bridges[0],true)[0]?.point.y
    deck.push(Math.max(0,top??0))
  }
  function floorY(x,z) {
    if(x< -20.1)return Math.abs(z-17.75)<1.47&&x< -25.41?.163:.01
    if (Math.min(Math.abs(x-25),Math.abs(x-35))>1 || z<=5.24 || z>=9.24) return 0
    const u=(z-5.24)*20,i=Math.min(79,Math.floor(u))
    return T.MathUtils.lerp(deck[i],deck[i+1],u-i)
  }
  const paintwork = []
  const miniCars = []
  for(const {x,z} of [mini,tokoSpots[0]]) {
    model(9,x,z,0,.95,1,.93)
    solid(x,z,3.24,1,.97*1.8)
    for(const s of [-1,1]){
      pole(props,dark,[x+1.44*s,0,z-.73],[x+1.44*s,2.14,z-.73],.072)
      pole(props,dark,[x+1.44*s,2.1,z-.73],[x+1.2*s,2.1,z],.052)
      cyl(props,ink,x+1.2*s,2.02,z,.26,.19,.44)
      lamps.push([x+1.2*s,1.94,z,.085])
    }
    sign(props,'MINI 4WD',x,1.96,z-.69,2.93,.4,teal)
    miniCars.push(model(8,x,z,pi/2,1.48))
  }
  for (const {x,z} of [bajajGame,tokoSpots[1]]) {
    const a=-.27, vehicle=model(7,x,z,a)
    solid(x,z,2.1,1.75,2.9)
    vehicle.traverse(o=>{
      if (!o.isMesh) return
      const m=o.material=o.material.clone()
      const dye={value:new T.Color(1,1,1)}
      m.onBeforeCompile=s=>{
        s.uniforms.dye=dye
        s.fragmentShader='uniform vec3 dye;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          float orange = smoothstep(.065,.21,diffuseColor.r-diffuseColor.g)*smoothstep(.04,.19,diffuseColor.r-diffuseColor.b);
          diffuseColor.rgb=mix(diffuseColor.rgb,dye*diffuseColor.r,orange*step(0.,dye.r));`)
      }
      paintwork.push(dye)
    })
    const local=(dx,y,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),y,z-dx*Math.sin(a)+dz*Math.cos(a)]
    lamps.push([...local(0,.87,1.045),.106])
    for(const s of [-1,1]) {
      lamps.push([...local(s*.5,.90,.81),.044,0xff7823])
      lamps.push([...local(s*.475,.665,-1.24),.061,0xff240a])
    }
    for(const s of [-1,1]) box(props,yellow,x+s*1.12,.014,z,.068,.012,2.94)
    pole(props,wood,[x-.86,0,z-1.3],[x-.86,2.32,z-1.3],.09)
    sign(props,'BAJAJ EXPRESS',x-.86,2.14,z-1.23,1.93,.44,teal)
  }
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial(),lamps.length)
  lamps.forEach(([x,y,z,r,color],i)=>{
    bulbs.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z))
    bulbs.setColorAt(i,new T.Color(color||0xffde93))
  })
  scene.add(bulbs)
  bake(props)
  batchScenery(props)
  function apply(skin) {
    const key=typeof skin==='string'?skin:skin?.id
    for (const d of paintwork) {
      if (!paints[key] || (key==='classic-orange' && (!skin.colors || skin.colors[0]===paints[key][2]))) d.value.setRGB(-1,0,0)
      else d.value.set(skin.colors?.[0] || paints[key][2])
    }
  }
  apply(saved())
  function update(t,k) {
    spin(t,k)
    for(const [m,factor] of lit) m.emissiveIntensity=k*factor
    bulbs.material.color.setScalar(.7+k*5.4)
    for(const [i,car] of miniCars.entries()){
      const spot=i?tokoSpots[0]:mini
      const a=1.22*t+i
      car.position.set(spot.x+1.14*Math.sin(a),.934,spot.z+.516*Math.cos(a))
      car.rotation.y=Math.atan2(1.14*Math.cos(a),-.516*Math.sin(a))
    }
  }
  return {floorY, update, parked:{apply,door:new T.Group()}}
}
