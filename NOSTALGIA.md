# Pulau Nostalgia · Remaster 0.3

[Video gameplay 5,2 detik](evidence/gameplay.mp4) · [Tampilan ponsel](evidence/lane-phone.jpg) · [Menu](evidence/start.jpg) · [Quick Play](evidence/quick.jpg)

## Sebelum dan sesudah

Baris atas dari commit 3b6aafc, baris bawah dari remaster. Tujuh kolom menunjukkan tampak depan, belakang, samping, langkah, sapaan, menggendong kucing dan mengayuh. Skrip `tests/comparison.mjs` merender keduanya memakai sudut, cahaya, dan waktu yang sama.

![Perbandingan tujuh pose](evidence/comparison.jpg)

| Adegan | Versi sebelumnya | Remaster | Ponsel |
| --- | --- | --- | --- |
| Sampul | [Lama](evidence/before/start.jpg) | [Baru](evidence/start.jpg) | [Potret](evidence/title-phone.jpg) |
| Gang | [Lama](evidence/before/lane.jpg) | [Baru](evidence/lane.jpg) | [Potret](evidence/lane-phone.jpg) |
| Warung Nostalgia | [Lama](evidence/before/walk-congklak.jpg) | [Baru](evidence/walk-congklak.jpg) | [Potret](evidence/congklak-phone.jpg) |
| Sawah | [Lama](evidence/before/walk-rice.jpg) | [Baru](evidence/walk-rice.jpg) | [Potret](evidence/rice-phone.jpg) |
| Jembatan | [Potret lama](evidence/before/portrait.jpg) | [Baru](evidence/walk-bridge.jpg) | [Potret](evidence/portrait.jpg) |
| Pasar malam | [Lama](evidence/before/walk-gelang.jpg) | [Baru](evidence/walk-gelang.jpg) | [Potret](evidence/gelang-phone.jpg) |
| Avatar | [Lama](evidence/before/boy.jpg) | [Baru](evidence/boy.jpg) | [Potret](evidence/avatar-phone.jpg) |
| Kamera | [Lama](evidence/before/selector.jpg) | [Baru](evidence/selector.jpg) | [Potret](evidence/portrait-selector.jpg) |

![Duduk di kursi warung](evidence/stoolL.jpg)

![Bersepeda bersama kucing](evidence/side.jpg)

Gambar diambil selama beberapa putaran uji. Detail jahitan, tudung dan ekor disesuaikan lagi sesudah pengambilan video. Video merekam kanvas WebGL gim tanpa HUD atau suara, dengan dua posisi awal tersimpan dan waktu simulasi tetap 15 sampel per detik. Kecepatan putarnya tidak mengukur FPS perangkat. [Urutan langkah, sapaan dan pedal](evidence/poses.jpg) memakai rig gim dalam adegan uji terpisah.

## Cara mencoba

Gunakan Node 22.12+ atau 24. Jalankan `npm ci` dan `npm run dev` di root proyek. Untuk hasil produksi jalankan `npm run build` lalu `npm run preview`. Buka URL yang dicetak Vite. Render dunia membutuhkan WebGL 2. Tidak ada layanan eksternal untuk aset karakter.

Pilih **Jelajahi Dunia**. Di **Peta** buka **Benda di kampung**, pilih benda, lalu tekan E atau sentuh tombol tangan setelah sampai. Centang **Pindah langsung** untuk melewati perjalanan. Lepaskan bawaan sebelum memilih aktivitas yang membutuhkan kedua tangan. Tombol B menurunkan pemain dari sepeda. F melepaskan kucing, menaruh kelinci atau mengakhiri pose duduk. Pilihan kamera, avatar, volume dan kualitas tetap tersedia. Untuk video, gunakan **Kamera → Sembunyikan HUD**.

| Objek | Lokasi | Respons |
| --- | --- | --- |
| Kursi merah kiri | Warung | Duduk, berdiri atau mulai berjalan |
| Kursi merah kanan | Warung | Duduk dan berdiri |
| Bangku kayu | Tepi lapangan | Duduk dan berdiri |
| Motor warung | Samping warung | Klakson |
| Motor pasar | Pasar malam | Klakson |
| Bola | Lapangan | Tendang, gulir, pantul rendah dan berhenti saat terhalang |
| Kelinci kain | Toko mainan | Angkat, bawa dan taruh di tempat kosong |
| Kincir | Toko mainan | Putaran bertambah cepat dan melambat |
| Bel | Sekolah | Ayun dan dering |
| Layangan | Tepi lapangan | Terbang atau turun dengan benang |
| Lampion | Ujung pasar | Ganti warna bagian dalam dengan sakelar |
| Pintu | Rumahku | Buka dan tutup daun pintu, interior belum bisa dimasuki |
| Sepeda | Dekat rumah atau titik terakhir | Naik, mengayuh, melambat dan turun bila ruang cukup |
| Kucing | Dekat rumah atau titik terakhir | Gendong, elus otomatis, bawa dalam keranjang dan letakkan |

