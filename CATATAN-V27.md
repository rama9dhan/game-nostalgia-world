# Game Nostalgia World V27

## Mulai bermain

Ekstrak ZIP Siap Main lalu klik dua kali **MULAI.cmd** di Windows. Gunakan Node.js 22.12+ atau 24. Jika halaman tidak terbuka, kunjungi http://127.0.0.1:4173/. Pertahankan alamat dan profil browser yang dipakai di V26 untuk melanjutkan save. Simpan salinan V26 secara terpisah.

## Yang bisa dicoba

1. Pilih **Main Langsung → Mini 4WD**. Merapi RS menjadi mobil awal untuk pemain baru. Pada save lama, pilih **Toko → Merapi RS → Pakai** secara gratis. Pilih Easy, Medium, Hard atau Extra Hard. Preset menyediakan 1, 3, 5, 10 lap atau Otomatis sesuai level. Isi angka 1 sampai 99 untuk balapan kustom. Endless tidak memiliki batas putaran.
2. Tekan **J** atau ketuk tombol lompat di tepi laut dengan kedua tangan kosong. Saat berdiri dekat Speedboat atau kepiting, tombol **Nyebur** muncul terpisah. Saat berenang, tekan **T** untuk menyelam dan **T** lagi untuk kembali. Gerakan masuk air menimbulkan tetesan dan tiga riak. Ada pembiasan di batas air, sinar, pola cahaya dasar laut serta jalur pasir di antara taman karang. Rumah nanas dan batok kelapa bertukar tempat bersama jalan dan batasnya.
3. Buka **Pengaturan → Atur kontrol**, geser ikon lalu pilih **Simpan**. Tata letak tegak dan mendatar tersimpan terpisah di perangkat. Pilih **Reset Default** lalu **Simpan** untuk memulihkan orientasi yang aktif.
4. Masuk **Rumahku** untuk melihat lima furnitur Meshy, wallpaper bintang dan pintu hijau polos. Putar kamera dan coba tempat tidur, komputer serta Pintu Ajaib. Saat malam, lihat pendar monitor dan lampu meja. Akses editor avatar sudah dihapus. Data tampilan dari save lama tetap bisa dibaca.
5. Coba **Kelereng** dan **Gasing** di Lapangan. Cincin digeser menjauhi arena. Model tiga dimensi memakai atlas motif dari permainan masing-masing. Di SD Nostalgia, meja Ular Tangga berada di sisi gerbang. Pagar dilengkapi dengan jeruji dan dua daun gerbang.
6. Terbang dengan **T**, tahan Spasi hingga mendekati 75 meter untuk melihat kontur pantai dan lekuk teluk. Jalan dan bangunan mengikuti ketinggian pulau. Jelajahi tepi kanal dan jalur bunga. Pilih musim Salju untuk melihat kepingan kristal serta timbunan di permukaan atas, termasuk boks telepon.
7. Ketuk jam lokasi untuk berpindah dari mode otomatis ke pagi, siang, sore dan malam. Perhatikan cahaya yang melewati daun, bayangan kontak, sorot pada rambut dan bulu, ubin pasar, pantulan di pasir basah, cahaya jendela dan sepasang lampu dermaga. Efek pascaproses mengikuti kualitas grafis.

## Perbaikan perilaku

- Kepiting mengikuti garis pantai lokal saat dilepas. Saat pratinjau, kepiting yang diangkat dikembalikan. Jejak gelembung direset ketika kembali menyelam.
- Kucing oranye memutar arah di sekitar halangan, mencari jalur ulang dan keluar dari titik macet. Langkah di jalan tanah meninggalkan jejak pudar.
- Seret satu jari mengubah sudut orbit tanpa mengubah zoom. Kamera tetap menjaga jarak dari permukaan padat. Sudut kedatangan dari peta ke Lapangan memperhitungkan pohon di belakang pemain.
- Saat mini-game selesai, animasi selebrasi, sasaran tangan dan pose karakter dibersihkan. Pintu rumah bergerak sebelum pemain melewati ambang. Balok ABC menghalangi langkah di kamar.
- Peralihan tekstur awan dibaurkan di batas panorama. Material laut dibersihkan. Dua model lama yang tidak dipakai dikeluarkan dari paket.

## Aset dan performa

- Enam model Meshy baru menggunakan 120 kredit. Lihat [sumber aset](ASSET_CREDITS.md) dan [daftar ukuran](MODEL-V27.md). Empat tautan tanaman tidak menyediakan berkas yang dapat diimpor. Batang dua jenis palem V26 diberi warna cokelat muda. Aset bunga V26 dipakai kembali dan ditata dalam kelompok di tepian jalan dan kanal.
- Model Vespa turun dari 36.656 menjadi 8.784 segitiga. Burung, kupu-kupu, mesin arcade, air hockey dan skateboard mendapat detail normal dan kekasaran pada geometri yang kompatibel dengan rig dan dudukan semula. Model revisi memakai Meshopt serta tekstur WebP.
- Pemuatan menggunakan dekode gambar asinkron, unggah tekstur bertahap, pemanasan shader dan pemuatan area bawah laut serta mini-game sesuai kebutuhan. Kualitas dapat berubah di dalam sesi. Pengaturan piksel, bayangan, kabut, partikel dan pascaproses menyesuaikan mode.
- Target 60 FPS bergantung pada perangkat. Pengujian memakai Chrome di komputer dengan ukuran layar desktop dan simulasi HP. Belum ada pengukuran pada HP fisik. Tautan luar seperti situs Layar Tancep memerlukan internet.

## Menguji kembali

Di proyek sumber, jalankan `npm ci`, `npm run check:v27`, `npm run build`, lalu `node play.mjs`. Dengan server lokal aktif dan Chrome tersedia, jalankan `npm run test:v27` di terminal kedua. Pengujian memakai profil browser terpisah. Tes tambahan meliputi `tests/detail27.mjs` dan `tests/tour27.mjs` untuk kunjungan lintas lokasi.

- `tools/audit27.mjs` membandingkan lawan selama satu lap simulasi, memeriksa jumlah putaran, kontur tanah, struktur GLB dan jumlah segitiga Vespa. Rerata waktu bot tercatat 85,39 detik untuk Easy, 72,38 untuk Medium, 64,40 untuk Hard dan 58,47 untuk Extra Hard pada lintasan pengujian.
- `tests/home27.mjs` menguji kamera kamar, keluar melalui pintu, memindahkan analog, memutar layar dan reset posisi. `tests/room16.mjs` serta `tests/room26.mjs` mencakup tidur, komputer, keluar dan Pintu Ajaib.
- `tests/mini27.mjs` menguji preset dan input tujuh lap dengan Extra Hard. `tests/bay27.mjs` menguji pantai, terjun dari dermaga, menyelam, kamera orang pertama dan kembali ke permukaan.
- `tests/regression27.mjs` memeriksa tapak kaki, kestabilan zoom, kucing di Lapangan dan pelepasan kepiting. `tests/flows.mjs` mengecek aksi permainan dan posisi kembali. Pemeriksaan aset mencakup 28 entri Main Langsung. Pengujian aksi difokuskan pada game yang berubah.

