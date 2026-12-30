import {quickGames} from './registry.js'
const table={
'KERETA LANGIT':'SKY EXPRESS','BALON PELANGI':'RAINBOW BALLOONS','CANGKIR PUTAR':'TEACUPS',
'WARUNG NOSTALGIA':'NOSTALGIA STALL','SD NOSTALGIA':'NOSTALGIA ELEMENTARY','TELUK NOSTALGIA':'NOSTALGIA BAY',
'POS RONDA':'NIGHT WATCH POST','PUSAT HIBURAN':'GAME CENTER','JEMBATAN BAMBU':'BAMBOO BRIDGE',
'TOKO MAINAN':'TOY SHOP','PASAR MALAM NOSTALGIA':'NOSTALGIA NIGHT MARKET','ARENA CERIA':'FUN ZONE',
'DUEL UDARA   4 V 4':'AERIAL DUEL   4 V 4','KETAPEL':'SLINGSHOT','MANCING BOTOL':'BOTTLE FISHING',
'LEMPAR GELANG':'RING TOSS','LEMPAR KALENG':'CAN TOSS','PING PONG':'PING PONG','KERUPUK':'CRACKERS',
'RUMAHKU':'MY HOME','LAPANGAN':'PLAYING FIELD','NASI GORENG':'FRIED RICE','ES TEH':'ICED TEA',
'BAKSO':'MEATBALLS','KACANG':'PEANUTS','BISKUIT':'BISCUITS','PERMEN':'CANDY','PINTU AJAIB':'MAGIC DOOR'
}
for(const g of quickGames)table[g.title[0].toUpperCase()]=g.title[1].toUpperCase()
export let islandSeason='spring'
let lang='id'
const signs=new Set()
export function language(value,season){
 islandSeason=season||islandSeason
 if(lang===value)return
 lang=value
 for(const repaint of signs)repaint()
}
export const tr=(id,en)=>lang==='en'?en:id
export function lettering(text){return lang==='en'?table[text.toUpperCase()]||text:text}
export function bilingual(tx,draw){
 const canvas=tx.image
 if(!canvas?.getContext)return tx
 const repaint=()=>{
  const c=canvas.getContext('2d')
  c.save();c.clearRect(0,0,canvas.width,canvas.height)
  draw(c,canvas.width,canvas.height);c.restore()
  tx.needsUpdate=true
 }
 tx.addEventListener('dispose',()=>signs.delete(repaint))
 tx.anisotropy=16;signs.add(repaint);repaint()
 return tx
}
export function signStats(){return {lang,count:signs.size,school:lettering('SD NOSTALGIA'),bay:lettering('TELUK NOSTALGIA')}}
