# Kampung Melati V12

Versi ini dibuat dari GameNostalgiaWorld_v11_Mega_Expansion.zip. Peta, karakter, ID permainan lama dan kunci penyimpanan `gnw:world:1` dipertahankan.

## Ayam kampung

Empat gambar depan, serong, samping dan belakang dari folder meshy_multiview_crops menjadi masukan untuk satu model bertekstur Meshy. Pratinjau dan hasil di dalam game diperiksa secara visual. Biaya pembuatan 30 kredit. ID tugas Meshy `01a2b4a6-1754-7249-a85d-e9436673408c`.

`public/models/village/Chicken.glb` berukuran 493.992 byte. Geometri 9.500 segitiga, tinggi netral 35 cm, titik terendah kaki di Y=0, arah depan +Z. Tekstur warna WebP 1024 × 1024 dan kompresi Meshopt. Rig delapan sendi dan klip Idle, Run, Idle_Peck dan Carry dibuat lokal. Kedua kaki menekuk saat ayam diangkat. Posisi ayam mengikuti gerak bahu, dengan kedua pergelangan menopang badan.

## Waktu dan kehidupan kampung

| Lokasi | Jam saat suasana stabil |
| --- | --- |
| Rumahku, Warung Bu Sari, Pos Ronda | Pagi 08.00 |
| Lapangan, SD Tunas Jaya, Toko Mainan, Jembatan Bambu | Sore 16.45 |
| Pasar Malam, Pusat Hiburan | Malam 19.30 |

Saat melintasi kanal, jam memakai bobot transisi yang sama dengan pencahayaan dan kabut. Pemain bisa menetapkan waktu melalui HUD atau pengaturan, termasuk Siang 12.30. Pilihan manual berlaku selama sesi itu. Memuat ulang permainan mengembalikan mode Otomatis, termasuk untuk save V11.

Keenam warga manusia, modelnya, dialog, tautan catatan warga dan penghalang geraknya telah dihapus. Catatan pribadi di komputer tetap bisa ditulis dan dibaca. Tujuh kucing memakai kelima GLB asli. Tiga ayam, tiga burung kecil dan enam kupu-kupu tetap aktif.

## Sepeda

Sepeda menggantikan Balap BMX. Tombol Q, K dan X juga tersedia sebagai kontrol sentuh. Pemain bisa meluncur bebas, membunyikan bel dan mengerem. Lampu mengikuti setang pada malam hari. Sepeda memakai penghalang jalan dan ketinggian permukaan yang sama dengan karakter.

Roda beradius 0,269 m. Saat mengayuh, pertambahan sudut poros dalam radian sama dengan jarak yang ditempuh dibagi radius. Saat meluncur atau mengerem, poros berhenti dan roda terus bergerak sesuai jarak. Kedua pedal berselisih 180°. Saat diam, kaki bertumpu stabil pada pedal, termasuk pedal bawah.

Empat rantai IK dua tulang menggunakan panjang segmen dari rig pemain. Sasaran pergelangan memperhitungkan jarak pergelangan ke permukaan telapak. Posisi tangan mengikuti garpu depan dan telapak kaki mengikuti bidang atas pedal. Pelvis ditempatkan relatif ke puncak sadel. Kemiringan sepeda mengikuti belokan dan beda tinggi antara kedua roda.

## Verifikasi

- Build produksi Vite dan pemeriksaan aset lulus. Peringatan ukuran modul Three.js masih muncul.
- Uji rig memeriksa 900 kombinasi fase dan kemudi, dengan toleransi 1 mm pada titik kontak. Uji browser memeriksa putaran, posisi duduk, rem, meluncur, bel, berbelok, naik dan turun kendaraan, serta skateboard.
- Jalur Jembatan Bambu dan dermaga diuji dengan masukan gerak di dunia. Uji penempatan memeriksa 183 objek. Pemeriksaan rute mencakup 1.444 pasangan tujuan.
- Jalan kaki melewati tiga deretan, pemeriksaan jam di sembilan lokasi, penguncian manual dan kembali otomatis. Periksa juga animasi ayam, gendong, berjalan dan lepas di Warung Bu Sari.
- 28 titik permainan untuk 26 ID diuji dari dunia sampai kembali, termasuk Mini 4WD dan Bajaj Express. Metro Mini Drift diuji hingga finis, Ketapel Buah hingga mencetak skor, dan Speedboat selama dua putaran melalui 36 gerbang.

Tes memakai browser Chromium dengan WebGL 2. Angka kontak mengukur titik rig yang ditetapkan. Pemeriksaan visual dan pengukuran sampel tidak menjamin bebas irisan untuk setiap kombinasi kostum, sudut kamera dan permukaan.
