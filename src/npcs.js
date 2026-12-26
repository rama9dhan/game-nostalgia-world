import * as T from 'three'
import {prepare,model,motion} from './village.js'
import {shadow} from './art.js'
import {symbol} from './vectors.js'
const places=[
 ['sari','Bu Sari','Pemilik warung','Casual',14.61,.61,1.62,[
  ['Jajan sepulang sekolah','Dulu setiap pulang sekolah anak-anak berebut es mambo di termos ini. Kalau balap BMX, ambil es warna-warni itu supaya melaju lebih cepat.'],
  ['Belajar congklak','Pilih lubang yang jumlah bijinya pas dengan jarak ke lumbungmu. Kalau biji terakhir masuk lumbung, kamu dapat giliran lagi.'],
  ['Titip pesan','Di depan Rumahku ada si oren. Tekan P di dekatnya untuk mengelus. Dia senang sekali kalau diajak jalan.']]],
 ['ronda','Pak Bambang','Penjaga pos ronda','Casual2',-11.62,1.82,1.83,[
  ['Jalan ke pantai','Ikuti jalan ke barat. Ada tiga celah di pagar rumput. Jalan tengah langsung menuju jembatan kayu di dermaga.'],
  ['Main karambol','Pakai tepi papan sebagai cermin. Bayangkan posisi lubang di balik sisi papan, lalu arahkan bidikanmu ke bayangannya.'],
  ['Kentongan','Waktu listrik padam dulu, warga kumpul di pos sambil bergantian keliling. Suara kentongan jadi penanda kami sudah lewat.']]],
 ['guru','Bu Lina','Guru SD Tunas Jaya','Formal',-12.42,12.37,1.69,[
  ['Rahasia SOS','Coba taruh O di tengah dua S. Sebelum menulis huruf baru, periksa juga arah diagonal.'],
  ['Kelas sore','Anak-anak dulu suka menyelipkan komik di antara buku pelajaran. Coba periksa rak di kamar, ada bacaan lama di sana.'],
  ['Catatan kampung','Semua tips yang kamu simpan bisa dibaca dari menu Jeda atau komputer di Rumahku.']]],
 ['udin','Bang Udin','Pedagang bakso','Worker',-6.21,27.68,1.73,[
  ['Pasar malam','Naik bianglala paling enak saat lampu pasar menyala. Di sini ada permainan lempar gelang, kaleng dan pancing botol.'],
  ['Bidik buah','Di dekat kebun ada ketapel. Tarik karetnya sedikit ke bawah untuk membidik tinggi. Hati-hati dengan sarang tawon.'],
  ['Gerobak dulu','Waktu baru jualan, mangkuk dipukul pakai sendok supaya anak-anak tahu gerobak sudah lewat.']]],
 ['nelayan','Pak Darto','Nelayan Teluk Melati','Farmer',-25.06,15.16,1.72,[
  ['Baca ombak','Saat perahu melayang, siapkan arah untuk mendarat. Coba ombak Klasik dulu sambil menghafal posisi pelampung.'],
  ['Menikmati laut','Kursi di bawah gazebo menghadap ke laut. Duduk sebentar dan tunggu warna langit berubah.'],
  ['Dari perahu ke pasar','Dulu kami membawa ikan dari perahu ke pasar pakai keranjang bambu di boncengan sepeda.']]],
 ['eko','Mas Eko','Penjaga toko mainan','Beach',12.23,12.13,1.74,[
  ['Tamiya','Waktu kecil kami menyusun lintasan dari kardus. Sekarang kamu bisa coba Mini 4WD di meja samping toko.'],
  ['Naik papan','Aktifkan papan lewat tombol bergambar skateboard atau tekan B. Belok pelan lalu tekan J untuk ollie.'],
  ['Jalur rahasia','Pintu merah muda dekat lapangan bisa membawamu ke balap Metro Mini. Pakai drift saat jalan menikung untuk mengisi tenaga.']]]
]
export const citizens=places.map(([id,name,job,model,x,z,height,topics])=>({id,name,job,model,x,z,height,topics,title:[name+' · '+job,name],kind:'villager'}))
export const neighborsReady=()=>prepare([...citizens.map(o=>o.model),'mini-skate__skateboard','mini-arcade__arcade-machine','mini-arcade__air-hockey'])
export function inhabit(parent,n){
 const root=model(parent,n.model,n.x,0,n.z,null,n.height)
 const animate=motion(root)
 const joints={}
 root.traverse(o=>{
  if(o.isBone)joints[o.name]=o
  if(!o.isMesh)return
  o.material=o.material.clone()
  const key=o.material.name
  if(/Skin/.test(key))o.material.color.setHex(0xcc855c)
  if(/Hair|Eyebrows/.test(key))o.material.color.setHex(0x311e19)
  if(n.id==='sari'&&key==='Orange')o.material.color.setHex(0xb94930)
  if(n.id==='guru'&&key==='LimeGreen')o.material.color.setHex(0x147362)
  if(n.id==='ronda'&&key==='LightBlue')o.material.color.setHex(0x364e52)
  if(n.id==='udin'&&key.startsWith('Worker'))o.material.color.setHex(key==='Worker_Vest'?0x89422e:0xf2ddab)
  o.material.roughness=.8
  if(o.material.emissive)o.material.emissive.copy(o.material.color).multiplyScalar(.12)
 })
 const shade=shadow(parent,n.x,n.z,.91,.58,.027)
 let greet=0,gesture=0
 const neutral=joints.Head?.quaternion.clone()
 const q=new T.Quaternion(),d=new T.Vector3(),axis=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 function aim(bone,tip,dx,dy,dz){
  if(!bone||!tip)return
  tip.getWorldPosition(b);bone.getWorldPosition(a)
  const inv=bone.parent.getWorldQuaternion(q).invert()
  axis.set(dx,dy,dz).normalize().applyQuaternion(root.quaternion).applyQuaternion(inv)
  d.subVectors(b,a).normalize().applyQuaternion(inv)
  bone.quaternion.premultiply(q.setFromUnitVectors(d,axis))
  bone.updateMatrixWorld(true)
 }
 return {root,greet(){greet=1.55},animate(t,dt,speed,yaw,s){
  shade.visible=root.visible
  shade.position.set(root.position.x,root.position.y+.027,root.position.z)
  root.rotation.y+=Math.atan2(Math.sin(yaw-root.rotation.y),Math.cos(yaw-root.rotation.y))*(1-Math.exp(-dt*4.8))
  greet=Math.max(0,greet-dt)
  gesture=T.MathUtils.damp(gesture,s.talk?1:0,6,dt)
  const wave=Math.min(1,greet*3,(1.55-greet)*3)
  if(neutral)joints.Head.quaternion.copy(neutral)
  animate(s.talk?'Yes':greet?'Wave':'Idle',dt,s.talk?.75:.85)
  const head=joints.Head
  if(head){neutral.copy(head.quaternion);head.rotation.x+=.047*Math.sin(t*2.42)+gesture*.06*Math.sin(t*6.28);head.rotation.z+=.04*Math.sin(t*1.75)}
  for(const side of ['L','R']){
   const k=side==='L'?1:-1,w=k<0?wave:0,arm=joints['UpperArm'+side],fore=joints['LowerArm'+side],hand=joints['Hand'+side]
   const talk=gesture*(.52+.3*Math.sin(t*4+k*1.4))
   aim(arm,fore,k*(.22+.49*w),-1+.84*w,.082+.052*Math.sin(t*2.4+k)+talk*.37)
   aim(fore,hand,k*(.04+.38*Math.sin(t*14)*w),-.86+w*1.9+talk*1.37,.15+talk*.79+.19*w)
  }
 }}
}
const key='gnw:catatan:1'
function records(){
 try{
  const arr=JSON.parse(localStorage.getItem(key)||'[]')
  return Array.isArray(arr)?arr.filter(v=>typeof v==='string'):[]
 }catch{return []}
}
export function remember(id){
 try{localStorage.setItem(key,JSON.stringify([...new Set([...records(),id])]))
 return records().includes(id)}catch{return false}
}
export function journal(){
 const entries=records().map(id=>{
  const [person,index]=id.split('/')
  const p=citizens.find(c=>c.id===person),tip=p?.topics[index]
  if(!Array.isArray(tip))return ''
  return '<section><small>'+p.name+' / '+p.job+'</small><h3>'+tip[0]+'</h3><p>'+tip[1]+'</p></section>'
 }).join('')
 return '<div class="journal">'+(entries||'<p>Belum ada catatan. Temui warga dan pilih Simpan ke Catatan saat mengobrol.</p>')+'</div>'
}
export function chat(n,i){
 const id=n.id+'/'+i
 return `<section class="citizen"><article><header><div><small>${n.job}</small><h2>${n.name}</h2></div><button data-act="close" aria-label="Tutup">${symbol('close')}</button></header>
 <p>${n.topics[i][1]}</p><nav>${n.topics.map(([label],k)=>'<button data-topic="'+k+'" aria-pressed="'+(k===i)+'">'+label+'</button>').join('')}</nav>
 <button data-remember="${id}">${symbol('save')}${records().includes(id)?'Tersimpan di Catatan':'Simpan ke Catatan'}</button></article></section>`
}
