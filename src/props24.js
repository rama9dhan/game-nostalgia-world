import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

// Cache the decoded sources beside the other templates in loadArt. No
// material changes or geometry replacements during the first dive or flight.
export const shoalNames=['ocellaris','tang','idol','butterfly','regal','chromis']
const originals=new Map()
let pending
export function prepareProps(){
 if(!pending){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  pending=Promise.all(['sapu','telepon',...shoalNames].map(async key=>{
   if(originals.has(key))return
   const {scene}=await loader.loadAsync('/models/'+key+'.glb')
   scene.updateMatrixWorld(true)
   originals.set(key,scene)
  })).catch(e=>{pending=null;throw e})
 }
 return pending
}
export function yardModel(key){
 const result=originals.get(key).clone()
 result.traverse(n=>{if(n.isMesh)n.material=n.material.clone()})
 return result
}
export function shoalModel(key){
 const original=originals.get(key).getObjectByProperty('isMesh',true)
 return new original.constructor(original.geometry.clone().applyMatrix4(original.matrixWorld),original.material.clone())
}
