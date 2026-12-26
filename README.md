# Kampung Melati · V10 Mega Upgrade

**Paket sumber ringkas** · Ekstrak semua file ke folder kosong. Pada peluncuran pertama, MULAI.cmd menjalankan npm ci dan npm run build. Gunakan Node.js 22.12+ atau 24 dengan npm dan koneksi internet untuk instalasi awal. Setelah itu berkas hasil build dapat dimainkan secara lokal.

Baca [catatan dan hasil uji V10](CATATAN-V10.md). Edisi ini memuat 31 GLB, termasuk lima model asli untuk tujuh kucing. Daftar ukuran ada di [MODEL-V10.md](MODEL-V10.md).

Mulai melalui [MULAI.cmd](MULAI.cmd) setelah ekstraksi. [Baca panduan bermain](BACA-DULU.txt) untuk kontrol, kualitas gambar, dan lokasi penyimpanan. Server bawaan hanya mendengarkan koneksi lokal.

## Mulai di V10

Peta → Jelajah Melati memberi akses ke dermaga, kamar dan Pintu Ajaib.
Centang Pindah langsung untuk melompat ke tujuan atau ikuti petunjuk jalan.
Di dermaga, pilih waktu dan tingkat ombak. W untuk gas, S untuk rem,
A dan D untuk belok. Lewati pelampung hingga selesai dua putaran.
Di Rumahku, pilih Kasur untuk tidur dan menyimpan atau Komputer untuk MelatiNet.
Buka Hape di kanan atas dengan tangan kosong untuk memotret atau merekam.
Buka Galeri untuk menyimpan salinan di perangkat atau membagikannya.
Dekati ayam atau burung yang hinggap. Tekan E untuk memegang dan F untuk melepas.
Pada menu Jeda, coba Ubah Musim dan Ubah Cuaca untuk melihat hasilnya langsung.

## Kucing dan Salju

Pilih Jeda → Ubah Musim → Salju. Permainan baru dimulai
di musim panas. Pilihan musim ikut tersimpan di peramban.

Dekati kucing, lalu ketuk Gendong kucing atau Elus kucing. Di papan ketik,
gunakan E atau Spasi untuk aksi utama. Si oren bisa digendong dengan E dan
dielus dengan P. Untuk enam kucing kampung, gunakan E untuk mengelus dan G
untuk menggendong. Bila ikon permainan muncul, dekati kucing di luar cincin.

Bawa satu kucing sambil berjalan atau berlari dengan Shift. Tekan F atau ketuk
Turunkan kucing untuk melepaskannya. Si oren tetap mengikuti saat kamu
menggendong kucing lain. Cari si abu-abu polos di dekat SD Tunas Jaya.

Lihat [catatan model dan 12 prinsip animasi](ANIMASI.md) untuk rincian rig dan gerakan.

## Menjelajahi kampung

Karakter utama memakai rig anak laki-laki dari GLB yang diberikan. Idle menambahkan napas dan pergeseran berat badan. Walking dan Running mengikuti kecepatan aktual lewat THREE.AnimationMixer dengan transisi 0,18 detik. Pakaian, warna, dan aksesori memakai tubuh dasar yang sama. Konstanta SOLO di `src/labels.js` hanya menonaktifkan penduduk manusia. Ketujuh kucing tetap aktif. Ubah nilainya ke false dan bangun ulang bila ingin menguji penduduk lagi.

Ada **26 permainan di 28 titik lama** ditambah balapan Speedboat di dermaga pantai barat. Dua akses balap di Toko Mainan memakai ID dan progres yang sama dengan akses di Pasar Malam. Lingkaran dan ikon berada di depan objek yang bisa dimainkan. Main Langsung masih tersedia di menu utama.

| Lokasi | ID tersimpan |
| --- | --- |
| Rumahku | air, gimbot |
| Warung Bu Sari | congklak |
| Pos Ronda | catur, domino, remi, karambol |
| Jembatan Bambu dan sawah | layangan |
| SD Tunas Jaya | sos, tutup, ulartangga |
| Lapangan | kelereng, gasing, karung |
| Toko Mainan | beyblade, gearclash, mini4wd, bajaj |
| Pasar Malam | botol, gelang, kaleng, wadah, mini4wd, bajaj |
| Pusat Hiburan | bebek, buaya, hockey, billiard |

Save dunia tetap menggunakan `gnw:world:1`. Nama rute `mini4wd-shop` dan `bajaj-shop` hanya dipakai oleh peta. Saat memuat save lama, titik yang kini berada di dalam objek padat bisa bergeser ke ruang kosong. Ketika keluar dari permainan, sesi dunia dilanjutkan dengan posisi dan arah kamera semula. Gunakan alamat asal versi sebelumnya untuk mengakses penyimpanan browser yang sama.

## Model dan pencahayaan

Edisi ini menggunakan GameNostalgiaWorld_v9.5_Kucing_Salju.zip sebagai dasar. Lingkungan v9 berasal dari proyek v8. Tiga gambar tata letak menjadi acuan untuk suasana pagi di kampung dan sawah, sore di sekolah dan lapangan, serta malam di pasar. Jalan dan jarak disesuaikan dengan area gerak v8. Pemain baru memulai di musim panas. Pilihan musim v8 yang tersimpan tetap berlaku.

Pada pengerjaan lingkungan v9, arsip meshy_models_glb.zip tidak tersedia. Dua belas model baru dibuat dari seluruh gambar objek menggunakan Meshy MCP Image-to-3D dengan pemakaian 240 kredit. [Manifest](public/models/manifest.json) mencatat tugas dan ukuran model lingkungan. Pemain berasal dari Meshy_AI_Boy_Character_Rig_20261225_animate.glb. Pemeriksaan geometri mentah dilakukan dengan Blender lokal dalam mode latar karena koneksi Blender MCP tidak aktif. Game tetap berjalan dengan Three.js dan WebGL. Unreal tidak diperlukan.

Set memakai WebP, Meshopt, peta material yang diturunkan dari warna, dan skala per objek. Mobil Mini 4WD mempertahankan 10.274 segitiga agar bagian roda tetap terpisah. Bianglala menggunakan poros dan engsel kabin tersendiri. Posisi kaki di jembatan mengikuti sampel permukaan model. Empat sumber cahaya pasar mengikuti lampu terdekat. Pada kualitas Sedang, resolusi adegan 3D menyesuaikan beban GPU secara terpisah dari antarmuka.

## Menjalankan dari kode sumber

Gunakan Node.js 22.12+ atau 24. Dari direktori ini jalankan `npm ci`, lalu `npm run dev` untuk pengembangan atau `npm run build` untuk membuat ulang dist. Setelah build selesai, jalankan `node play.mjs`. Saat mengubah kode, ulangi `npm run build` agar versi lokal ikut diperbarui.

Dengan Chrome atau Edge terpasang dan server berjalan di http://127.0.0.1:4173/ gunakan perintah berikut. Variabel URL dan CHROMIUM_PATH dapat menyesuaikan lingkungan pengujian.

```sh
node tools/check.mjs
node tools/player/check.mjs
node tools/check-cats.mjs
node tests/cats.mjs
node tests/snow.mjs
node tests/routes.mjs
node tests/solo.mjs
node tests/direct-games.mjs
node tests/catalog.mjs
node tests/placement.mjs
node tests/village.mjs
node tests/climate.mjs
node tests/portrait.mjs
node tests/sea.mjs
```

Pertahankan public/models/player.glb untuk menyimpan koreksi warna rambut. Skrip impor awal di tools/player memakai model mentah dari versi terdahulu.
