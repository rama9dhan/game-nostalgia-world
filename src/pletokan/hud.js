import {records} from '../storage.js'
import { arenaRecord } from "../../save-compat.js"
import {createElement, ChevronsRight, ShieldHalf, Tornado, Pause, ArrowLeft, Play, RotateCw, Crosshair, ChevronUp, ChevronDown, Trophy, Repeat2, Target, Shield, Wind, Zap, Check, X, Sparkles} from 'lucide'
import {Vector3} from 'three'
import {duration,winAt,arsenal,skills,cooldown,names} from './duel.js'
import {clear} from './floorplan.js'
import sheet from './clash.css?inline'

const icon=i=>createElement(i).outerHTML
const signs=[ChevronsRight,ShieldHalf,Tornado]
const keys=['Q','E','F']
const labels=['Turbo','Mika','Badai']
const logo='<strong class="pc-title">PLETOKAN<span>CLASH</span></strong>'
const record=arenaRecord
const best=()=>{try{return JSON.parse(records.getItem(record))||{}}catch{return {}}}
const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const press=(act,text,symbol,m='')=>`<button class="${m}" data-go="${act}">${icon(symbol)}${text}</button>`
const exit=press('exit','Kembali',ArrowLeft,'pc-exit')
const help=`<div class="pc-help"><div class="pc-key"><b>WASD</b> Terbang &nbsp; <b>Spasi</b> Naik &nbsp; <b>Shift</b> Turun<br><b>Mouse</b> Bidik &nbsp; <b>Klik kiri</b> Tembak &nbsp; <b>R</b> Isi ulang</div><div class="pc-touch">Geser kiri untuk bergerak, kanan untuk membidik. Atur tembakan otomatis di menu jeda.</div></div>`
const tagline=`<div class="pc-line">AULA SD TUA <i></i> 4 LAWAN 4 <i></i> ${time(duration)}</div>`
const set=(e,t)=>{if(e.textContent!==String(t))e.textContent=t}
const wing=team=>`<div class="pc-wing pc-t${team}">${[0,1,2,3].map(j=>`<span data-wing="${team*4+j}">${icon(Shield)}</span>`).join('')}</div>`
export function hud(root,touch,prefs){
 const overlay=document.createElement('div')
 overlay.className='pc-ui'
 if(touch)root.classList.add('mobile')
 const style=document.createElement('style');style.textContent=sheet;root.append(style,overlay)
 overlay.innerHTML=`<div class="pc-game" hidden>
  <div class="pc-hurt"></div>
  <div class="pc-score">${wing(0)}<b class="pc-t0">0</b><div>${logo}<time>3:30</time></div><b class="pc-t1">0</b>${wing(1)}</div>
  <span class="pc-goal">TARGET ${winAt}</span>
  <button class="pc-pause" data-go="pause" aria-label="Jeda">${icon(Pause)}</button>
  <div class="pc-feed"></div>
  <div class="pc-tags">${names.map((n,i)=>`<span class="pc-tag pc-t${i>>2}" hidden>${n}<i></i></span>`).join('')}</div>
  <div class="pc-ret">${icon(Crosshair)}<span>${icon(X)}</span></div>
  <div class="pc-arc" hidden></div><div class="pc-msg"></div><div class="pc-death"></div>
  <section class="pc-console">
   <div class="pc-vital"><b></b><div><i></i></div></div>
   <div class="pc-skills">${skills.map((s,i)=>`<button title="${s}" aria-label="${s}" data-skill="${i}"><kbd>${keys[i]}</kbd>${icon(signs[i])}<strong></strong><small>${labels[i]}</small></button>`).join('')}</div>
  </section>
  <button class="pc-ammo" data-hold="reload"><small></small><div>${icon(RotateCw)}<b></b><span></span></div><i></i></button>
  <div class="pc-key pc-hint">WASD · Terbang &nbsp; Spasi / Shift · Naik / turun &nbsp; R · Isi ulang</div>
  <div class="pc-touch">
   <div class="pc-stick" data-hold="stick"><i></i></div>
   <div class="pc-air"><button data-hold="up" aria-label="Naik">${icon(ChevronUp)}</button><button data-hold="down" aria-label="Turun">${icon(Zap)}</button></div>
   <button class="pc-fire" data-hold="fire" aria-label="Tembak">${icon(Target)}</button>
  </div>
 </div><div class="pc-layer" role="dialog" aria-label="Pletokan Clash" aria-modal="true"></div>`
 const $=s=>overlay.querySelector(s),all=s=>[...overlay.querySelectorAll(s)]
 const layer=$('.pc-layer'),game=$('.pc-game'),tags=all('.pc-tag'),bars=tags.map(e=>e.firstElementChild),wings=all('[data-wing]'),scores=all('.pc-score>b')
 const elapsed=$('time'),hp=$('.pc-vital b'),health=$('.pc-vital i'),power=all('[data-skill]'),nums=all('[data-skill] strong')
 const ammo=$('.pc-ammo b'),capacity=$('.pc-ammo span'),ammoType=$('.pc-ammo small'),cartridge=$('.pc-ammo i'),hurt=$('.pc-hurt')
 const ret=$('.pc-ret'),msg=$('.pc-msg'),death=$('.pc-death'),feed=$('.pc-feed'),tagBox=$('.pc-tags'),hint=$('.pc-hint')
 const projected=new Vector3()
 const arc=$('.pc-arc')
 let arcUntil=0,bearing=0
 function attack(from,p,yaw,t){
  bearing=Math.atan2(from.x-p.x,p.z-from.z)
  arcUntil=t+.92
 }
 function queued(k,current){
  set($('[data-weapon]'),arsenal[k].short+(current===k?' · aktif':' · saat hidup lagi'))
 }
 let damage=[],hitTo=0,messageTo=0
 function card(i){
  return `<button data-go="gun${i}" class="pc-pick">${icon(i?Repeat2:Zap)}<span>${arsenal[i].name}<small>${i?'3 peluru kertas per rentetan':'Jepretan cepat dan beruntun'} · ${arsenal[i].ammo} isi</small></span>${icon(Check)}</button>`
 }
 function show(mode,kind,sim){
  game.hidden=mode!=='play';layer.hidden=!game.hidden
  layer.className='pc-layer pc-'+(mode==='pause'?'paused':mode)
  if(!game.hidden){layer.replaceChildren();return}
  const b=best()
  if(mode==='choose'){
   layer.innerHTML=`${exit}<article>${logo}${tagline}<h2>Pilih mainanmu</h2>${card(0)}${card(1)}${press('start','Mulai duel',Play,'pc-main')}<p>Tim pertama dengan ${winAt} eliminasi menang.</p></article>
     <aside>${icon(Trophy)} Rekor pribadi &nbsp; <b>${b.kills||0} eliminasi</b></aside>${help}`
   pick(kind)
  }else if(mode==='pause'){
   layer.innerHTML=`<article>${tagline}<h1>Duel dijeda</h1><div class="pc-adjust"><label>Sensitivitas bidik <output>${Math.round(100*prefs.aim)}%</output>
<input type="range" data-aim min=".35" max="2.5" step=".05" value="${prefs.aim}"></label>
<label class="pc-touch"><input type="checkbox" data-auto ${prefs.auto?'checked':''}> Tembak otomatis</label></div>
<button data-go="switch">${icon(Repeat2)}<span>Ganti senjata<small data-weapon></small></span></button>${help}<div class="pc-list">${skills.map((s,i)=>`<p>${icon(signs[i])}<b>${keys[i]}</b> ${s}</p>`).join('')}</div>${press('resume','Lanjutkan',Play,'pc-main')}${press('start','Main ulang',RotateCw)}${press('exit','Keluar dari duel',ArrowLeft)}</article>`
   queued(kind,sim.me.kind)
  }else{
   const a=sim.me,[blue,red]=sim.score
   let personal=a.kills>(b.kills||0)
   b.kills=Math.max(a.kills,b.kills||0);b.wins=(b.wins||0)+Number(blue>red);b.matches=(b.matches||0)+1
   b.damage=Math.max(b.damage||0,Math.round(a.damage))
   try{records.setItem(record,JSON.stringify(b))}catch{}
   layer.innerHTML=`<article>${tagline}<h1>${blue>red?'Tim biru menang!':blue===red?'Duel seri':'Tim jingga menang'}</h1><div class="pc-total"><b class="pc-t0">${blue}</b> – <b class="pc-t1">${red}</b></div>
   <div class="pc-line">${icon(personal?Sparkles:Trophy)} ${personal?'REKOR BARU':'REKOR'} · ${b.kills} ELIMINASI</div>
   <div class="pc-results">${[a.kills,Math.round(a.damage),a.blocks].map((v,i)=>`<span><b>${v}</b>${['Eliminasi','Kerusakan','Diblokir'][i]}</span>`).join('')}</div>
   ${press('start','Main lagi',RotateCw,'pc-main')}${press('choose','Ganti mainan',Repeat2)}${press('exit','Kembali',ArrowLeft)}</article>`
  }
 }
 function pick(kind){all('.pc-pick').forEach((e,i)=>e.setAttribute('aria-pressed',i===kind))}
 function project(p){
  projected.copy(p).project(camera)
  return Math.abs(projected.z)<1&&Math.abs(projected.x)<1&&Math.abs(projected.y)<1
 }
 function place(el,dy){
  el.style.transform='translate('+Math.round((1+projected.x)*root.clientWidth*.5)+'px,'+Math.round((1-projected.y)*root.clientHeight*.5+dy)+'px) translate(-50%,-100%)'
 }
 function note(text,t){msg.style.color=text.startsWith('+')?'#77ffac':'';set(msg,text);messageTo=t+1.35}
 function hit(a,value,t){
  hitTo=t+.16
  let entry=damage.find(d=>d.a===a&&t-d.start<.21)
  if(!entry){
   const e=document.createElement('b');tagBox.append(e)
   entry={start:t,a,e,p:a.p.clone(),amount:0};damage.push(entry)
  }
  entry.amount+=value
  set(entry.e,Math.ceil(entry.amount))
 }
 function out(a,by,how,t){
  const e=document.createElement('div')
  e.innerHTML=`<b class="pc-t${by.team}">${by.name}</b>${icon(how==='vortex'?Tornado:how==='shield'?Shield:by.kind?Repeat2:Wind)}<b class="pc-t${a.team}">${a.name}</b>`
  e.dataset.expire=t+4.5;feed.prepend(e)
  if(feed.childElementCount>4)feed.lastChild.remove()
  if(!by.i)note('ELIMINASI  ·  '+a.name,t)
 }
 let camera
 function tick(sim,cam,lock){
  const t=sim.time,a=sim.me,g=arsenal[a.kind]
  camera=cam
  arc.hidden=t>=arcUntil||!!a.dead
  if(!arc.hidden){
   arc.style.transform='rotate('+(bearing-a.yaw)+'rad)'
   arc.style.opacity=Math.min(1,(arcUntil-t)*2.5)
  }
  set(elapsed,time(Math.max(0,Math.ceil(duration-t))))
  scores.forEach((e,i)=>set(e,sim.score[i]))
  set(hp,Math.ceil(a.hp)+' / 100 HP')
  health.style.transform='scaleX('+a.hp/100+')'
  health.classList.toggle('warn',a.hp<28)
  set(ammo,a.ammo);set(capacity,' / '+g.ammo)
  set(ammoType,a.reload?'Mengisi…':g.short)
  cartridge.style.transform='scaleX('+(a.reload?1-a.reload/g.reload:a.ammo/g.ammo)+')'
  for(let i=0;i<3;i++){
   const count=a.cd[i]
   power[i].classList.toggle('busy',count>0)
   power[i].style.setProperty('--cd',(count/cooldown[i]*100)+'%')
   set(nums[i],count?count<1?count.toFixed(1):Math.ceil(count):'')
  }
  sim.units.forEach((b,i)=>{
   const el=tags[i]
   wings[i].classList.toggle('out',b.dead>0)
   el.hidden=!i||!!b.dead||!project(b.p)||!clear(camera.position,b.p)
   if(el.hidden)return
   place(el,-Math.min(85,14+root.clientHeight*.53/b.p.distanceTo(camera.position)))
   bars[i].style.transform='scaleX('+b.hp/100+')'
  })
  damage=damage.filter(d=>{
   const age=t-d.start
   if(age>.68){d.e.remove();return false}
   d.e.hidden=!project(d.p)
   place(d.e,-age*78);d.e.style.opacity=Math.min(1,(.68-age)*5)
   return true
  })
  while(feed.lastChild&&+feed.lastChild.dataset.expire<t)feed.lastChild.remove()
  hurt.style.opacity=a.glow*3.4
  ret.classList.toggle('locked',lock)
  ret.classList.toggle('hit',hitTo>t)
  ret.hidden=!!a.dead;msg.hidden=t>messageTo||!!a.dead
  death.hidden=!a.dead
  if(a.dead)set(death,'Hidup lagi dalam '+Math.ceil(a.dead))
  hint.hidden=t>6
 }
 return {attack,queued,show,pick,tick,note,hit,out,reset(){
  damage.forEach(d=>d.e.remove());damage=[];feed.replaceChildren();arcUntil=hitTo=messageTo=0;set(msg,'')
 }}
}
