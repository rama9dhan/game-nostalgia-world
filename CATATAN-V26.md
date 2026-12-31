# Game Nostalgia World V26

Pembaruan dari arsip GameNostalgiaWorld_v25.zip. Ekstrak ke folder baru dan jalankan MULAI.cmd di Windows dengan Node.js 22.12+ atau 24. Untuk melanjutkan simpanan, gunakan profil browser serta alamat dan port yang sama dengan V25. Jangan membuka index.html langsung.

## Rute singkat untuk mencoba V26

1. Masuk kamar Rumahku. Pintu hijau berbintang ada di sebelah pintu keluar. Lima poster masih bisa dipilih. Seret layar untuk melihat sekeliling. Coba lemari, tidur, dan komputer dengan kursi gaming baru. Dinding bermotif langit, layangan, permadani bintang, dan balok huruf dibuat untuk kamar ini.
2. Di luar rumah, lihat pot teras, bunga sepatu dan bunga matahari di tepi kanal. Papan di depan Jembatan Bambu sudah dilepas, nama lokasi tetap muncul di peta. Pohon Pos Ronda dijauhkan dari tiang dan kabel. Batang kelapa dan palem kipas berwarna kayu.
3. Berjalan ke pantai barat dekat Pos Ronda. Ada enam kepiting di sekeliling pulau. Dekati dengan tangan kosong, gunakan E atau Angkat kepiting. Tekan F atau Turunkan saat ada pasir kosong di depan. Jejak kaki muncul saat kepiting bergerak. Pindah lokasi secara instan lewat peta akan mengembalikannya ke pantai.
4. Berenang, lalu tekan T untuk menyelam. Lihat ke arah desa. Karang tumbuh perlahan dari balik kabut selama 6,9 m terakhir batas pandang. Ikan menyusut dekat dasar, bangunan dan tepi wilayah renang. Desa tetap aktif selama menyelam. Spasi naik, Shift turun, Y mengganti kamera.
5. Coba menggendong kucing. Siku menekuk mendekat, telapak menyangga badan dari bawah dan samping. Naik Bajaj dengan G untuk memeriksa pintu depan. Pintu penumpang belakang tetap tertutup selama bermain sendiri.
6. Di Pasar Malam, lihat tirai kios, tenda bergaris, umbul-umbul dan bohlam. Naik Kereta Langit dengan E. Coba kamera POV. Lima gerbong mengikuti jalur melingkar yang sama dengan kedua rel dan tulang utama. Kecepatan menyesuaikan tanjakan dan turunan.
7. Coba sapu atau baling-baling. Tombol ketinggian sejajar dengan analog. Periksa juga Jeda dan Kekuatan Elemen. Pencahayaan pagi, sore dan malam mendapat penyesuaian cahaya pengisi, arah dan warna.

## Perbaikan teknis

- Pembatalan turun Vespa memulihkan posisi, rem, kemiringan dan status turun. Gagang dan kabel telepon kembali saat berpindah mode. Pemanggilan kendaraan ditahan selama menelepon.
- Sesudah modul selam siap, permainan memeriksa air, kedalaman, kendaraan, pratinjau, wahana, bioskop dan mode terbang kembali. Permintaan tertunda dibatalkan saat membuka menu atau berganti lokasi.
- Sumber daya pari, kepiting, jejak dan refleksi jalan dilepas saat dunia ditutup. Target render dan material mengikuti mekanisme pelepasan milik Reflector.
- Kunci program shader memisahkan tampilan karakter dan variasi angin. Jejak salju menggunakan warna #8fa8c2. Penanganan kegagalan pemuatan satwa yang sudah ada di V25 dipertahankan.
- Saat memuat, tekstur disiapkan bertahap, shader dikompilasi dengan compileAsync atau compile dan jalur pascaproses dipanaskan. Pemuatan awal dapat memakan waktu lebih lama, tergantung perangkat.

## Verifikasi dan batas pengujian

- Build Vite dan sembilan skrip pemeriksaan lokal lolos. Pemeriksaan aset menemukan 28 dari 28 pilihan Main Langsung dan 110 referensi berkas tanpa referensi hilang.
- Uji Kereta Langit menggunakan 2.100 langkah simulasi pada interval 1/60 detik. Jarak pusat gerbong sepanjang rel 1,81 m. Jarak lurus berkisar 1,70–1,81 m. Celah proyeksi bentuk gerbong pada sampel terkecil sekitar 18 cm. Pengukuran ini tidak menyatakan laju gambar perangkat.
- Uji di Chrome mencakup pembatalan turun Vespa, telepon, kamar hingga keluar, portal, kursi komputer, Bajaj, kucing, kepiting, selam, elemen di udara dan kamera wahana. Di 390 × 844, 844 × 390, 768 × 1024 dan 1260 × 720, selisih pusat vertikal kontrol terbang dan analog di bawah 0,01 piksel CSS.
- Uji layar kecil menggunakan perubahan ukuran area Chrome desktop. FPS, pemuatan pertama pada GPU ponsel dan setiap kemungkinan lintasan bawah air belum diuji pada perangkat fisik. Kinerja dan visibilitas objek masih bergantung perangkat, mutu grafis serta kamera.
- Untuk mengulang tes pada paket sumber, jalankan npm ci, npm run build, node tools/audit26.mjs dan node play.mjs. Dari terminal lain, jalankan node tests/room26.mjs, node tests/room16.mjs, node tests/hud26.mjs, node tests/revision26.mjs, node tests/island26.mjs atau node tests/shore25.mjs. Tes peramban memakai Chrome atau Edge.

## Model

Empat tautan Discover di brief tidak menyediakan GLB yang dapat diimpor lewat koneksi yang tersedia. Kursi gaming, bunga sepatu, bunga matahari, dan pot teras dibuat baru melalui Meshy AI dengan penggunaan 80 kredit. Kelapa dan palem kipas dibuat secara prosedural. Keenam model memakai Meshopt dan WebP. Sebanyak 48 GLB lain dipertahankan dari V25. Rincian ada di MODEL-V26.md dan ASSET_CREDITS.md.

