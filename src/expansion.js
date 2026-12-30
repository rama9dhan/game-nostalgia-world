import {loadArt} from './art.js'
export async function start(id,opt,done){
 if(id!=='ketapel')throw new Error('Unknown outdoor game')
 const [mod]=await Promise.all([import('./sling.js'),loadArt(),import('./diorama.js').then(m=>m.loadSet())])
 try{return mod.sling(opt,done)}
 catch(error){document.getElementById('arc11')?.disposeArcade?.();throw error}
}
