import {arenaRecord,arenaControls} from '../save-compat.js'
const memory=new Map()
export const records={
 getItem(k){if(memory.has(k))return memory.get(k)
  try{return localStorage.getItem(k)}catch{return null}},
 setItem(k,value){
  try{localStorage.setItem(k,value);memory.delete(k);return true}
  catch{memory.set(k,String(value));return false}
 }
}
export function clearProgress(){
 const ours=k=>[arenaRecord,arenaControls,'gnw:world:1','gnw:racing-hints-seen','gnw:adventure:bajaj:1','gnw:bajaj-race:1'].includes(k)||/^gnw:(242|mini4wd|time|speedboat|best):/.test(k)
 let ok=true
 for(const name of ['localStorage','sessionStorage'])try{
  const area=window[name]
  Object.keys(area).filter(ours).forEach(k=>area.removeItem(k))
 }catch{ok=false}
 memory.clear()
 return ok
}