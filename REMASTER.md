# Game Nostalgia World • Pulau Nostalgia 2005

## Cara mencoba

Lihat [README](README.md) untuk perintah mulai dan kontrol. Pilih Jelajahi Dunia untuk melihat gang dan warung. Buka Jeda → Ubah avatar untuk mengganti gaya dan warna. Tombol peta menampilkan tempat bermain, lokasi kucing dan sepeda. Pilih ikon kamera atau tekan C untuk memainkan film pendek. Tersedia mode tanpa HUD untuk perekam layar.

## Audit sebelum perubahan

Proyek awal memakai Vite, Three.js, modul JavaScript, penyimpanan lokal versi 1 dan satu iframe sementara untuk tiap mini-game. Dunia memakai kamera ortografis tetap, kepala besar dengan topi, sendi sederhana dan satu waktu pencahayaan. [Tangkapan awal](evidence/pre-remaster.jpg) direkam sebelum perubahan. Risiko tertinggi ada pada koordinat 24 meja atau lapangan, kontrol relatif terhadap kamera, posisi simpan dan isolasi sesi permainan.

Versi ini mempertahankan stack, koordinat aktivitas, ID, format penyimpanan dan alur masuk lobi. Perubahan terjadi di world. Tidak ada push, deployment publik atau perubahan domain. Semua aset tersedia lokal.

## Peta kode

| Bagian | Berkas | Perubahan |
| --- | --- | --- |
| Tampilan dunia | src/art.js, land.js, places.js, details.js, sawah.js, evening.js | Atlas permukaan, cahaya sore, dedaunan tropis, persawahan, tiga jembatan, kebun, warung dan lampu pasar |
| Karakter | src/actor.js, sculpt.js, pose.js | Kontur tubuh, wajah dengan warna vertex, rambut melengkung, ekspresi, hoodie Surya, tas, jam tangan dan sepatu |
| Interaksi | src/companions.js, motion.js, world.js | Sepeda, keranjang, kucing, input analog, rute dan interaksi terdekat |
| Kamera dan cerita | src/camera.js, labels.js, audio.js | Empat mode, orbit, zoom, tumbukan, percakapan dan film Uang Kembalian |
| Antarmuka | src/main.js, wardrobe.js, menu.js, map.js, map.css, nostalgia.css | Kustomisasi tujuh kategori dan warna, peta interaktif, kartu Polaroid radius 3 px dan foto 1,5 px |
| Render | src/renderer.js, world.js | Batas resolusi berdasarkan layar, sentuh dan memori, kualitas grafis manual, bayangan statis, instancing, detail padi berdasarkan jarak, cache warna dan kedalaman saat kamera diam di renderer perangkat lunak |
| Lobi | src/launcher.js, public/legacy/isolate.js, bridge.js, js/core.js | Prefetch selektif, pemuatan awal modul tujuan, melewati animasi pembuka hub tersembunyi dan membatasi pembuatan kartunya |
| Aset | public/nostalgia.webp, hills.webp, leaf.webp, surfaces.webp | Ilustrasi judul, panorama, dedaunan dan tekstur lingkungan |

## Gerak dan 12 prinsip animasi

| Prinsip | Penerapan di rig |
| --- | --- |
| Squash and stretch | Torso sedikit memendek saat menapak sambil melebar untuk mempertahankan volume. |
| Anticipation | Pinggul turun sebelum akselerasi. Lengan menyiapkan gerak sebelum menyapa. |
| Staging | Kamera percakapan memisahkan wajah dan kotak dialog. Adegan film punya sasaran kamera sendiri. |
| Straight ahead dan pose to pose | Fase langkah dan ayunan tas terintegrasi tiap frame. Sapaan menggunakan urutan pose persiapan, angkat, ayun dan turun. |
| Follow through dan overlapping action | Putaran kepala, dada dan tas punya jeda berbeda. |
| Slow in dan slow out | Interpolasi eksponensial dan kurva smoothstep saat mengganti kecepatan, menoleh dan mengangkat tangan. |
| Arcs | Lintasan telapak berbentuk busur. Kaki mengikuti pedal melingkar. |
| Secondary action | Kedipan, napas, gerak pergelangan, tas dan ekor kucing. |
| Timing | Langkah terikat jarak, sapaan terikat waktu, laju perubahan dibatasi saat frame terlambat. |
| Exaggeration | Ayunan lengan dan tinggi angkat lutut meningkat saat berlari. |
| Solid drawing | Volume tubuh dan siluet dibangun sebagai mesh 3D. Dua segmen kaki mengikuti sasaran telapak. |
| Appeal | Rambut menyapu, pipi hangat, emblem matahari dan tudung kuning menjadi ciri karakter dari beberapa sudut. |

Ini penerapan prosedural atas prinsip animasi. Kontak kaki dan tangan bersifat pendekatan dan belum ada simulasi kain atau tangkap gerak.

