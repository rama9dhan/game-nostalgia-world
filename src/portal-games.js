// Add { id, title, route } for a map destination or { id, title, game } for a registered game.
export const portalGames=[
 {id:'drift',title:'Metro Mini Drift',note:'Turunan kota • Hujan malam',side:'metro'},
 {id:'bike',title:'Balap BMX',note:'Es Mambo • Dua putaran',side:'bmx'},
 {id:'mango',title:'Ketapel Buah',note:'Kebun mangga dan jambu',side:'ketapel'},
 {id:'wave',title:'Arungi Teluk Melati',note:'Balap speedboat • 2 putaran',route:'speedboat'},
 {id:'rest',title:'Pulang ke Rumahku',note:'Kamar tidur • Komputer',route:'bedroom'},
 {id:'prix',title:'Bajaj Express',note:'Balap keliling kampung',game:'bajaj'},
 {id:'kite',title:'Langit persawahan',note:'Main layangan',game:'layangan'}
]
export function portalMenu(){
 return '<div class="column portals">'+portalGames.map(o=>'<button data-portal="'+o.id+'"><strong>'+o.title+'</strong><small>'+o.note+'</small></button>').join('')+'</div>'
}