Kios, 24 meja atau titik aktivitas dan NPC tetap memulai gim atau dialog. Kaca, genteng, tiang, pagar, batu, daun, gerobak bakso, barang dagangan dan jemuran masih dekoratif atau menjadi penghalang. Motor belum bisa dikendarai. Bel, klakson, kincir dan sakelar memberi respons dari jarak interaksi. Tangan belum menyentuh masing-masing tombol secara presisi.

## Catatan implementasi

- `src/actor.js` dan `src/sculpt.js` membuat mesh dari kontur, permukaan parametrik dan kurva. Poni memiliki belahan, pelipis dan ujung yang meruncing. Warna pipi, kedipan, arah mata, alis, bibir, gigi dan lidah bergerak lewat rig. Tujuh ekspresi tersedia untuk reaksi netral, senang, penasaran, terkejut, malu, sedih ringan dan fokus. Beberapa warga memiliki celemek, kacamata, proporsi dan corak berbeda.
- `src/pose.js` mengatur pose tiap sendi, gerakan jari, rotasi pergelangan dan solusi dua ruas untuk lengan dan tungkai. Pergelangan dikendalikan dalam ruang dada dan pijakan mengikuti fase pedal. Model masih memakai bagian mesh terartikulasi. Tekukan ekstrem dapat memperlihatkan sambungan.
- `src/companions.js` mengatur posisi setang, sadel, engkol, roda dan perpindahan kucing. `src/camera.js` memberi ruang untuk roda dan mengembalikan framing saat turun. `src/motion.js` mencari sisi objek yang dapat dijangkau jika sisi depan terhalang.
- `src/playthings.js` menyimpan definisi, model, respons dan posisi benda. Untuk menambah benda, tetapkan ID stabil, jenis, koordinat dan judul dua bahasa. Gunakan jenis yang tersedia atau tambahkan perilaku di build, use, pose dan draw. `src/world.js` menggabungkan fokus, tumbukan, gerak dan penyimpanan posisi. Save versi 1 tetap terbaca tanpa kolom props.
- `src/places.js`, `src/details.js`, `src/land.js`, `src/sawah.js` dan `src/evening.js` menambah lis atap, penyangga, etalase, gelas dan sedotan, motif kios, papan harga, roda gerobak, detail motor, sambungan bambu, bunga dan cahaya pengisi.
- `src/album.css`, `src/menu.js`, `src/map.js`, `src/audio.js` dan `src/main.js` menghubungkan menu, palet kertas, tombol timbul, kartu bersudut kecil dan efek suara sintetis. Ilustrasi sampul orisinal dibuat dengan generator gambar dan dikemas sebagai `public/pulang.webp`. Tampilan dalam permainan dirender Three.js. Kode dan aset di `public/legacy` tidak diubah.

### Penerapan prinsip animasi

| Prinsip | Contoh yang bisa diamati |
| --- | --- |
| Squash and stretch | Dada memendek dan melebar sedikit saat menapak |
| Anticipation | Badan turun saat mulai bergerak dan lengan mengambil ancang-ancang ketika menyapa |
| Staging | Tatapan ke objek, kamera percakapan dan framing sepeda |
| Straight ahead dan pose to pose | Langkah dan ayunan mengikuti waktu, gestur memakai fase persiapan, aksi dan pemulihan |
| Follow through dan overlap | Tas, poni, tudung dan ekor mengikuti gerak dengan jeda berbeda |
| Slow in dan slow out | Peredaman pada perubahan arah, perpindahan dan transisi pose |
| Arcs | Kaki berayun dalam langkah, telapak mengitari engkol, kucing berpindah lewat busur |
| Secondary action | Bernapas, berkedip, menengok dan mengelus |
| Timing | Kecepatan langkah dan putaran roda mengikuti jarak, kecepatan engkol berbeda dari roda |
| Exaggeration | Alis terangkat dan mulut terbuka saat terkejut |
| Solid posing | Pergeseran pinggul, tumpuan kaki dan sasaran genggaman |
| Appeal | Siluet poni, aksen mangga, emblem matahari dan reaksi wajah |

### Pemeriksaan dan batasan

