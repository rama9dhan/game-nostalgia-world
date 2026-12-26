import {cabinet} from './arcade-shell.js'
export function sling(opt,done){
 const ui=cabinet('ketapel',done,'Petik delapan buah sebelum waktu habis. Ketuk buah atau tarik karet ketapel ke belakang, lalu lepas. Hindari kaca dan sarang tawon. Tembakan beruntun menggandakan poin.',[])
 ui.volume=opt.master
 const canvas=ui.view,a=canvas.getContext('2d')
 const {sin,cos,PI,hypot}=Math
 const W=1200,H=760,cx=600,cy=609
 let fruits,shot,targets,combo,score,time,aim,drag,burst,bees,scale,ox,oy,hits,shards
 let seed=817
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 function oval(x,y,w,h,c,r=0){a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,r,0,PI*2);a.fill()}
 function path(points,c,width=0){
  a.beginPath();points.forEach(([x,y])=>a.lineTo(x,y));a.lineCap='round';a.lineJoin='round'
  if(width){a.strokeStyle=c;a.lineWidth=width;a.stroke()}else{a.fillStyle=c;a.fill()}
 }
 function rect(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
 function grad(y,h,top,bottom){
  const g=a.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);return g
 }
 const fruitPos=[[199,253],[338,174],[387,337],[242,417],[501,263],[717,235],[901,155],[842,354],[999,296],[955,454],[637,344],[1094,221]]
 const hazards=[[142,367,'nest'],[828,243,'nest'],[417,480,'glass'],[766,491,'glass']]
 ui.reset=()=>{
  fruits=fruitPos.map(([x,y],i)=>({x,y,type:i%3,r:33}))
  targets=fruits.concat(hazards.map(([x,y,type])=>({x,y,type,r:type==='nest'?38:53})))
  shot=drag=null;aim=velocity(387,337);combo=score=bees=hits=0;time=60;burst=[];shards=[]
 }
 function velocity(x,y){return {x:(x-cx)/.74,y:(y-cy-219.04)/.74}}
 const arc=(v,t)=>[cx+v.x*t,cy+v.y*t+400*t*t]
 function pointer(e){
  const x=(e.clientX-ox)/scale,y=(e.clientY-oy)/scale
  if(drag?.pull){
   const dx=x-cx,dy=y-cy,f=Math.min(1,157/(hypot(dx,dy)||1))
   return {x:-dx*7.3*f,y:-Math.max(35,dy)*7.3*f}
  }
  return velocity(x,y)
 }
 ui.listen(canvas,'pointerdown',e=>{
  if(!ui.active||shot||drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,pull:hypot((e.clientX-ox)/scale-cx,(e.clientY-oy)/scale-cy)<112};aim=pointer(e)
 })
 ui.listen(canvas,'pointermove',e=>{if(ui.active&&!shot)aim=pointer(e)})
 ui.listen(canvas,'pointercancel',()=>drag=null)
 ui.listen(canvas,'pointerup',e=>{
  if(!drag||!ui.active||e.pointerId!==drag.id)return
  aim=pointer(e);shot={...aim,t:0};drag=null;ui.beep(310)
 })
 function scenery(){
  seed=2011
  rect(-1200,-1800,3600,3000,grad(0,630,'#5ec1e2','#ffecb5'))
  for(let i=0;i<22;i++)oval(500+random()*338,143+random()*70,70,32,'#fff9d74a')
  for(let j=0;j<3;j++)for(let i=-2;i<11;i++)oval(i*157,424+j*45+random()*68,152,174-j*24,['#67b0a8','#5d9683','#42826a'][j])
  rect(-2000,532,5400,2000,grad(532,372,'#d59d63','#ffe3a8'))
  path([[-50,533],[432,535],[96,760],[-50,760]],'#a2b557')
  path([[830,532],[1500,532],[1500,760],[1115,760]],'#698d42')
  for(const [x,y,type] of hazards)if(type==='glass'){
   rect(x-117,y-69,228,151,'#fbe3a4')
   rect(x-117,y-76,230,35,'#bd7f56')
   path([[x-148,y-52],[x-45,y-138],[x+62,y-138],[x+145,y-52]],'#953c33')
   for(let i=-8;i<=8;i++)path([[x+i*13,y-91],[x+i*16,y-56]],'#db6741',9)
   rect(x-64,y-48,128,103,'#743f32')
   rect(x-57,y-40,114,88,grad(y-40,88,'#4f93b2','#b8eee7'))
   for(const i of [-41,8])path([[x+i,y+15],[x+i+23,y-19]],'#d8f6f3',5)
   rect(x-5,y-42,10,93,'#734335');rect(x-71,y+51,142,11,'#a35639')
  }
  for(let s of [-1,1]){
   const x=cx+s*525
   oval(x,600,254,42,'#67593150')
   path([[x+64,604],[x+45,238],[x-32,215],[x-52,607]],'#643931')
   for(let i=0;i<16;i++){
    let xx=x+random()*87-47
    path([[xx+s*17,594],[xx,441],[xx-8,285]],i%2?'#8e5337':'#a86238',8)
   }
   for(let j=0;j<7;j++)path([[x,422],[x-s*108,309],[x-s*(176+j*49),245-j%3*48]],'#714431',31-j*2)
   for(let i=0;i<124;i++){
    let px=x-s*(random()*596-108),py=random()*263+28
    oval(px,py,55+random()*66,54+random()*40,py>209?'#186347':py>138?'#328043':'#60a33b')
   }
   for(let j=0;j<740;j++){
    const xx=x-s*(random()*645-132),yy=random()*344-8
    oval(xx,yy,7+random()*12,4+random()*6,['#dafa6f55','#214c3233','#88de4255','#12493255'][j%4],random()*2.7)
   }
   for(let j=0;j<220;j++){
    const xx=x-s*(random()*364-135),yy=random()*113+561
    oval(xx,yy,4+random()*6,15+random()*14,j%2?'#579134':'#89b537',random()*2-1)
   }
  }
  for(let i=0;i<73;i++)oval(random()*1200,571+random()*178,random()*8+3,2,'#8d65302b')
 }
 function paintFruit(x,y,j,spin){
  a.save();a.translate(x,y);a.rotate(spin)
  const g=grad(-25,53,['#fff45a','#fdac87','#dafa61'][j],['#fa8010','#c12c32','#4d9e34'][j])
  oval(2,4,25,30,'#562d1e88',.3);oval(0,0,24,29,g,.3)
  oval(-7,-9,5,10,'#fffad882',.43);oval(15,-28,18,7,'#8cd346',-.4)
  path([[0,-24],[4,-37]],'#814b29',4);a.restore()
 }
 function burstAt(o){
  if(o.type==='nest'){bees=2.5;combo=0;score=Math.max(0,score-200);time=Math.max(0,time-4);ui.message('Disengat tawon!   −4 dtk');ui.beep(96,.82)}
  else if(o.type==='glass'){
   combo=0;score=Math.max(0,score-220);ui.message('Kaca pecah   −220')
   for(let i=0;i<12;i++){ui.beep(1100+random()*2300,.04+random()*.22)
    shards.push([o.x,o.y,cos(i)*46,sin(i)*39])}
  }else{
   hits++;combo=Math.min(5,combo+1);score+=100*combo
   ui.message(['Mangga','Jambu air','Jambu biji'][o.type]+'   +'+100*combo+'   /   Kombo '+combo,.91)
   ui.beep(430+combo*89)
   o.hit=true
   burst.push({...o,vy:-173,vx:100*(random()-.5),age:0})
  }
  for(let i=0;i<21;i++)burst.push({x:o.x,y:o.y,vy:-542*random(),vx:673*(random()-.5),age:0,c:o.type==='glass'?'#bbf1ff':['#ffe86c','#ff8c24','#ee5945'][i%3]})
 }
 const bg=document.createElement('canvas')
 bg.width=W;bg.height=H
 ui.reset()
 let staticLayer=false
 ui.render=(dt,t)=>{
  if(!staticLayer){
   canvas.width=W;canvas.height=H;scenery();bg.getContext('2d').drawImage(canvas,0,0);staticLayer=true
  }
  const ratio=Math.min(2,devicePixelRatio)
  const w=innerWidth,h=innerHeight
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  scale=Math.min(w/W,h/H);ox=(w-W*scale)/2;oy=(h-H*scale)/2
  a.setTransform(ratio,0,0,ratio,0,0)
  rect(0,0,w,h,grad(0,h,'#144d48','#112e35'))
  a.translate(ox,oy);a.scale(scale,scale);a.drawImage(bg,0,0)
  time=Math.max(0,time-dt);bees=Math.max(0,bees-dt)
  for(const o of targets)if(!o.hit){
   const {x,y,type}=o
   if(type==='glass')continue
   path([[x,y],[x+7,y-83]],'#48652c',4)
   if(type==='nest'){
    for(let j=-3;j<=3;j++)oval(x,y+j*10,37-j*j*2,13,j%2?'#e2a142':'#bc7325')
    oval(x+12,y+8,12,10,'#543324')
    for(let j=0;j<(bees?35:4);j++){
     const px=(bees?cx:x)+sin(t*5+j)*((bees?210:40)+j*2),py=(bees?cy-100:y)+cos(j*2.57+t*4)*(bees?173:42)
     oval(px,py-6,7,4,'#f4ffff');oval(px,py,10,6,'#ffcb29');rect(px-2,py-6,4,12,'#372428')
    }
   }else paintFruit(x,y,type,.14*sin(t*2+y))
  }
  for(const [x,y,dx,dy] of shards)path([[x,y],[x+dx*.59,y+dy*.5],[x+dx,y+dy]],'#eefefa',1.7)
  for(const p of burst){
   p.age+=dt;p.vy+=1060*dt;p.x+=p.vx*dt;p.y+=p.vy*dt
   if(p.c)oval(p.x,p.y,4,7,p.c,p.age*7);else paintFruit(p.x,p.y,p.type,p.age*6)
  }
  burst=burst.filter(p=>p.age<1.26)
  if(shot){
   for(let n=0;n<6&&shot;n++){
    shot.t+=dt/6
    const [x,y]=arc(shot,shot.t),o=targets.find(o=>!o.hit&&hypot(x-o.x,y-o.y)<o.r+5)
    oval(x,y,10,10,'#3d2b2c')
    if(o){burstAt(o);shot=null}
    else if(y>721||x<0||x>W||shot.t>2.6){shot=null;combo=0}
   }
  }else if(ui.active)for(let j=1;j<28;j++)oval(...arc(aim,j*.039),4,4,j%2?'#ffed8e':'white')
  const sx=shot?cx:cx-aim.x*.107,sy=shot?cy:cy-aim.y*.107
  for(let s of [-1,1]){
   const line=[[cx,752],[cx,684],[cx+65*s,632],[cx+72*s,cy]]
   path(line,'#72331e',36);path(line,'#d78737',26);path(line,'#fba854',10)
   path([[cx+72*s,cy],[sx,sy]],'#481e20',13);path([[cx+72*s,cy-3],[sx,sy-3]],'#ee6350',6)
  }
  oval(sx,sy,19,14,'#492731')
  if(!shot)oval(sx,sy-8,12,11,'#696173')
  const f=fruits.find(o=>!o.hit)||fruits[0]
  ui.stats(score+' poin   ·   '+hits+'/8   ·   '+Math.ceil(time)+' dtk',{time,score,hits,fruit:{x:ox+scale*f.x,y:oy+scale*f.y}})
  if(ui.active&&(time<=0||hits>=8))ui.end(hits>=8,hits+' buah dipetik',score+Math.floor(time)*10)
 }
 ui.run()
 return ui
}
