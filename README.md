# Kampung Melati · edisi solo v9

**Paket sumber ringkas** · Ekstrak semua file ke folder kosong. Pada peluncuran pertama, MULAI.cmd menjalankan npm ci dan npm run build. Gunakan Node.js 22.12+ atau 24 dengan npm dan koneksi internet untuk instalasi awal. Setelah itu berkas hasil build dapat dimainkan secara lokal.

Ke-13 GLB aktif menggunakan Meshopt dan 37 tekstur WebP berukuran maksimal 1024 × 1024. Empat peta warna gedung telah diperkecil dari 2048 × 2048. Beberapa gambar WebP 2D dikompresi ulang tanpa mengubah dimensi atau susunan bingkai. Delapan lembar sprite pemain lama dan salinan latar menu yang identik tidak disertakan. Sprite NPC tetap ada.

Mulai melalui [MULAI.cmd](MULAI.cmd) setelah ekstraksi. [Baca panduan bermain](BACA-DULU.txt) untuk kontrol, kualitas gambar, dan lokasi penyimpanan. Server bawaan hanya mendengarkan koneksi lokal.

## Menjelajahi kampung

Karakter utama memakai rig anak laki-laki dari GLB yang diberikan. Idle menambahkan napas dan pergeseran berat badan. Walking dan Running mengikuti kecepatan aktual lewat THREE.AnimationMixer dengan transisi 0,18 detik. Pakaian, warna, dan aksesori memakai tubuh dasar yang sama. Kode penduduk serta hewan tetap tersedia di balik konstanta SOLO dalam `src/labels.js`. Ubah nilainya ke false dan bangun ulang bila ingin menguji penduduk lagi.

Ada **26 permainan di 28 titik**. Dua akses balap di Toko Mainan memakai ID dan progres yang sama dengan akses di Pasar Malam. Lingkaran dan ikon berada di depan objek yang bisa dimainkan. Main Langsung masih tersedia di menu utama.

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

Save dunia tetap menggunakan `gnw:world:1`. Nama rute `mini4wd-shop` dan `bajaj-shop` hanya dipakai oleh peta. Saat memuat save lama, titik yang kini berada di dalam objek padat bisa bergeser ke ruang kosong. Ketika keluar dari permainan, sesi dunia dilanjutkan dengan posisi dan arah kamera semula. Gunakan alamat asal v8 untuk mengakses penyimpanan browser yang sama.

## Model dan pencahayaan

Proyek dibuat dari arsip v8. Tiga gambar tata letak menjadi acuan untuk suasana pagi di kampung dan sawah, sore di sekolah dan lapangan, serta malam di pasar. Jalan dan jarak disesuaikan dengan area gerak v8. Pemain baru memulai di musim panas. Pilihan musim v8 yang tersimpan tetap berlaku.

Arsip masukan meshy_models_glb.zip tidak tersedia. Dua belas model baru dibuat dari seluruh gambar objek menggunakan Meshy MCP Image-to-3D dengan pemakaian 240 kredit. [Manifest](public/models/manifest.json) mencatat tugas dan ukuran model lingkungan. Pemain berasal dari Meshy_AI_Boy_Character_Rig_20261225_animate.glb. Pemeriksaan geometri mentah dilakukan dengan Blender lokal dalam mode latar karena koneksi Blender MCP tidak aktif. Game tetap berjalan dengan Three.js dan WebGL. Unreal tidak diperlukan.

Set memakai WebP, Meshopt, peta material yang diturunkan dari warna, dan skala per objek. Mobil Mini 4WD mempertahankan 10.274 segitiga agar bagian roda tetap terpisah. Bianglala menggunakan poros dan engsel kabin tersendiri. Posisi kaki di jembatan mengikuti sampel permukaan model. Empat sumber cahaya pasar mengikuti lampu terdekat. Pada kualitas Sedang, resolusi adegan 3D menyesuaikan beban GPU secara terpisah dari antarmuka.

## Menjalankan dari kode sumber

Gunakan Node.js 22.12+ atau 24. Dari direktori ini jalankan `npm ci`, lalu `npm run dev` untuk pengembangan atau `npm run build` untuk membuat ulang dist. Setelah build selesai, jalankan `node play.mjs`. Saat mengubah kode, ulangi `npm run build` agar versi lokal ikut diperbarui.

Dengan Chrome atau Edge terpasang dan server berjalan di http://127.0.0.1:4173/ gunakan perintah berikut. Variabel URL dan CHROMIUM_PATH dapat menyesuaikan lingkungan pengujian.

```sh
node tools/player/check.mjs
node tests/routes.mjs
node tests/solo.mjs
node tests/direct-games.mjs
node tests/catalog.mjs
```

Untuk menyiapkan ulang karakter, buka tools/player, jalankan `npm ci` lalu `node prepare.mjs "lokasi-file-asli.glb"`. Bangun ulang game dari direktori utama sesudah mengganti aset.
