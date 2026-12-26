import {loadArt} from './art.js'
import {loadSet} from './diorama.js'
import {preloadPlayer} from './player.js'
import {prepare} from './village.js'
export async function start(id,opt,done){
 const mod=await import('./trails.js')
 await Promise.all([preloadPlayer(),loadArt(),id==='bmx'?loadSet():null,prepare(['Chicken','TrafficLight','Streetlight_Single','Sign_Triangle'])])
 return mod.trail(id,opt,done)
}
