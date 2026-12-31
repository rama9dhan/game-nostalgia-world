# Game Nostalgia World V23.1

## V23.1 · Gerakan tangan saat memakai elemen

Pilih Kekuatan Elemen melalui menu jeda. Saat memilih Api, Air atau Es, kedua tangan mengikuti animasi berdiri, jalan, atau lari. Kilau kecil di tangan kanan menandakan elemen yang dipilih.

- Tahan tombol aksi di layar, E, atau Spasi untuk mengangkat tangan kanan dan membidik. Lepas untuk menembak. Ketukan cepat juga bisa.
- Setelah pancaran berakhir, tangan kembali ke gerakan semula tanpa mematikan mode. Ganti elemen atau batalkan sentuhan untuk membatalkan bidikan.
- Pengangkatan membutuhkan 0,17 detik dan gerakan kembali 0,27 detik. Arah pergelangan mengikuti sasaran dalam jangkauan bahu.
- Uji `node tests/aim-rig23.mjs` membandingkan kedua tangan, lengan bawah kanan, dan bahu kanan pada 540 bingkai. Uji `node tests/aim23.mjs` memeriksa kontrol di Chrome, termasuk emulasi sentuhan.

## Cara bermain

Ekstrak paket Siap Main ke folder baru. Klik dua kali **MULAI.cmd** di Windows dengan Node.js 22.12+ atau 24. Biarkan server lokal menyala selama bermain. Paket sumber memerlukan npm dan koneksi internet untuk memasang dependensi pertama kali. Gunakan profil browser, alamat dan port yang sama agar progres lama terbaca.

## Jalur untuk melihat revisi

1. Dari Rumahku, putar kamera lalu berjalan dan berlari. Tekan B untuk naik skateboard. Lihat sandal dari samping ketika berhenti dan saat kaki mendorong.
2. Buka peta dan pilih **Balon Pelangi**. Wahana menempati bekas petak sawah ketiga di sisi Kebun Cabai, dengan pusat X 22,34 dan Z 22,71. Gerbangnya menghadap jalan di sisi Pasar Malam. Dari jalan, tekan T untuk melihat letak wahana terhadap Kereta Langit dan lokasi lama di pantai.
3. Masuk ke **Pusat Hiburan**. Lihat hadiah boneka dan umbul-umbul Pukul Binatang, papan skor bercahaya serta rak pemukul Air Hockey, lalu papan kapur, poster, stik dan lampu kuningan Billiard.
4. Berbalik ke pantai. Layar Tancep memakai kain kosong, lampu gantung dan proyektor dengan dua gulungan film. Tombol menonton membuka situs saat dipilih. Situs membutuhkan internet. Pratinjau menggunakan gambar lokal.

## Karakter, kamera dan papan

- Orientasi bahu, lengan dan pergelangan dipulihkan dari kerangka V20. Sebanyak 132 kanal animasi dan 22 transformasi tulang dicocokkan ke aset V20. Susunan UV berbeda antarversi sehingga permukaan V22 dipetakan ke kerangka lama. Ketiga WebP V22 identik hingga tingkat byte. Kode pose interaksi, termasuk gendong, selfie dan memegang kendaraan, tetap tersedia.
- Orbit memakai sudut bidik yang sama untuk gerak dan tampilan. Saat ada dinding, jarak kamera memendek di garis pandang. Efek ayunan samping, rotasi otomatis sesudah melepas sentuhan dan perubahan bidang pandang saat melewati bioskop dihapus.
- Pinggul di atas papan naik 55 mm saat berdiri. Sasaran masing-masing sandal mengikuti bidang pijak setinggi 120 mm beserta kemiringan papan. Kaki dorong melewati sisi papan sebelum turun. Tes memeriksa titik kulit model pada 101 posisi.

## Kampung dan plaza

- Platform, tempat duduk, kanopi, lampu, titik peta, tabrakan dan target elemen Balon Pelangi memakai lokasi baru. Lampu rentang digeser dari lintasan. Dasar Cangkir Putar bertumpu di Y 0.
- Barisan semak di balik pagar dihapus dari pembuat geometri bersama untuk semua musim. Bunga halaman dan sakura tetap ada.
- Bebek dan rusa yang berkeliaran beserta aset GLB-nya dihapus. Permainan Tembak Bebek dengan sasaran mainan tetap ada. Enam kucing kampung berpatroli di Rumahku, Warung Bu Sari, Pos Ronda, SD Nostalgia, Toko Mainan dan Pasar Malam. Si oren tetap mengikuti pemain. Lokasi kucing lama yang bertumpuk atau di luar wilayahnya disesuaikan saat memuat simpanan.
- Papan nama di atas kain dan simbol di tombol Buka situs dihapus. Antarmuka game lama memakai ikon vektor lokal agar tombol, kartu dan buah catur terbaca tanpa font emoji sistem.

## Perbaikan teknis

- Transisi menyeberang, mengambil benda, naik dan turun kendaraan meneruskan pencahayaan malam. Posisi akhir turun Vespa diperbarui pada bingkai yang sama.
- Menonton memeriksa tempat turun dan menonaktifkan mode elemen. Saat bioskop ditutup, iframe dilepas, kain kembali polos dan status kamera direset. Lampu tambahan dinonaktifkan saat siang.
- Kanal audio lingkungan dan mesin kembali ke nol saat berhenti. Pendengar sentuhan dilepas saat aplikasi dibuang. Proyeksi layar memakai satu vektor kerja. Material ikan tanpa peta tekstur tetap dapat dimuat.
- V23 tidak menggunakan kredit Meshy tambahan. Daftar ukuran tersedia di [MODEL-V23.md](MODEL-V23.md).

## Pemeriksaan ulang untuk pengembang

Di paket sumber, jalankan `npm ci`, `node tools/check.mjs`, `node tools/visual-check.mjs`, `node tools/audit22.mjs` dan `npm run build`. Uji lokal dengan `node tests/soles23.mjs`, `node tests/patrol23.mjs`, `node tests/topology23.mjs` serta `node tests/fire22.mjs`. Setelah `node play.mjs` aktif, jalankan pengujian browser pilot23, touch23, tour23, cinema22 dan pwa22 melalui Node di folder tests. Gunakan Chrome atau Edge di Windows.

Pengujian layar tegak memakai browser desktop berukuran 390 × 844. Hasil ini belum mengukur performa perangkat Android atau iOS fisik.
