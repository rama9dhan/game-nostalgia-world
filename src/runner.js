export function runner(en){
 return `<div id="postcard" class="lagoon"><article aria-live="polite">
 <h2>${en?'Loading the island':'Memuat pulau'} <small>0%</small></h2>
 <div class="trail"><i></i></div>
 <svg class="ginger" viewBox="0 0 148 126" aria-hidden="true">
 <defs>
 <radialGradient id="marmalade" cx=".5" cy=".68" r=".65"><stop stop-color="#ffefaf"/><stop offset=".65" stop-color="#ffb447"/><stop offset="1" stop-color="#e97822"/></radialGradient>
 <radialGradient id="cream"><stop stop-color="#fffdf3"/><stop offset="1" stop-color="#ffedc6"/></radialGradient>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
 <path fill="url(#marmalade)" stroke="#c06227" stroke-width="2" d="M17 58Q12 2 24 6Q36 7 53 25Q74 20 95 25Q115 4 125 6Q135 10 130 57Q153 109 75 119Q-4 111 17 58Z"/>
 <path fill="#ea805b" stroke="#ffca72" stroke-width="5" d="M23 48L24 15Q32 17 45 30Z M125 48L124 15Q115 17 103 30Z"/>
 <path fill="#c45b21" d="M66 24Q74 69 82 24M52 26Q64 64 63 24M85 24Q86 62 96 26M15 60L33 68L13 67M12 72L31 76L13 81M133 60L115 68L135 67M136 72L117 76L135 81"/>
 <path fill="url(#cream)" d="M20 93Q26 76 51 79Q74 59 96 79Q123 76 128 93Q112 117 74 117Q36 116 20 93"/>
 <path stroke="#64311d" fill="none" stroke-width="5" d="M36 68Q46 55 56 68 M92 68Q102 55 112 68"/>
 <path d="M65 78Q74 74 83 78Q74 93 65 78" fill="#ae5542"/>
 <path stroke="#7e4129" fill="none" stroke-width="3" d="M74 84Q67 96 60 88M74 84Q81 96 88 88"/>
 <path stroke="#ff9f83" stroke-width="6" d="M35 77L47 77M101 77L113 77"/>
 <path fill="none" stroke="#fff6cd" stroke-width="2" d="M30 86L2 83M31 91L8 96M118 86L146 83M117 91L140 96"/>
 </g></svg></article></div>`
}
