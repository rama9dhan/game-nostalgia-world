// Inline loader: compositor-only leg, tail and body cycles start before WebGL.
export function runner(en){
 const legs=(front,far)=>'<g class="stride '+(front?'fore':'hind')+(far?' far':'')+'"><path d="'+(front?'M72 39L76 48 86 54H90':'M46 40L36 46 29 54H24')+'" stroke="'+(far?'#bc5921':'#e8882e')+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="8" fill="none"/></g>'
 return `<div id="postcard"><article><div class="trail"><i><svg viewBox="0 0 110 66" aria-hidden="true">
 <g class="bound"><path class="tail" d="M42 37Q29 31 22 19T7 21" fill="none" stroke="#e18227" stroke-linecap="round" stroke-width="8"/>
 ${legs(false,true)+legs(true,true)}
 <path d="M36 38C32 22 46 21 61 28Q79 23 82 38C78 54 43 53 36 38" fill="#f59e37"/>
 <path fill="#b65b32" d="M44 25L49 34L51 25M54 26L59 34L61 27"/>
 ${legs(false,false)+legs(true,false)}
 <path d="M68 31L66 13L77 19Q82 17 87 19L94 13L94 25Q105 40 87 43Q71 46 68 31" fill="#f6a53d" stroke="#ba5a1e" stroke-width="1.3"/>
 <ellipse cx="92" cy="36" rx="7" ry="5" fill="#fff1d5"/><circle cx="86" cy="29" r="2.6" fill="#512b21"/><circle cx="98" cy="34" r="2" fill="#512b21"/>
 <path stroke="#a5572e" stroke-width="2" d="M71 31L78 33M71 36L77 37M79 19L80 24M84 19L84 23"/></g></svg></i></div><h2>${en?'Entering the island':'Memasuki pulau'} <small>0%</small></h2></article></div>`
}