[Log uji tiap gim dan input](evidence/validation-03.json) mencatat 24 gim × dua jalur. Semua 48 alur masuk, satu aksi dan kembali berhasil setelah uji ulang. Satu pengulangan gabungan melewati batas waktu 25 detik saat memulai dunia WebGL pada CPU. Pengujian jalur dunia kemudian dijalankan terpisah dengan batas 90 detik khusus pengujian perangkat lunak. Batas waktu pemuatan untuk pemain tetap sama.

Uji kontrol mencakup sentuhan multitouch, pembatalan sentuhan, joystick, gerakan keyboard di landscape, jeda, posisi setelah reload, pencarian, pergantian bahasa, percobaan ulang ketika shell gagal dimuat, dan reset penyimpanan dunia. Tes memakai profil browser sementara. Data asli di luar namespace gim tetap utuh.

Pengujian browser memakai Chromium headless dan SwiftShader di CPU Linux. Ukuran layar diuji lewat viewport. Belum ada pengukuran di Safari, iPhone fisik atau GPU Android kelas menengah.

- Build produksi lolos pemeriksaan Vite. Modul dunia dimuat saat dibutuhkan, sekitar 579 kB atau 162 kB gzip. Vite memberi peringatan chunk di atas 500 kB. Empat gambar utama sekitar 1,6 MiB sebelum cache. Video dan bukti uji berada di luar dist.
- Pada putaran tinjauan, gang mencatat 81 draw call dinamis dan sekitar 279 ribu segitiga gabungan, pasar sekitar 167 dan 428 ribu. Runner perangkat lunak menyimpan latar diam, sehingga angka draw call ini hanya mencakup pass akhir. Perangkat GPU menjalankan jalur render berbeda. Mode hemat menonaktifkan bayangan matahari, mengurangi detail dan memperpendek jarak muncul NPC.
- `node tests/contact.mjs` memeriksa jalur, aktivasi, serialisasi benda dan titik kontak selama 180 sampel setelah rig stabil. Selisih maksimum sekitar 0,14 mm untuk titik genggaman dan kurang dari 0,01 mm untuk titik sol dalam skala dunia. Pengukuran ini khusus titik acuan dalam pose bersepeda stabil, tanpa jaminan semua permukaan bebas irisan.
- `node tests/routes.mjs` memeriksa 729 pasangan rute dasar dan batas. `node tests/lens.mjs` memeriksa empat kamera, orbit, zoom, tumbukan, film, skip dan pemulihan. `tests/village.mjs` mengaktifkan 12 titik baru lewat peta, prompt dan tombol aksi. `tests/adventure.mjs` mengganti avatar, naik sepeda dengan kucing, memuat ulang save, turun dan meletakkan kucing.
- `tests/catalog.mjs` memeriksa 24 kartu pada tujuh viewport, mode dua pemain Karung dan tombol kembali. `tests/map.mjs` memeriksa 11 penanda dan filter di lima viewport. `tests/poses.mjs` memeriksa transformasi 18 pose. `tests/film.mjs` memerlukan FFmpeg untuk menulis video.
- `npm test` membuka 24 permainan melalui kedua jalur, melewati tutorial jika muncul, mencoba satu aksi khas per permainan lalu keluar. Jalur dunia menggunakan perpindahan langsung ke lokasi, menekan E dan memeriksa pemulihan posisi. Pada mesin tanpa GPU gunakan `STILL=1` untuk menghentikan frame dunia di sela perpindahan. Iframe permainan tetap berjalan. Catur dan Gelang Air sempat tertahan karena tutorial muncul terlambat. Tes kini menunggu tombol Lewati saat pertama kali masuk sebelum mencoba aksi pemain.
- Untuk mengulang uji browser, jalankan preview di port 4173 atau atur URL ke alamat preview dengan garis miring akhir. Atur CHROMIUM_PATH bila Chromium tidak berada di /usr/bin/chromium. Pengujian ini tidak mencakup penyelesaian setiap level, kombinasi skin, seluruh mode multiplayer atau semua perangkat.

Tumbukan memakai bentuk sederhana dengan sampel roda dan pemeriksaan ruang saat melepas. Persimpangan kecil pada rambut dan aksesori, lengan saat berpindah pose, tanaman, putaran tajam dan permukaan miring masih mungkin terlihat. Sepeda tidak dapat dituntun secara terpisah. Belum ada simulasi kain, perpindahan berat penuh saat naik sepeda, penjejakan kaki per segitiga medan, sinkronisasi bibir per fonem atau pembacaan hasil menang dan kalah dari semua gim.
