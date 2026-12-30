const nouns={rumah:'house',pos:'guard post',sekolah:'school',warung:'shop',toko:'toy store',pohon:'tree',gerobak:'cart',pagar:'fence',tenda:'stall',jembatan:'bridge',dermaga:'pier',gazebo:'gazebo',payung:'parasol',bianglala:'Ferris wheel',meja:'table',properti:'prop',lampu:'light',kendaraan:'vehicle',bangku:'bench',pintu:'door',papan:'sign',kios:'booth',perahu:'boat'}
const labels={
  torch:['Mode Obor · Bakar Pulau','Torch mode · Light the island'],off:['Simpan obor','Put away torch'],reset:['Padamkan & Pulihkan Pulau','Extinguish & restore island'],
  cat:['Gendong','Pick up'],pet:['Elus','Pet'],drop:['Turunkan','Put down'],seat:['Duduk','Sit'],stand:['Berdiri','Stand'],
  down:['Turun','Get off'],vespa:['Naik Vespa','Ride Vespa'],bike:['Naik Sepeda','Ride bike'],board:['Naik Skateboard','Ride skateboard'],
  boat:['Naik kapal','Board boat'],surf:['Selancar','Surf'],swim:['Berenang','Swim'],jump:['Lompat','Jump'],
  bedroom:['Masuk','Enter'],portal:['Pintu Ajaib','Magic door'],play:['Main','Play'],wheel:['Naik Bianglala','Ferris wheel'],
  snap:['Jepret','Capture'],pause:['Jeda','Pause'],pov:['Kamera POV','First person'],orbit:['Sinematik','Cinematic'],shore:['Kembali ke darat dulu','Return to land first'],
  blocked:['Jalan terhalang','Route blocked'],wet:['Efek Habis Hujan (Pantulan Basah)','Wet roads after rain']
}
export function words(opt,key){
 const en=opt.lang==='en'
 return labels[key]?.[+en]||key
}
export function ignite(name){return ['Sulut '+name,'Ignite '+(nouns[name]||'prop')]}
