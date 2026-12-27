import {createElement,Sun,CloudSun,CloudRain,CloudLightning,Cloud,Flower2,Leaf,Snowflake,Sunset,Moon,ChevronLeft,ChevronRight,Navigation2,Pause,Star,Coins,Flag,Lock,Map,Zap,Waves,Bike,BellRing,Disc3,Bus,Bookmark,Footprints,Hand,MoveUp,PartyPopper,PersonStanding,Armchair,Gamepad2,Target,Wind,X,Play,NotebookPen,Droplets,ArrowUpFromLine} from 'lucide'
const icons={morning:Sun,evening:Sunset,night:Moon,clear:CloudSun,rain:CloudRain,storm:CloudLightning,cloud:Cloud,flower:Flower2,leaf:Leaf,snow:Snowflake,left:ChevronLeft,right:ChevronRight,up:Navigation2,pause:Pause,star:Star,coin:Coins,flag:Flag,lock:Lock,map:Map,bolt:Zap,waves:Waves,bike:Bike,cycleBell:BellRing,brake:Disc3,metro:Bus,save:Bookmark,walk:Footprints,wave:Hand,jump:ArrowUpFromLine,cheer:PartyPopper,stretch:PersonStanding,sit:Armchair,game:Gamepad2,ketapel:Target,fan:Wind,close:X,play:Play,book:NotebookPen,drops:Droplets}
const svg={}
export function symbol(name){
 if(name==='board')return '<svg class="vec" viewBox="0 0 24 24" stroke-width="2" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M2 9q1 3 4 3h12q3 0 4-3"/><circle cx="7" cy="16" r="1.6"/><circle cx="17" cy="16" r="1.6"/></svg>'
 if(!svg[name])svg[name]=createElement(icons[name]||MoveUp,{class:'vec','stroke-width':2.3,'aria-hidden':'true'}).outerHTML
 return svg[name]
}
