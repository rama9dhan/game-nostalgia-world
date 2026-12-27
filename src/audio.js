// All voices share the game's master bus, including weather and transients.
// The instrumental beds are locally bundled so the village also plays offline.
export function audio(opt){
 let ctx,bus,music,ambient,fx,hiss,active=false,period='morning',zone='home'
 let last=-1,lastCall=-30,lastMeow=-3,nextSong=0,nextFrog=0,nextDrop=0,storm=-1
 const beds=[],wind={},clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=(p,n,t=.12)=>p.setTargetAtTime(n,ctx.currentTime,t)
 function gain(to,level=0){
  const g=ctx.createGain();g.gain.value=level;g.connect(to);return g
 }
 function filter(freq,q=.6,type='bandpass'){
  const f=ctx.createBiquadFilter();f.frequency.value=freq;f.Q.value=q;f.type=type;return f
 }
 function spatial(to,pan){
  const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(to);return p
 }
 function layer(id,hz,q){
  const s=ctx.createBufferSource(),p=spatial(ambient,0),g=gain(p)
  s.buffer=hiss;s.loop=true;s.connect(filter(hz,q)).connect(g)
  s.start(0,Math.random()*3);wind[id]={g,p}
 }
 function sync(){
  if(!ctx)return
  smooth(bus.gain,active?opt.master:0,.045)
  smooth(music.gain,opt.music*.66)
  smooth(ambient.gain,opt.ambient)
  smooth(fx.gain,opt.effects)
 }
 function blend(){
  const mode=period==='night'?2:period==='evening'?1:0
  if(!beds[mode])return
  beds.forEach((b,i)=>smooth(b.gain,i===mode?1:0,.85))
 }
 async function bed(i){
  const mod=await [()=>import('./bed0.js'),()=>import('./bed1.js'),()=>import('./bed2.js')][i]()
  const data=Uint8Array.from(atob(mod.default),c=>c.charCodeAt(0)).buffer
  const source=ctx.createBufferSource()
  source.buffer=await ctx.decodeAudioData(data)
  source.loop=true;beds[i]=gain(music)
  source.connect(beds[i]);source.start()
  blend()
 }
 function start(){
  if(!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   bus=gain(ctx.destination);ambient=gain(bus);music=gain(bus);fx=gain(bus)
   hiss=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
   const a=hiss.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   layer('surf',480,.54);layer('swell',108,.78);layer('fair',630,2.7)
   layer('gust',360,1.1);layer('rain',3100,.45);layer('mist',790,.52)
   for(let i=0;i<3;i++)bed(i).catch(e=>console.warn('Musik tidak tersedia',e.message))
  }
  active=true;ctx.resume().catch(()=>{});sync()
 }
 function voice(hz,end,len,volume,delay=0,pan=0,wave='sine',to=ambient){
  const t=ctx.currentTime+delay,g=gain(spatial(to,pan))
  const s=wave==='noise'?ctx.createBufferSource():ctx.createOscillator()
  if(wave==='noise'){
   s.buffer=hiss;s.connect(filter(hz,end)).connect(g)
  }else{
   s.type=wave;s.frequency.setValueAtTime(hz,t)
   s.frequency.exponentialRampToValueAtTime(end,t+len*.74);s.connect(g)
  }
  g.gain.setValueAtTime(0,t).linearRampToValueAtTime(volume,t+Math.min(.023,len*.15))
   .exponentialRampToValueAtTime(.00001,t+len)
  s.start(t);s.stop(t+len+.02)
 }
 function position(x,z,az,night,t){
  if(!ctx||!active||ctx.currentTime-last<.045)return
  last=ctx.currentTime
  const dir=(a,b)=>((a-x)*Math.cos(az)-(b-z)*Math.sin(az))/(Math.hypot(a-x,b-z)+3)
  const shore=clamp((-x-8)/17)**2,waves=(.55+.31*Math.sin(t*1.39)+.14*Math.sin(t*2.97))
  const market=clamp(1-Math.hypot(x+3,z-26)/17),farm=clamp(1-Math.hypot(x-25,z-11)/15)
  const rain=opt.weather==='storm'?1:opt.weather==='rain'?.59:0
  function level(k,v,p=0){smooth(wind[k].g.gain,v);smooth(wind[k].p.pan,p)}
  level('surf',shore*waves*.54,dir(-29,z+4))
  level('swell',shore*(.21+.43*waves),dir(-30,z-6))
  level('fair',market*(.082+.025*Math.sin(t*5)),dir(-5,26))
  level('gust',(opt.season==='winter'?.13:.034)*(1+.36*Math.sin(t)),Math.sin(t*.47)*.43)
  level('rain',rain*.17,.24);level('mist',rain*.25,-.23)
  if(rain&&last>nextDrop){
   nextDrop=last+.04+Math.random()*.14
   voice(1600+Math.random()*2900,3,.11,.058*rain,0,Math.random()*2-1,'noise')
  }
  const flash=Math.floor((t+1)/9)
  if(opt.weather==='storm'&&storm>=0&&storm!==flash){
   const p=Math.random()-.5
   voice(237,.71,1.4,.74,.31,p,'noise')
   for(let i=0;i<5;i++)voice(90-i*7,.87,2.7,1.16-i*.15,.42+i*.29,p-i*.083,'noise')
  }
  storm=flash
  if(period==='morning'&&last-lastCall>39){
   lastCall=last
   for(const [a,b,l,d] of [[525,720,.25,0],[590,840,.24,.19],[670,870,.23,.36],[807,527,.97,.53]])
    for(const h of [1,2,3])voice(a*h,b*h,l,.046/h,d,dir(2,1),'triangle')
  }
  if(last>nextSong){
   nextSong=last+1+Math.random()*2.3
   const p=Math.random()*1.6-.8
   for(let i=0;i<4;i++){
    if(night>.15||farm>.1)voice(4150,4020,.075,.012*Math.max(night,farm),.083*i,p)
    else voice(1980+Math.random()*420,3490,.145,.014,i*.174,p)
    if(market>.1)voice(245+i*66,200,.34,.012*market,i*.14,dir(-2,26),'triangle')
   }
  }
  if(last>nextFrog&&farm+night>.62){
   nextFrog=last+2+Math.random()*4
   for(let i=0;i<3;i++)voice(316,165,.22,.031*(farm+night*.34),i*.148,dir(25,11),'triangle')
  }
  if(location.search.includes('stats'))window.soundStats={period,shore,rain,zone,loaded:beds.filter(Boolean).length,playing:ctx.state}
 }
 function effect(k){
  if(!active||!ctx)return
  const hit=(a,b,l,v,d=0,w='sine')=>voice(a,b,l,v,d,0,w,fx)
  if(k==='cycleBell'||k==='bell'){
   for(const d of k==='bell'?[0]:[0,.16]){
    hit(1395,1389,1.4,.14,d);hit(2234,2228,.64,.064,d);hit(3817,3817,.24,.025,d)
    hit(4600,1,.048,.096,d,'noise')
   }
  }else if(k==='horn'){
   for(const h of [324,407]){hit(h*.94,h,.48,.106,0,'triangle');hit(h*2,h*2,.32,.025)}
  }else if(k==='kick'||k==='step'){
   hit(133,62,.14,k==='kick'?.29:.07);hit(675,.7,.13,.098,0,'noise')
  }else{hit(870,364,.058,.05);hit(2350,1,.047,.058,0,'noise')}
 }
 document.addEventListener('pointerdown',e=>{if(e.target.closest?.('button'))effect('click')},true)
 return {start,sync,position,effect,stop(){active=false;sync()},
  setZone(v){zone=v},setTime(p){if(period!==p){period=p;blend()}},
  step(){effect('step')},meow(){
   if(!active||ctx.currentTime-lastMeow<1.4)return
   lastMeow=ctx.currentTime
   voice(570,908,.21,.094,0,.12,'triangle',fx);voice(898,443,.59,.087,.13,.12,'triangle',fx)
  }}
}
