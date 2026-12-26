const games=['Rantai Kelereng','Benteng Bata']
const scoreKey=i=>'gnw:warnet:'+i
function best(i,score=0){
 try{
  const old=Number(localStorage.getItem(scoreKey(i)))||0
  if(score>old)localStorage.setItem(scoreKey(i),score)
  return Math.max(score,old)
 }catch{return score}
}
const colors=['#fc6b3a','#fcca33','#35cdd1','#db73e9','#8bce46']
export function warnet(el,opt){
 let phase='select',idx=0,raf,prev,ctx,cv,c,score,game,audio,age=0
 const held=new Set(),events=new AbortController()
 const listen=(s,cb)=>window.addEventListener(s,cb,{signal:events.signal})
 function sound(n){
  if(!window.AudioContext||!opt.master)return
  audio??=new AudioContext()
  const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain()
  o.type='triangle';o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(n*1.28,t+.056)
  v.gain.setValueAtTime(.086*opt.master,t);v.gain.exponentialRampToValueAtTime(.001,t+.16)
  o.connect(v).connect(audio.destination);o.start();o.stop(t+.17)
 }
 function select(){
  cancelAnimationFrame(raf);phase='select'
  el.innerHTML='<div class="arcSelect">'+games.map((g,i)=>'<button data-arc="'+i+'"><canvas width="270" height="125"></canvas><strong>'+g+'</strong><small>Rekor '+best(i)+'</small></button>').join('')+'</div>'
  el.querySelectorAll('canvas').forEach((board,i)=>{
   c=board.getContext('2d');c.fillStyle=i?'#0c2444':'#134542';c.fillRect(0,0,270,125)
   for(let j=0;j<(i?27:14);j++){
    if(i){c.fillStyle=colors[(j+1)%5];c.fillRect(10+j%9*28,11+Math.floor(j/9)*18,25,15)}
    else orb(20+17*j,50+28*Math.cos(j*.53),j%4,11)
   }
   if(i){orb(117,89,1,7);c.fillStyle='white';c.fillRect(107,106,62,6)}
   else orb(142,104,2,13)
  })
 }
 function orb(x,y,k,r=10){
  const g=c.createRadialGradient(x-r*.32,y-r*.43,.5,x,y,r)
  g.addColorStop(0,'#fff');g.addColorStop(.33,colors[k]);g.addColorStop(.79,colors[k]);g.addColorStop(1,'#192441')
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 const text=(s,x,y,sz=15)=>{c.fillStyle='#fff';c.font='900 '+sz+'px Nunito, sans-serif';c.textAlign='center';c.fillText(s,x,y)}
 function end(win){
  phase='end';best(idx,score)
  c.fillStyle='#04172bda';c.fillRect(0,0,600,340)
  text(win?'Hebat, kamu menang!':'Permainan usai',300,141,29)
  text('Skor '+score+'   •   Rekor '+best(idx),300,176,20)
  text('Ketuk untuk mengulang',300,218)
 }
 function chain(){
  const path=[]
  let last,dist=0
  for(let i=0;i<=1200;i++){
   const f=i/1200,a=f*3.2*Math.PI-1.6,x=293+(286-218*f)*Math.cos(a),y=169+(156-104*f)*Math.sin(a)
   if(last)dist+=Math.hypot(x-last.x,y-last.y)
   last={x,y}
   while(path.length<=dist)path.push(last)
  }
  const center=[293,169]
  let aim=-1.3,front=477,ammo=1,shot=null,combo=0,flashes=[]
  const balls=Array.from({length:23},(_,i)=>Math.floor(i*.56)%4)
  const at=i=>path[Math.max(0,Math.min(path.length-1,Math.floor(front-i*19)))]
  function burst(j){
   if(j<0||j>=balls.length)return false
   let l=j,r=j
   while(l>0&&balls[l-1]===balls[j])l--
   while(r<balls.length-1&&balls[r+1]===balls[j])r++
   if(r-l<2)return false
   const len=r-l+1
   for(let i=l;i<=r;i++)flashes.push({...at(i),a:.45,k:balls[i]})
   combo++;score+=len*30*combo;sound(380+combo*100);balls.splice(l,len);front=Math.max(0,front-len*19)
   if(l>0&&balls[l-1]===balls[l])burst(l-1)
   return true
  }
  function fire(){
   if(shot)return
   shot={x:center[0],y:center[1],vx:Math.cos(aim)*540,vy:Math.sin(aim)*540,k:ammo}
   ammo=balls[Math.floor(Math.random()*balls.length)]??1;sound(220)
  }
  return {fire,point(x,y){aim=Math.atan2(y-center[1],x-center[0])},tick(dt){
   aim+=(+held.has('ArrowRight')-held.has('ArrowLeft'))*dt*2.45
   front+=dt*(15+Math.min(age/9,12))
   c.lineJoin='round';c.beginPath()
   for(let j=0;j<path.length;j+=4)c.lineTo(path[j].x,path[j].y)
   c.strokeStyle='#418373';c.lineWidth=27;c.stroke();c.strokeStyle='#0e3030';c.lineWidth=22;c.stroke()
   const hole=path.at(-1);c.fillStyle='#000';c.beginPath();c.arc(hole.x,hole.y,16,0,7);c.fill()
   balls.forEach((k,i)=>{const p=at(i);orb(p.x,p.y,k)})
   if(shot){
    shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;orb(shot.x,shot.y,shot.k)
    let j=balls.findIndex((k,i)=>Math.hypot(at(i).x-shot.x,at(i).y-shot.y)<18)
    if(j!==-1){
     if(j+1<balls.length&&Math.hypot(at(j+1).x-shot.x,at(j+1).y-shot.y)<Math.hypot(at(j).x-shot.x,at(j).y-shot.y))j++
     balls.splice(j,0,shot.k);shot=null;front+=19
     if(!burst(j)){combo=0;sound(141)}
     if(!balls.includes(ammo))ammo=balls[0]??0
    }else if(shot.x<0||shot.x>600||shot.y<0||shot.y>340){shot=null;combo=0}
   }
   for(const f of flashes){f.a-=dt;orb(f.x,f.y-30*(.45-f.a),f.k,Math.max(.1,22*f.a))}
   flashes=flashes.filter(f=>f.a>0)
   c.save();c.translate(...center);c.rotate(aim)
   c.fillStyle='#ffc267';c.fillRect(0,-8,28,16);c.fillStyle='#fde5b7';c.fillRect(25,-10,5,20);c.restore()
   orb(...center,ammo,17);text('Kombo ×'+Math.max(1,combo),70,323)
   if(!balls.length||front>=path.length-1)end(!balls.length)
  }}
 }
 function bricks(){
  const tiles=Array.from({length:50},(_,i)=>({x:20+i%10*56,y:24+Math.floor(i/10)*23,k:Math.floor(i/10)}))
  let x=300,y=277,vx=0,vy=0,pad=300,life=3,extra=0,bonus=[]
  const fire=()=>{if(!vy){vx=106;vy=-231;sound(200)}}
  return {fire,point(a){pad=a},tick(dt){
   extra=Math.max(0,extra-dt)
   const half=extra?79:48
   pad=Tclamp(pad+dt*380*(+held.has('ArrowRight')-held.has('ArrowLeft')),half,600-half)
   if(!vy){x=pad;y=289;text('Ketuk untuk mulai',300,215)}
   const oldY=y
   x+=vx*dt;y+=vy*dt
   if(x<8||x>592){vx=x<8?Math.abs(vx):-Math.abs(vx);sound(281)}
   if(y<8)vy=Math.abs(vy)
   if(vy>0&&y>=291&&oldY<=291&&Math.abs(x-pad)<half+5){
    const angle=(x-pad)/half*1.05;vx=Math.sin(angle)*290;vy=-Math.cos(angle)*290;sound(300)
   }
   for(const b of tiles){
    if(b.hit)continue
    c.fillStyle=colors[b.k];c.beginPath();c.roundRect(b.x,b.y,52,19,4);c.fill()
    c.fillStyle='#ffffff55';c.fillRect(b.x+4,b.y+2,43,3)
    if(x>b.x-7&&x<b.x+59&&y>b.y-7&&y<b.y+26&&vy){
     if(oldY<=b.y-7||oldY>=b.y+26)vy*=-1;else vx*=-1
     b.hit=true;score+=20;sound(550-b.k*69)
     if(score%80===0)bonus.push({x:b.x+26,y:b.y})
    }
   }
   for(const b of bonus){b.y+=dt*124;orb(b.x,b.y,4,9);if(Math.abs(b.y-302)<10&&Math.abs(pad-b.x)<half){b.y=400;extra=9;score+=40;sound(791)}}
   bonus=bonus.filter(b=>b.y<340)
   orb(x,y,1,8);c.fillStyle=extra?'#99ed56':'#fff3c2';c.beginPath();c.roundRect(pad-half,299,half*2,12,6);c.fill()
   text('Bola '+life,54,332)
   if(y>350){vx=vy=0;life--;sound(112)}
   if(life<=0||tiles.every(b=>b.hit))end(life>0)
  }}
 }
 const Tclamp=(x,a,b)=>Math.min(b,Math.max(x,a))
 function start(k){
  cancelAnimationFrame(raf);idx=k;score=0;age=0;phase='play'
  el.innerHTML='<div class="warnet"><div><button data-list>Daftar</button><b></b><button data-arc="'+k+'">Ulang</button></div><canvas width="1200" height="680"></canvas><small>'+(k?'Gerakkan papan dan tangkap bola hijau untuk memperlebar papan.':'Bidik dan ketuk atau tekan panah dan Spasi. Satukan tiga kelereng sewarna sebelum masuk lubang.')+'</small></div>'
  cv=el.querySelector('canvas');c=cv.getContext('2d');c.scale(2,2)
  game=k?bricks():chain();prev=performance.now()
  const aim=e=>{const r=cv.getBoundingClientRect();game.point((e.clientX-r.left)*600/r.width,(e.clientY-r.top)*340/r.height)}
  cv.onpointermove=aim
  cv.onpointerdown=e=>{if(phase==='end')return start(k);aim(e);game.fire()}
  loop(prev)
 }
 function loop(now){
  if(!el.isConnected||phase!=='play')return
  const dt=Math.min((now-prev)/1000,.03);prev=now;age+=dt
  c.fillStyle=idx?'#101e3c':'#155246';c.fillRect(0,0,600,340)
  game.tick(dt)
  el.querySelector('b').textContent=games[idx]+'  /  '+score
  if(location.search.includes('stats'))window.arcStats={idx,phase,score}
  if(phase==='play')raf=requestAnimationFrame(loop)
 }
 el.onclick=e=>{
  const d=e.target.closest('button')?.dataset
  if(!d)return
  if('arc'in d){best(idx,score);start(+d.arc)}
  if('list'in d){best(idx,score);select()}
 }
 listen('keydown',e=>{
  if(phase==='select')return
  if(['Space','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();held.add(e.code)}
  if(e.code==='Space'&&!e.repeat){if(phase==='end')start(idx);else game.fire()}
 })
 listen('keyup',e=>held.delete(e.code))
 select()
 return ()=>{if(phase!=='select')best(idx,score);cancelAnimationFrame(raf);events.abort();if(audio)audio.close();delete window.arcStats}
}
