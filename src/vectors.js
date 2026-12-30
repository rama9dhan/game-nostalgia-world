import {createElement,Camera,FerrisWheel,Eye,Orbit,DoorOpen,Flame,Ship,Cat,Bird,Sun,CloudSun,CloudRain,CloudLightning,Cloud,Flower2,Leaf,Snowflake,Sunset,Moon,ChevronLeft,ChevronRight,Navigation2,Pause,Star,Coins,Flag,Lock,Map,Zap,Waves,Bike,BellRing,Disc3,Bus,Bookmark,Footprints,Hand,MoveUp,Gamepad2,Target,Wind,X,Play,NotebookPen,Droplets,ArrowUpFromLine} from 'lucide'
const icons={camera:Camera,wheel:FerrisWheel,pov:Eye,orbit:Orbit,fire:Flame,door:DoorOpen,boat:Ship,cat:Cat,bird:Bird,morning:Sun,evening:Sunset,night:Moon,clear:CloudSun,rain:CloudRain,storm:CloudLightning,cloud:Cloud,flower:Flower2,leaf:Leaf,snow:Snowflake,left:ChevronLeft,right:ChevronRight,up:Navigation2,pause:Pause,star:Star,coin:Coins,flag:Flag,lock:Lock,map:Map,bolt:Zap,waves:Waves,bike:Bike,cycleBell:BellRing,brake:Disc3,metro:Bus,save:Bookmark,walk:Footprints,wave:Hand,jump:ArrowUpFromLine,game:Gamepad2,ketapel:Target,fan:Wind,close:X,play:Play,book:NotebookPen,drops:Droplets}
const svg={}
export function symbol(name){
 if(name==='vespa')return '<svg class="vec" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M2 14q1-5 8-4l2 6h2l3-6-2-5h-2m4 1h2M4 8h6"/></svg>'
 if(name==='jump')return '<svg class="vec" viewBox="0 0 24 24" fill="currentColor"><circle cx="13" cy="4" r="2.5"/><path d="M2 6q0-2 2-1l5 3 7-1 4-6q2-.7 2 1l-4 7-3 2-1 3 5 2 2 5q0 2-2 2l-3-5-5-1-4 4-6-2q-1-2 1-3l4 1 3-5z"/></svg>'
 if(name==='sit')return '<svg class="vec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="4" r="2"/><path d="M8 9v4q0 2 2 2h6l3 6M9 8l4 4h4M4 10l1 8h8M6 18v3"/></svg>'
 if(name==='board')return '<svg class="vec" viewBox="0 0 24 24" stroke-width="2" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M2 9q1 3 4 3h12q3 0 4-3"/><circle cx="7" cy="16" r="1.6"/><circle cx="17" cy="16" r="1.6"/></svg>'
 if(!svg[name])svg[name]=createElement(icons[name]||MoveUp,{class:'vec','stroke-width':2.3,'aria-hidden':'true'}).outerHTML
 return svg[name]
}
