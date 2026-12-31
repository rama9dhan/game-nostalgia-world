import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

// Shoals stream on approach.
export const shoalNames=['ocellaris','tang','idol','butterfly','regal','chromis']
const originals=new Map()
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const pending=new Map()
function preload(key){
 if(!pending.has(key))pending.set(key,loader.loadAsync('/models/'+key+'.glb').then(({scene})=>{
   scene.updateMatrixWorld(true);originals.set(key,scene)
 }).catch(e=>{pending.delete(key);throw e}))
 return pending.get(key)
}
export const prepareProps=()=>Promise.all(['sapu','telepon','coconut','fanpalm','garden','crab','ray'].map(preload))
export const prepareShoal=()=>Promise.all([...shoalNames,'turtle'].map(preload))
export function yardModel(key){
 const result=originals.get(key).clone()
 result.traverse(n=>{if(n.isMesh)n.material=n.material.clone()})
 return result
}
export function shoalModel(key){
 const original=originals.get(key).getObjectByProperty('isMesh',true)
 return new original.constructor(original.geometry.clone().applyMatrix4(original.matrixWorld),original.material.clone())
}
