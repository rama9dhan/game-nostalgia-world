# Game Nostalgia World V24

Dibangun dari GameNostalgiaWorld_v23.1.zip. Gunakan alamat, port dan profil peramban yang sama dengan versi sebelumnya agar simpanan lama terbaca. Game ini menyimpan progres di peramban.

## Mulai bermain

Ekstrak paket Siap Main, pasang Node.js 22.12+ atau 24, lalu buka MULAI.cmd. Jika memakai macOS atau Linux, buka terminal di folder paket dan jalankan `node play.mjs`. Kunjungi http://127.0.0.1:4173/ dan biarkan server tetap berjalan. Dunia dan mini-game tersedia secara lokal. Tautan web yang dibuka dari Layar Tancep tetap memerlukan internet.

## Rute untuk mencoba pembaruan

1. **Rumahku.** Lepas barang atau hewan yang sedang digendong. Di sisi kanan halaman, pilih Naik Sapu Lidi atau tekan E. Kucing oranye yang sedang bebas ikut melompat ke gagang. Gunakan WASD atau analog, Spasi dan Shift untuk ketinggian, R atau tombol petir untuk mempercepat. Tekan T atau ketuk tombol mendarat. Sistem mencari tempat berpijak dan menggunakan titik keberangkatan bila tidak ada tempat aman di dekatmu. Sapu kembali ke halaman setelah perjalanan.
2. **Di atas kampung.** Belok sambil melaju, lalu naik dan tukik untuk melihat gerakan badan, kaki, genggaman dan sapu. Coba juga Baling-Baling Bambu dengan T dari tanah. Keduanya bisa terbang hingga 75 m. Kamera menjauh bertahap, kabut menipis dan jarak pandang kamera mencapai 450 m. Saat mulai berjongkok, panggul ikut turun agar sandal tetap menyentuh lantai.
3. **Laut.** Coba menyisir pantai dengan sapu. Perhatikan jejak angin, kilau emas dan percikan di atas air. Ketuk jam untuk membandingkan cahaya pagi, siang, sore dan malam, lalu kembali ke Otomatis. Warna air mengikuti kedalaman, dengan beberapa lapisan gelombang, pola cahaya di dasar, pantulan Fresnel, kilau matahari dan buih di pesisir. Cahaya langit dan cahaya tepi karakter juga berubah sepanjang hari.
4. **Pantai dan terumbu.** Berenang untuk melihat plankton biru pada siang hari dan cahaya yang menguat pada malam hari. Jejak busa putih zig-zag perenang dihapus. Tekan T saat berenang untuk menyelam. Enam jenis ikan terumbu sekarang menggunakan model GLB, termasuk empat model baru. Gerakan sirip dan ekor dihitung di shader.
5. **Pos Ronda.** Datangi telepon umum biru di pinggir jalan. Pilih Angkat Telepon. Gagang dan kabel bergerak saat terdengar bunyi koin dan nada sambung. Boks punya batas tabrakan. Interaksi ini berlangsung lokal tanpa menelepon keluar.
6. **SD Nostalgia.** Lihat dinding samping, sambungan atap di bawah papan nama dan pintu sayap kanan dari halaman dan dari udara. Perbaikan geometri diterapkan saat merakit sekolah, sehingga berkas GLB asal tetap utuh.
7. **Tepi Sungai.** Dua petak sawah beserta penghalang dan tanda di peta sudah dihapus. Berjalanlah di kedua bidang rumput. Di musim gugur setiap tajuk memakai satu kelompok warna. Kelapa tetap hijau. Lingkaran transparan yang memotong daun di sekitar pemain telah dihapus.
8. **Bajaj.** Tekan G atau pilih kendaraan. Dudukan pengemudi bergeser ke belakang hingga pas di bantalan. Target tangan dan kaki tetap mengikuti kendaraan.

## Perbaikan interaksi V23.1

- Saat elemen aktif, lengan tetap santai hingga membidik. Tahan tombol di HP, geser jari ke luar, lalu lepas untuk menembak sekali. Pembatalan sentuhan tidak memicu tembakan.
- Escape menutup Layar Tancep lebih dahulu. Jeda tetap bisa dibuka setelah kembali ke permainan.
- Kucing oranye tidak lagi mengusir kucing kampung melalui perhitungan jarak antarhewan.
- Lampu elemen padam saat tangan santai pada siang hari. Pada malam hari lampu kecil di tangan tetap aktif. Sumber api di dunia ditangani tersendiri.
- Editor poster menunggu gambar siap dan penyimpanan selesai. Hasil lama atau perubahan yang selesai sesudah editor ditutup tidak membuat tekstur baru.
- Ganti avatar di permukaan tinggi mempertahankan ketinggian lantai dan mengatur ulang interpolasi langkah.

Listener kontrol dibersihkan saat keluar, teks kamar dan permainan pensil mengikuti bahasa pilihan, serta pemeriksaan HUD ganda dan dua modul lama yang tidak digunakan telah dihapus.

## Pemeriksaan teknis

Dari ZIP sumber, jalankan `npm ci`, lalu `npm run build` dan `node play.mjs`. Tes peramban di bawah dapat dijalankan dari terminal kedua dengan Chrome atau Edge. Gunakan variabel URL bila memakai port lain.

| Perintah | Pemeriksaan |
| --- | --- |
| `node tools/check.mjs` | Referensi aset dan daftar Main Langsung |
| `node tools/visual-check.mjs` | Model dan karakter terlarang di UI |
| `node tools/audit22.mjs` | Pembuatan objek matematika Three.js di fungsi per frame |
| `node tools/audit24.mjs` | Header GLB, ekstensi Meshopt dan isi WebP |
| `node tests/rig24.mjs` | Kontak sandal, posisi duduk dan tangan pada sapu |
| `node tests/poster24.mjs` | Simulasi kegagalan dan perubahan urutan penyimpanan poster |
| `node tests/fire22.mjs` | Cahaya siang dan malam, es, hujan dan pemulihan |
| `node tests/yard24.mjs` | Terbang, melesat, belok, 75 m horizontal dan vertikal, mendarat, telepon |
| `node tests/sea24.mjs` | Empat waktu, musim gugur, terbang rendah, pendaratan dan renang |
| `node tests/plaza24.mjs` | Sekolah, Tepi Sungai, boks telepon dan Bajaj |
| `node tests/blue21.mjs` | Terumbu, ikan, menyelam dan plankton malam |
| `node tests/aim23.mjs` | Input elemen lewat papan ketik, tetikus dan simulasi sentuh |
| `node tests/cinema22.mjs` | Layar Tancep dan Escape |
| `node tests/pwa22.mjs` | Nama, ikon dan cache PWA |

Uji rig pada karakter asli mencatat selisih maksimum 0,80 mm untuk kontak sandal selama 65 sampel ancang-ancang dan 0,83 mm untuk target tangan dalam 90 sampel posisi sapu. Angka berlaku pada rentang pose yang diuji.

Pengujian visual memakai Chromium dengan WebGL perangkat lunak dan simulasi ukuran layar serta sentuhan. Target 60 FPS tetap perlu diukur pada GPU desktop dan ponsel fisik. Video Magic Delivery tidak ditemukan di paket V24. Acuan terbang memakai gambar pose kedua serta deskripsi gerak di spesifikasi. Enam model baru dibuat lokal di Blender tanpa kredit Meshy. Rincian ukuran ada di MODEL-V24.md.

