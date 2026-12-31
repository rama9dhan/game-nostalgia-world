import {tr} from './island-language.js'
export const platforms={
 Instagram:['https://www.instagram.com/','#bc3867'],
 Threads:['https://www.threads.com/','#3e3535'],
 TikTok:['https://www.tiktok.com/upload','#135765'],
 Facebook:['https://www.facebook.com/','#2365ba']
}
const adapters=new Map()
export function addProvider(name,adapter){adapters.set(name,adapter)}
export async function connectAccount(name){return adapters.get(name)?.connectAccount()??false}
export async function publishMedia(name,file,caption){
 if(adapters.has(name))return adapters.get(name).publishMedia(file,caption)
 if(navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file],text:caption});return tr('Dibagikan melalui menu perangkat.','Shared via the device menu.')}
  catch(e){if(e.name==='AbortError')return tr('Dibatalkan.','Cancelled.')}
 }
 return false
}
export function download(file){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file);a.download=file.name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
