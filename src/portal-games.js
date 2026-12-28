import {quickGames} from './registry.js'
// Add { id, title, route } for a map destination or { id, title, game } for a registered game.
export const portalGames=[
 {id:'pletokan',title:'Pletokan Clash',note:'Duel darat 4v4 • Aula SD Tua',side:'pletokan'},
 {id:'drift',title:'Metro Mini Drift',note:'Turunan kota • Hujan malam',side:'metro'},
 {id:'mango',title:'Ketapel Buah',note:'Kebun mangga dan jambu',side:'ketapel'},
 {id:'wave',title:'Arungi Teluk Melati',note:'Balap speedboat • 2 putaran',route:'speedboat'},
 {id:'rest',title:'Pulang ke Rumahku',note:'Kamar tidur • Komputer',route:'bedroom'},
 {id:'prix',title:'Bajaj Express',note:'Balap keliling kampung',game:'bajaj'},
 {id:'kite',title:'Langit persawahan',note:'Main layangan',game:'layangan'}
]
export function portalMenu(){
 const cards=portalGames.map(o=>{
  const id=o.side||o.game||o.route
  const image=quickGames.find(g=>g.id===id)?.img||'/hills-day.webp'
  return '<button data-portal="'+o.id+'"><img src="'+image+'" alt=""><span><strong>'+o.title+'</strong><small>'+o.note+'</small></span><i aria-hidden="true">'+(o.id==='pletokan'?'4v4':o.id==='rest'?'›':o.id==='kite'?'2D':'3D')+'</i></button>'
 })
 return '<div class="portals">'+cards.join('')+'</div>'
}