## Hasil pengujian

Pengujian menggunakan build Vite di localhost, Playwright dan Chromium headless WebGL 2 dengan SwiftShader. Beberapa tes dilakukan bertahap sebelum polesan model terakhir.

- npm run build menjalankan tools/check.mjs dan bundling produksi. Berhasil. Ada peringatan chunk dunia yang dimuat saat eksplorasi melampaui 500 kB sebelum kompresi.
- [48 uji lobi](evidence/final-flows.json) melalui STILL=1 OUT=final-flows npm test lulus setelah optimasi pemuat. Untuk setiap mini-game, uji membuka lobi dari Main Langsung dan lokasi fisik, memasuki permainan, melakukan satu aksi solo, lalu keluar. Posisi, arah dan area pemain dibandingkan sebelum dan sesudah. Mode STILL menahan frame eksplorasi tambahan di CPU saat tes ini. Permainan di iframe berjalan normal. Cakupan ini terbatas pada alur tersebut. Setelah pemolesan karakter terakhir, [kedua jalur Congklak](evidence/release-smoke.json) diuji ulang dan lulus.
- tests/routes.mjs memeriksa seluruh 729 pasangan dari 27 tujuan tetap dan beberapa penghalang. tests/map.mjs memeriksa 11 penanda, filter tujuan dan perjalanan di lima viewport. Posisi sepeda dan kucing mengikuti keadaan tersimpan.
- tests/catalog.mjs memeriksa 24 kartu pada tujuh ukuran dari 360×800 sampai 1920×1080, lobi dua pemain Balap Karung dan tombol kembali. [Hasil](evidence/catalog.json)
- tests/checks.mjs menguji analog, sentuh bersamaan, pembatalan input, keyboard, rotasi, pemulihan save, retry, pencarian, bahasa dan reset. tests/walk.mjs menguji percakapan Dika, jalan relatif kamera dan pemulihan posisi terhalang. [Kontrol](evidence/checks.json) · [Gerak](evidence/walk.json)
- tests/lens.mjs menguji empat jarak, orbit, zoom, pembatas kamera, skip dan selesainya film dengan simulasi waktu. tests/presentation.mjs menguji panel, perubahan sensitivitas, penyimpanan kamera, mode bersih, orbit, reset dan skip di browser. [Hasil](evidence/presentation.json)
- tests/latency.mjs mengukur waktu klik sampai indikator loading hilang, dengan enam pembukaan Congklak, Gelang Air dan Lempar Gelang di server lokal. Median sampel [awal](evidence/lobby-before.json) 516,5 ms dan [sesudah optimasi](evidence/lobby-optimized.json) 420,5 ms. Klik pertama 1592 ms dan 879 ms. Ini sampel lokal dengan cache dan prefetch, bukan jaminan waktu melalui jaringan seluler.
- tests/adventure.mjs menguji editor, membawa kucing, mengayuh, memuat ulang save dan melepaskan keduanya. tests/fitting.mjs memeriksa tampilan avatar portrait dan landscape. [Hasil](evidence/adventure.json)
- tests/poses.mjs mengambil [18 sampel gerak](evidence/poses.jpg) dan [tampak model](evidence/surya.jpg) langsung dari modul karakter dengan pencahayaan studio. tests/remaster.mjs mengambil gambar layar game saat berjalan.

## Tampilan dan batas

[Gang](evidence/lane.jpg) · [Jembatan](evidence/walk-bridge.jpg) · [Sawah](evidence/walk-rice.jpg) · [Pasar](evidence/walk-gelang.jpg) · [Peta](evidence/atlas1280.jpg) · [Katalog](evidence/quick.jpg) · [Avatar](evidence/boy.jpg) · [Ponsel](evidence/portrait.jpg) · [Tablet](evidence/tablet.jpg)

Ilustrasi pembuka adalah karya 2D. Dunia interaktif memakai model 3D prosedural, pencahayaan langsung dan pantulan lampu yang disederhanakan. Fasad rumah dan sejumlah properti masih sederhana. Waktu berubah berdasarkan lokasi. NPC mengikuti lintasan pendek. Peta menggambarkan susunan jalan dan tempat secara skematis. Sepeda memakai ukuran tabrakan pemain sehingga roda atau tas sesekali dapat menembus benda di ruang sempit. Dialog dan film merupakan fondasi cerita pendek tanpa sistem misi panjang. Gunakan perekam layar perangkat untuk merekam video.

Belum ada uji perangkat iPhone, Android atau tablet fisik, Safari atau GPU ponsel. SwiftShader sangat lambat saat kamera bergerak dan tidak mewakili FPS perangkat sungguhan. Performa perangkat kelas menengah, semua level, skin dan mode multipemain belum diverifikasi satu per satu. QA_REPORT.md dan gambar v0.1 merekam kondisi lama.
