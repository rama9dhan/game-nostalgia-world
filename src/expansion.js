import {loadArt} from './art.js'
import {prepare} from './village.js'
export async function start(id,opt,done){
 const mod=await import('./trails.js')
 await Promise.all([loadArt(),id==='metro'?prepare(['TrafficLight','Streetlight_Single','Sign_Triangle']):import('./diorama.js').then(m=>m.loadSet())])
 return mod.trail(id,opt,done)
}
