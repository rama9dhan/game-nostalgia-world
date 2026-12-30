// A single bus per session. All sound sources stop with the context.
export function sound(opt){
 const abort=new AbortController()
 let ctx,noise,out,loop,alive=true
 async function play(){
  if(!alive||!window.AudioContext)return
  if(ctx)return ctx.resume()
  ctx=new AudioContext()
  out=ctx.createGain()
  out.gain.value=opt.effects*opt.master*.86
  out.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
  if(!opt.music||!opt.master)return
  // The local launcher can serve the same MP3 under an extensionless URL
  // for browsers that stall when fetching media by extension.
  const attempt=new AbortController()
  const deadline=setTimeout(()=>attempt.abort(),1300)
  abort.signal.addEventListener('abort',()=>attempt.abort(),{once:true})
  let response
  try{
   response=await fetch(document.querySelector('meta[name=nostalgia-local]')?'/audio/pletokan-bgm':'/audio/pletokan-bgm.mp3',{signal:attempt.signal})
  }catch(e){if(!attempt.signal.aborted)throw e}
  finally{clearTimeout(deadline)}
  if(!alive)return
  if(!response||response.status===204)response=await fetch('/audio/pletokan-bgm',{signal:abort.signal})
  if(!alive||!response.ok)return
  const song=await ctx.decodeAudioData(await response.arrayBuffer())
  if(!alive)return
  loop=ctx.createBufferSource()
  loop.buffer=song
  const volume=ctx.createGain()
  volume.gain.value=opt.music*opt.master*.44
  loop.connect(volume).connect(ctx.destination)
  loop.loop=true;loop.start()
 }
 function cue(type,a,me){
  if(!alive||!ctx||ctx.state!=='running'||!out.gain.value)return
  const far=a&&a!==me,vol=far?.28/(1+a.p.distanceTo(me.p)*.13):1
  const now=ctx.currentTime
  function tap(wave,hz,end,len,gain,delay=0){
   const time=now+delay
   const bus=ctx.createGain()
   const hiss=wave==='noise'
   const src=hiss?ctx.createBufferSource():ctx.createOscillator()
   const node=hiss?ctx.createBiquadFilter():src
   if(hiss){src.buffer=noise;src.connect(node);node.type='bandpass';node.Q.value=1.35}
   else src.type=wave
   node.frequency.setValueAtTime(hz,time);node.frequency.exponentialRampToValueAtTime(end,time+len)
   bus.gain.setValueAtTime(.00001,time)
   bus.gain.linearRampToValueAtTime(gain*vol,time+Math.min(.07,len*.05))
   bus.gain.exponentialRampToValueAtTime(.00001,time+len)
   node.connect(bus).connect(out);src.start(time);src.stop(time+len+.02)
  }
  switch(type){
   case 'fire':
    if(a.kind){
     tap('sine',600+30*Math.random(),96,.172,.42)
     tap('triangle',972,230,.09,.16,.008)
     tap('noise',1500,620,.15,.51)
    }else{
     tap('triangle',250+Math.random()*40,987,.064,.26)
     tap('sine',860,213,.174,.18,.032)
     tap('noise',3600,2250,.061,.33)
    }break
   case 'dash':tap('triangle',164,1231,.165,.31);tap('noise',530,4450,.63,.68);break
   case 'shield':tap('noise',4500,1210,.09,.7);tap('sine',1360,1450,.18,.2);tap('triangle',145,213,1.85,.12);break
   case 'block':tap('sine',1476,610,.24,.22);tap('noise',2889,5200,.1,.33);break
   case 'vortex':for(let i=0;i<5;i++)tap('noise',i%2?1670:250,i%2?400:1310,1.74,.57,i*.65);break
   case 'reload':tap('noise',612,4700,.46,.4);tap('noise',3420,234,.125,.52,.85);break
   case 'hit':tap('sine',1120,1515,.12,.19);break
   case 'hurt':tap('noise',530,245,.28,.56);tap('sine',102,75,.23,.26);break
   case 'out':tap('noise',1500,100,.76,.61);tap('sine',327,52,.51,.28);break
   case 'pickup':tap('sine',670,1050,.14,.17);tap('sine',980,1610,.26,.13,.085);break
   case 'spawn':tap('sine',318,912,.29,.16);break
  }
 }
 return {status:()=>[ctx?.state,!!loop],play:()=>play().catch(()=>{}),pause(){ctx?.suspend()},cue,dispose(){alive=false;abort.abort();loop?.stop();ctx?.close()}}
}
