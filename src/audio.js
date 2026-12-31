import {shores} from './island.js'
// All voices share the game's master bus, including weather and transients.
// The instrumental beds are locally bundled so the village also plays offline.
export function audio(opt){
 let seaFilter,bubbleAt=0,engine,engineGain,ctx,bus,music,ambient,fx,hiss,active=false,period='morning',zone='home'
 let wheelTick=-1,last=-1,lastCall=-39,lastMeow=-3,nextSong=0,nextFrog=0,nextDrop=0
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
  const url='/audio/kampung-'+i
  const r=await fetch(document.querySelector('meta[name=nostalgia-local]')?url:url+'.mp3',{signal:AbortSignal.timeout(2300)}).catch(()=>null)
  const asset=r?.ok&&r.status!==204?r:await fetch(url)
  if(!asset.ok)return
  const data=await asset.arrayBuffer()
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
   seaFilter=filter(20300,.62,'lowpass');seaFilter.connect(ctx.destination)
   bus=gain(seaFilter);ambient=gain(bus);music=gain(bus);fx=gain(bus)
   hiss=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
   const a=hiss.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   layer('fire',840,.54);layer('oceanFloor',224,1.08);layer('rotor',384,1.67)
   engine=ctx.createOscillator();engineGain=gain(ambient)
   engine.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,.71,1,.56,.24,.36,.14,.06])))
   engine.connect(filter(263,.9,'lowpass')).connect(engineGain);engine.start()
   layer('motor',128,5.3);layer('jet',680,1.6);layer('surf',480,.54);layer('swell',108,.78);layer('fair',630,2.7)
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
   const organic=to===ambient
   const variance=organic?.945+Math.random()*.11:1
   s.type=wave;s.frequency.setValueAtTime(hz*variance,t)
   if(organic){
    for(let i=1;i<=8;i++)s.detune.linearRampToValueAtTime(21*Math.sin(i*1.8)+Math.random()*16,t+i*len/8)
    s.frequency.exponentialRampToValueAtTime(hz*variance*1.094,t+len*.22)
   }
   s.frequency.exponentialRampToValueAtTime(end,t+len*.74);s.connect(g)
  }
  g.gain.setValueAtTime(0,t).linearRampToValueAtTime(volume,t+Math.min(.023,len*.15))
   .exponentialRampToValueAtTime(.00001,t+len)
  s.start(t);s.stop(t+len+.02)
 }
 // Short, aperiodic calls. Shape a glottal pulse and breath noise with
 // moving vocal resonances, then share the spatial bus with the landscape.
 function call(kind,volume,pan,delay=0,to=ambient){
  if(!ctx||volume<.0001)return
  const [seconds,pitches,resonance,rasp]={
    cat:[.695,[491,642,813,755,615,486,374],[980,1720,2810],.093],
    gull:[.78,[800,1550,1342,1121,924,761,639],[1690,2620,3450],.16],
    rooster:[1.51,[548,751,622,854,680,913,877,851,788,632,470],[1010,2080,3240],.19],
    hen:[.152,[611,748,464,289],[924,1815,2790],.22],
    cricket:[.064,[4361,4396,4259,4184],[4210,4700,6300],.056]
  }[kind]
  const sr=ctx.sampleRate,n=Math.ceil(seconds*sr),b=ctx.createBuffer(1,n,sr),out=b.getChannelData(0)
  const pitch=.94+Math.random()*.105
  let phase=0,last=0
  for(let i=0;i<n;i++){
    const f=i/n,u=f*(pitches.length-1),k=Math.floor(u),p=u-k
    const hz=pitches[k]+(pitches[k+1]-pitches[k])*p*p*(3-2*p)
    phase+=Math.PI*2*hz*pitch*(1+.016*Math.sin(i*42/sr)+.004*Math.random())/sr
    const grain=Math.random()*2-1
    const pulse=Math.sin(phase)+.34*Math.sin(phase*2+.51)+.127*Math.sin(phase*3+.7)+.041*Math.sin(phase*4)
    const env=Math.min(1,f*12)*Math.pow(1-f,.63)*(kind==='rooster'&&f<.524?.29+.71*Math.sin(31*f)**2:1)
    out[i]=(pulse*.59+rasp*(grain-last*.38))*env
    last=grain
  }
  const src=ctx.createBufferSource(),start=ctx.currentTime+delay
  src.buffer=b
  const bus=gain(spatial(to,pan),volume)
  src.connect(gain(bus,.39))
  for(const [i,hz] of resonance.entries()){
    const band=filter(hz,3+i)
    band.frequency.setValueAtTime(hz*.86,start)
    band.frequency.exponentialRampToValueAtTime(hz*1.13,start+seconds*.36)
    band.frequency.exponentialRampToValueAtTime(hz*.79,start+seconds)
    src.connect(band).connect(gain(bus,1.32/(1+i)))
  }
  src.start(start)
 }
 let nextGull=0,nextCat=0,nextHen=0,catPan=0
 function position(x,z,az,night,t,cats=[],flock=[],rpm=0,scooter=-1,fire=null,wet=false,copter=0,cab=false){
  if(!ctx||!active||ctx.currentTime-last<.045)return
  last=ctx.currentTime
  const dir=(a,b)=>((a-x)*Math.cos(az)-(b-z)*Math.sin(az))/(Math.hypot(a-x,b-z)+3)
  const distanceWheel=clamp(1-Math.hypot(x+12.66,z-21.77)/13)**2
  if(distanceWheel>0&&t>wheelTick){
    wheelTick=t+.83+Math.random()*.13
    const pan=dir(-12.66,21.77)
    voice(245,103,.11,.056*distanceWheel,0,pan,'noise')
    voice(90,61,.31,.033*distanceWheel,.04,pan)
    voice(720,458,.19,.011*distanceWheel,.13,pan,'triangle')
  }
  const distances=shores(x,z),edge=Math.min(...distances)
  const [sx,sz]=[[-29,z],[47,z],[x,-17],[x,43]][distances.indexOf(edge)]
  const nearest=list=>list.filter(o=>!o.active).map(o=>({dist:Math.hypot(o.x-x,o.z-z),pan:dir(o.x,o.z)})).sort((a,b)=>a.dist-b.dist)[0]
  const cat=nearest(cats),hen=nearest(flock.filter(o=>!o.bird))
  catPan=cat?.pan||0
  const shore=clamp(1-edge/17)**2,waves=(.55+.31*Math.sin(t*1.39)+.14*Math.sin(t*2.97))
  const market=clamp(1-Math.hypot(x+3,z-26)/17),farm=clamp(1-Math.hypot(x-25,z-11)/15)
  const rain=opt.weather==='storm'?1:opt.weather==='rain'?.59:0
  function level(k,v,p=0){smooth(wind[k].g.gain,v);smooth(wind[k].p.pan,p)}
  smooth(engine.frequency,(cab?44:36)+Math.max(0,scooter)*(cab?8:10)+(cab?3.4:1.7)*Math.sin(t*(cab?31:21)),.067)
  smooth(seaFilter.frequency,wet?580:20300,.081)
  level('oceanFloor',wet?.138:0)
  level('rotor',copter*(.094+.044*Math.sin(60*t)))
  if(wet&&t>bubbleAt){
   bubbleAt=t+1.42+Math.random()
   for(let i=0;i<4;i++)voice(202+i*38,474+Math.random()*350,.09,.05,i*.091,Math.random()*.34-.17)
  }
  smooth(engineGain.gain,scooter<0?0:.057+.018*Math.sin(t*42))
  const heat=fire?clamp(1-Math.hypot(x-fire.x,z-fire.z)/18):0,side=fire?dir(fire.x,fire.z):0
  level('fire',heat*(.21+.055*Math.cos(t*13)),side)
  if(heat&&Math.random()<.26)voice(700+Math.random()*2700,.1,.035+Math.random()*.1,.23*heat,0,side,'noise')
  level('motor',Math.sqrt(rpm)*.084*(.91+.09*Math.sin(t*63)))
  level('jet',rpm*.031)
  level('surf',shore*waves*.54,dir(sx,sz))
  level('swell',shore*(.21+.43*waves),dir(sx+2,sz-2))
  level('fair',market*(.082+.025*Math.sin(t*5)),dir(-5,26))
  level('gust',(opt.season==='winter'?.13:.034)*(1+.36*Math.sin(t)),Math.sin(t*.47)*.43)
  level('rain',rain*.17,.24);level('mist',rain*.25,-.23)
  if(rain&&last>nextDrop){
   nextDrop=last+.04+Math.random()*.14
   voice(1600+Math.random()*2900,3,.11,.058*rain,0,Math.random()*2-1,'noise')
  }

  if(period==='morning'&&last-lastCall>39){
   lastCall=last
   call('rooster',.068,hen?.pan||0)
  }
  if(cat?.dist<2.45&&last>nextCat&&last-lastMeow>2){
   nextCat=last+8+Math.random()*6;lastMeow=last
   const v=.087*(1-cat.dist/3.25)
   call('cat',v,catPan)
  }
  if(hen?.dist<4&&last>nextHen){
   nextHen=last+3.6+Math.random()*5
   for(let j=0;j<3;j++)call('hen',.067*(1-hen.dist/4.61),hen.pan,.153*j)
  }
  if(last>nextGull&&shore>.07){
   nextGull=last+5+Math.random()*6
   for(let i=0;i<2;i++){
    const side=(i?-.46:.46)+dir(sx,sz)*.46
    const v=shore*(1-.91*night)*.034
    call('gull',v,side,i*1.2)
   }
  }
  if(last>nextSong){
   nextSong=last+1+Math.random()*2.3
   const p=Math.random()*1.6-.8
   for(let i=0;i<4;i++){
    if(night>.15||farm>.1)call('cricket',.009*Math.max(night,farm),p,(.079+Math.random()*.008)*i)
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
 function effect(k,intensity=1){
  if(!active||!ctx)return
  const hit=(a,b,l,v,d=0,w='sine')=>voice(a,b,l,v,d,0,w,fx)
  if(k==='payphone'){
   hit(310,73,.083,.071,0,'noise');hit(2218,2130,.26,.065,.084);hit(3190,2913,.154,.05,.15)
   hit(425,425,1.236,.064,.33);hit(196,49,.078,.08,1.99,'noise')
  }else if(k==='rail'){hit(155,57,.12,.078*intensity,0,'noise');hit(367,184,.064,.034,.049)}
  else if(k==='thunder'){
   hit(190,21,2.6,.57,0,'noise');hit(91,27,2.37,.26,.13,'noise');hit(54,25,1.69,.064,.24)
  }else if(k==='dolphin'){
   hit(860,150,.38,.11*intensity,0,'noise')
   hit(1960,470,.23,.07*intensity,.07,'noise')
   hit(346,111,.21,.044*intensity,.03)
  }else if(k==='splash'){
   hit(1560,1.4,.23,.13,0,'noise');hit(493,180,.14,.07,.015);hit(2350,1,.15,.09,.07,'noise')
  }else if(k==='bajajHorn'){
   hit(302,294,.31,.11,0,'sawtooth');hit(395,384,.274,.115,.026,'triangle')
  }else if(k==='vespaHorn'){
   hit(379,368,.26,.16,0,'triangle');hit(468,457,.24,.099,0,'triangle')
  }else if(k==='cycleBell'||k==='bell'){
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
 const tap=e=>{if(e.target.closest?.('button'))effect('click')}
 document.addEventListener('pointerdown',tap,true)
 return {start,sync,position,effect,
   dispose(){
    document.removeEventListener('pointerdown',tap,true)
    this.stop()
    if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
   },
   stop(){active=false;sync()
    if(ctx){
     for(const p of [seaFilter.frequency,engineGain.gain,...Object.values(wind).map(v=>v.g.gain)]) {
       p.cancelScheduledValues(ctx.currentTime)
       p.setValueAtTime(p===seaFilter.frequency?20300:0,ctx.currentTime)
     }
    }},
  setZone(v){zone=v},setTime(p){if(period!==p){period=p;blend()}},
  step(){effect('step')},meow(){
   if(!active||ctx.currentTime-lastMeow<1.4)return
   lastMeow=ctx.currentTime
   call('cat',.11,catPan,0,fx)
  }}
}
