# Game Nostalgia World V27

Coba Merapi RS di Mini 4WD, lompat dari dermaga Teluk Nostalgia, lalu selami taman karang. Atur posisi analog dan tombol lewat Pengaturan. Lihat [catatan V27](CATATAN-V27.md) untuk rincian perubahan dan pengujian.

Ekstrak seluruh ZIP. Di Windows, jalankan [MULAI.cmd](MULAI.cmd) dengan Node.js 22.12+ atau 24. Pertahankan profil browser, alamat dan port versi lama untuk membuka simpanan yang sama.

Dekati sapu di halaman Rumahku dan tekan E. Tahan R untuk melesat, Spasi untuk naik, Shift untuk turun, lalu T untuk mendarat. Sapu akan menunggu di titik pendaratan. Aktifkan elemen dari Jeda dan tekan E untuk membidik di udara. Coba telepon koin di sisi jalan dekat Pos Ronda.

Mulai dari Rumahku, lalu buka Jeda → Kekuatan Elemen. Coba skateboard dengan tombol B. Tekan G untuk naik Bajaj. Buka peta untuk menuju Layar Tancep.

Coba terbang dengan T di tanah lapang. Tekan T saat berenang untuk melihat terumbu karang. Di kedua mode itu, tekan Spasi untuk naik, Shift untuk turun dan Y untuk berganti sudut pandang.

Di peta, pilih Balon Pelangi untuk menuju bekas petak sawah di samping Kebun Cabai. Di Pasar Malam ada Kereta Langit, Cangkir Putar dan Bianglala. Dekati gerbang dengan tangan kosong dan tekan E. Tekan C untuk melihat kampung dari dalam kabin. Di pantai, perhatikan lumba-lumba yang melompat di luar dermaga.

- [Petunjuk dan kontrol](BACA-DULU.txt)
- [Daftar revisi dan cara mengujinya](CATATAN-V27.md)
- [Daftar model GLB](MODEL-V27.md)
- [Sumber aset](ASSET_CREDITS.md)
- [Penerapan prinsip animasi](ANIMASI.md)

## Pengembangan

Jalankan `npm ci`, `node tools/check.mjs`, `npm run build`, lalu `node play.mjs`. Tes browser otomatis membutuhkan Chrome atau Edge. Jalankan skrip dari direktori ini. Tes browser menggunakan port 4173 atau variabel lingkungan URL.
