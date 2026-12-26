import {symbol} from './vectors.js'
import './arcade.css'

export function cabinet(id,done,rules,buttons){
 const host=document.createElement('section'),name={bmx:'Balap BMX',metro:'Metro Mini Drift',ketapel:'Ketapel Buah'}[id]
 host.id='arc11'
 host.className=id
 host.innerHTML=`<canvas aria-label="${name}"></canvas>
 <div class="a11-top"><b>${symbol(id)} <span>${name}</span></b><strong></strong><button aria-label="Jeda" data-hold>${symbol('pause')}</button></div>
 <div class="a11-hint"></div><footer>${buttons.map(([key,title])=>'<button data-key="'+key+'">'+(title.startsWith('@')?symbol(title.slice(1)):title)+'</button>').join('')}</footer>
 <article></article>`
 document.body.appendChild(host)
 const q=s=>host.querySelector(s),panel=q('article'),hint=q('.a11-hint'),keys=new Set(),abort=new AbortController()
 const listen=(o,e,f)=>o.addEventListener(e,f,{signal:abort.signal})
 let state='intro',frame,last=performance.now(),ttl=0,won=false,sound
 const key='gnw:best:'+id+':1'
 const best=()=>Number(localStorage.getItem(key))||0
 function overlay(body){
  panel.innerHTML='<small>'+symbol(id)+' KAMPUNG MELATI</small><h2>'+(state==='intro'?name:state==='pause'?'Jeda':won?'Selesai!':'Coba lagi')+'</h2><p>'+body+'</p><div><button data-out>Keluar</button><button data-start>'+symbol('play')+(state==='intro'?'Mulai':state==='pause'?'Lanjut':'Ulangi')+'</button></div>'
  panel.hidden=false
  keys.clear()
 }
 function pause(){
  if(state==='play'){state='pause';overlay(rules)}
  else if(state==='pause')start()
  else close()
 }
 function start(){
  if(state==='play'||state==='closed')return
  if(state!=='pause')ui.reset()
  state='play';panel.hidden=true;keys.clear();last=performance.now()
  ui.beep(550,.1)
 }
 function close(){
  if(state==='closed')return
  state='closed';abort.abort();cancelAnimationFrame(frame);ui.release?.();host.remove();sound?.close()
  delete window.trailStats
  done(won)
 }
 const ui={
  view:host.firstChild,keys,listen,back:pause,close,finish:close,
  get active(){return state==='play'},
  message(text,time=1.2){hint.textContent=text;ttl=time;hint.hidden=false},
  stats(text,obj){q('strong').textContent=text;window.trailStats={id,state,...obj}},
  beep(hz,len=.12){
   if(!ui.volume||!window.AudioContext)return
   sound??=new AudioContext()
   const osc=sound.createOscillator(),gain=sound.createGain(),t=sound.currentTime
   osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(hz*1.34,t+len)
   gain.gain.value=.08*ui.volume;gain.gain.exponentialRampToValueAtTime(.0001,t+len)
   osc.connect(gain);gain.connect(sound.destination);osc.start();osc.stop(t+len)
  },
  end(success,msg,score){
   state='over';won||=success
   if(score>best())localStorage.setItem(key,String(score))
   overlay(msg+'<br>Skor '+score+' &nbsp; / &nbsp; Rekor '+best())
  },
  run(){
   overlay(rules+(best()?'<br>Rekor '+best():''))
   function loop(t){
    const dt=Math.min(.068,Math.max(0,(t-last)/1000));last=t
    if(ui.active){ttl-=dt;hint.hidden=ttl<=0}
    ui.render(ui.active?dt:0,t/1000)
    frame=requestAnimationFrame(loop)
   }
   frame=requestAnimationFrame(loop)
  }
 }
 listen(host,'click',e=>{if(e.target.closest('[data-hold]'))pause();if(e.target.closest('[data-start]'))start();if(e.target.closest('[data-out]'))close()})
 for(const b of host.querySelectorAll('[data-key]')){
  listen(b,'pointerdown',e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)})
  for(const ev of ['pointerup','lostpointercapture','pointercancel'])listen(b,ev,()=>keys.delete(b.dataset.key))
 }
 listen(window,'keydown',e=>{
  if(e.code==='Enter'&&!e.repeat&&!ui.active){e.preventDefault();start()}
  if(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)){
   if(ui.active){e.preventDefault();keys.add(e.code)}
  }
 })
 listen(window,'keyup',e=>keys.delete(e.code))
 listen(window,'blur',()=>{keys.clear();if(ui.active)pause()})
 return ui
}
