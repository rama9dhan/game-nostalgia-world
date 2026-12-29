# Kampung Melati V18

## Rute coba singkat

1. Keluar dari Rumahku dan dekati Vespa biru. Naik dengan tombol aksi. Buka Hape untuk turun di tempat aman, lalu coba rute dari peta. Parkir sepeda dan Vespa saling bertukar tempat, keluar dan pilih Lanjutkan untuk memeriksa simpanan.
2. Gendong si oren dan pilih Hape → Kamera. Balik lensa ke arah wajah. Mata dan alis memakai gambar asli pemain. Cahaya pada bulu mengikuti siklus siang dan malam. Tekstur kelima model kucing tetap utuh.
3. Mampir ke Warung Bu Sari untuk melihat stoples dan jajanan. Tekan J untuk melompat. Pemain bawaan memakai animasi prosedural dengan tekukan persiapan, ayunan lengan, dorongan dan redaman saat mendarat. Klip Jump akan dipakai bila tersedia pada model dengan rig yang sama.
4. Datangi Pasar Malam. Pintu naik bianglala berada di kaki roda, sekitar koordinat x = −12,66 dan z = 24,48. Pilih **Naik Bianglala**. Delapan kabin bergantian melewati platform. Gunakan C atau tombol kamera untuk bertukar antara POV dan Sinematik. Seret untuk mengubah arah. Tekan E, Spasi atau **Turun** untuk kembali ke titik naik.
5. Di pantai, berjalan ke air untuk berenang. Di sisi dermaga, pilih perjalanan speedboat untuk melihat lambung, jok dan setir baru. Empat lumba-lumba mengelilingi pulau. Tunggu rombongan lewat, lalu bidik dengan Hape. Pada pasir kering, kaki kucing meninggalkan tapak dengan butir pasir.
6. Buka Jeda untuk mengaktifkan pantulan jalan atau Mode Obor. Sulut benda terdekat, simpan obor dan amati hewan menuju pantai. Jeda menghentikan waktu kebakaran. Pulihkan pulau lewat tombol pemulihan atau ubah cuaca menjadi hujan. Kebakaran bersifat sementara.
7. Coba Mini 4WD dan Bajaj Express untuk melihat perubahan cahaya siang dan warna lingkungan. Radius ban mobil prosedural juga disesuaikan dengan poros dan jarak tempuhnya.

## Genggaman

- Pada palang kabin, setang sepeda dan Vespa, kemudi kapal, setang Bajaj, obor dan Hape, tangan memakai empat jari dan satu ibu jari yang berlawanan. Profil mengikuti bentuk permukaan dan skala kendaraan. Siku menekuk dan bahu ikut menjangkau ketika pegangan bergerak.
- Rig pemain asli berakhir di pergelangan. Bentuk jari tambahan dibuat saat game berjalan dan mengikuti tulang yang sama. Untuk hewan, jari menggunakan pose menyangga yang lebih terbuka. Bentuk tangan bawaan kembali saat pemain melepas pegangan.
- Tes geometri memeriksa jarak antara bantalan jari dan permukaan genggaman di kedua tangan. Tes visual dan gerak melengkapi pemeriksaan ini.

## Cahaya dan warna

Matahari, bulan dan pantulan memanjang di laut mengikuti sumber cahaya yang sama. Bianglala menghadap ke laut dan bulan saat beralih ke POV. Cahaya pada wajah mengikuti arah kamera. Awan, kabut, pantulan dan warna area teduh berubah mengikuti waktu.

Pilih kualitas Tinggi pada perangkat dengan akselerasi WebGL 2 untuk melihat pijar bertingkat pada lampu dan pantulan. Kualitas Sedang menurunkan beban efek saat kecepatan render berkurang. Pada perangkat tanpa dukungan HDR, game tetap memakai langit dan pencahayaan dinamis. Mini 4WD dan Bajaj Express memakai target HDR di desktop yang mendukungnya.

## Catatan teknis

- Simpanan memakai profil browser dan alamat lama. Jika sebelumnya memakai http://127.0.0.1:4173/ gunakan alamat yang sama. Tutup server lama terlebih dahulu.
- Pemuatan model kampung menunggu minat masuk ke dunia. Jalur Main Langsung bisa dibuka tanpa mengunduh set kampung. Loader Vespa memakai decoder Meshopt dan akses tekstur opsional diperiksa lebih dulu.
- Posisi tiga kendaraan diperiksa bersama. Rute memperhitungkan lebar kendaraan parkir. Saat di air, tombol kendaraan darat disembunyikan.
- Hewan berbagi satu peta jalur menuju pantai yang dihitung bertahap. Simpanan saat evakuasi mengambil posisi aman dan memakai status gendong terbaru.
- Saat penyimpanan ditolak, rekor Ketapel Buah dan Metro Mini Drift bertahan selama sesi. Jika album sementara, unduh media sebelum keluar. Galeri PC mempertahankan tautan video selama masih dibuka sehingga bisa diputar ulang.
- Kontrol aksi dunia menggunakan teks Indonesia dan Inggris bersama untuk label visual dan aksesibilitas.
- Lumba-lumba dan detail kabin dibuat di Three.js. Seluruh 37 GLB bawaan dipakai tanpa ekspor ulang. Lihat MODEL-V18.md untuk ukurannya.

## Menguji dari paket sumber

Jalankan `npm ci`, `node tools/check.mjs` dan `npm run build`. Periksa tata letak dan simulasi dengan `node tests/placement.mjs`, `node tests/routes.mjs`, `node tests/ground16.mjs`, `node tests/arena-physics.mjs`, `node tests/mini.mjs`, `node tests/grasp18.mjs`, `node tests/grips-motion18.mjs` dan `node tests/bajaj-physics.mjs`.

Untuk uji browser, jalankan `node play.mjs` lalu buka terminal kedua di folder yang sama. Gunakan `npm test -- catur` dan skrip `node tests/wheel18.mjs`, `node tests/regression18.mjs`, `node tests/coast18.mjs`, `node tests/storage18.mjs`, `node tests/scenes18.mjs`, `node tests/racing18.mjs`, `node tests/light18.mjs` serta `node tests/self16.mjs`. Pengujian memakai profil Chromium terpisah. Performa di perangkat fisik bergantung pada GPU, resolusi dan tingkat kualitas.
