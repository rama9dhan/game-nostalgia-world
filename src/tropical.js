import * as T from 'three'
import {relief27} from './island.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// Each nursery owns one compressed GLB. Instances in the same patch share
// geometry and textures. Keep local bounds so offscreen patches are culled.
export function nursery(scene, name, rows, bind){
 const clock={value:0}, twilight={value:0}
 const sea=name==='coral', layers=[]
 let gone=false, mat, geo
 const release=()=>{
  for(const part of layers){part.removeFromParent();part.dispose()}
  geo?.dispose()
  if(mat){mat.map?.dispose();mat.dispose()}
 }
 new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('/models/'+name+'.glb',asset=>{
  asset.scene.updateMatrixWorld(true)
  const src=asset.scene.getObjectByProperty('isMesh',true)
  geo=src.geometry
  mat=src.material
  if(gone){release();return}
  geo.applyMatrix4(src.matrixWorld)
  geo.computeBoundingBox()
  const b=geo.boundingBox,c=b.getCenter(new T.Vector3()),radius=b.max.x-b.min.x
  geo.translate(-c.x,-b.min.y,-c.z)
  geo.scale(1/radius,1/radius,1/radius)
  mat.map.anisotropy=8
  mat.metalness=0
  mat.roughness=sea?.58:.73
  mat.side=T.DoubleSide
  mat.customProgramCacheKey=()=>name+'-garden-21'
  mat.onBeforeCompile=s=>{
   s.uniforms.gardenTime=clock
   s.uniforms.gardenNight=twilight
   s.vertexShader='varying vec3 bedPos; uniform float gardenTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bedPos=(instanceMatrix*vec4(position,1.)).xyz;
    float wave=sin(gardenTime*1.9+bedPos.x*1.6+bedPos.z*.82);
    transformed.x+=${sea?'.009':'.029'}*wave*position.y*position.y;`)
   s.fragmentShader='varying vec3 bedPos; uniform float gardenNight,gardenTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float peak=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    float pulse=.5+.5*sin(gardenTime*1.34+bedPos.x*2.1+bedPos.z*1.5);
    ${sea?`
     float lacy=sin(4.5*bedPos.x+sin(bedPos.z*6.+gardenTime))+sin(bedPos.z*5.+sin(bedPos.x*5.+gardenTime*.61));
     float edge=1.-smoothstep(.012,.26,abs(lacy));
     float tips=smoothstep(.31,.88,peak);
     outgoingLight*=vec3(.88,1.03,1.12)+vec3(.27,.41,.47)*edge;
     outgoingLight+=diffuseColor.rgb*(.25+gardenNight*tips*(.48+.83*pulse));
    `:`
     float glow=smoothstep(.08,.61,diffuseColor.r-diffuseColor.g);
     float rim=1.-max(dot(normal,normalize(vViewPosition)),0.);
     outgoingLight+=diffuseColor.rgb*(.112+.12*rim+glow*(.18+gardenNight*(.24+.12*pulse)));
    `}
    #include <opaque_fragment>`)
  }
  const clusters=new Map()
  for(const line of rows){
   const id=line[6]
   if(!clusters.has(id))clusters.set(id,[])
   clusters.get(id).push(line)
  }
  const item=new T.Object3D(),color=new T.Color()
  for(const group of clusters.values()){
   const part=new T.InstancedMesh(geo,mat,group.length)
   part.name=name
   group.forEach(([x,y,z,size,angle,hue],i)=>{
    item.position.set(x,y+(sea?0:relief27(x,z)),z)
    item.scale.set(size,size*(1+.083*Math.sin(x*31+z)),size)
    item.rotation.y=angle
    item.updateMatrix()
    part.setMatrixAt(i,item.matrix)
    part.setColorAt(i,color.setHex(hue))
   })
   part.computeBoundingSphere()
   part.boundingSphere.radius+=.12
   part.receiveShadow=true
   part.userData.snow=sea?0:2
   scene.add(part)
   layers.push(part)
  }
  bind?.(layers[0])
 },undefined,e=>console.warn('Model '+name,e))
 return {
  update(t,night){clock.value=t;twilight.value=night},
  get count(){return layers.length?rows.length:0},
  dispose(){gone=true;release()}
 }
}

export function garden(scene,bind){
 const beds=scene.userData.hibiscus??[]
 for(const [x,z,a] of [[8,31.7,.7],[16,31.7,-.7],[8,35.5,1.3],[16,35.5,-1.3],[-21.7,3.25,0],[-21.7,-.17,-1]]){
  beds.push([x,-.052,z,.892,a,0xffefdf,x<0?'bay':'cinema'])
 }
 return nursery(scene,'hibiscus',beds,bind)
}
