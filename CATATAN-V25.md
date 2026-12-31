# Game Nostalgia World V25

## Mulai bermain

Ekstrak seluruh ZIP ke folder baru dan jalankan `MULAI.cmd`. Node.js 22.12 atau 24 diperlukan. Paket Siap Main sudah berisi hasil build. Jika jendela browser tidak terbuka, kunjungi [alamat lokal permainan](http://127.0.0.1:4173/). Gunakan port, alamat dan profil browser lama supaya simpanan V24 tetap terbaca. Hindari membuka dua versi bersamaan.

## Rute untuk mencoba perubahan

1. **Halaman Rumahku**. Saat membuka kampung, lihat persentase dan kepala si Oren. Di halaman, dekati Sapu Terbang dengan tangan kosong lalu tekan E. Perhatikan posisi kucing, gagang dan ujung sapu saat berbelok. Spasi untuk naik, Shift untuk turun, R untuk melesat. Batas ketinggian 75 meter.
2. **Di udara**. Pilih Kekuatan Elemen dari menu Jeda. Tahan E atau tombol aksi untuk membidik lalu lepaskan. Tangan kembali ke posisi istirahat. Coba Es, Cairkan, Api dan Padamkan. Tekan T untuk mendarat. Toolbar tetap aktif sampai kamu memilih Simpan. Sapu menunggu di lokasi pendaratan, juga setelah game dimuat ulang. Cincin mini-game tetap tampak dari udara saat HUD aktif.
3. **Kamera**. Seret untuk berputar, gulir atau cubit untuk mengubah jarak. Coba dari dekat lalu tarik jauh untuk memeriksa Vespa dan palem. Buka Hape untuk mengambil foto. Di kamar, pilih lemari untuk mencoba gaya rambut, warna dan pakaian karakter perempuan.
4. **Pos Ronda**. Berdiri dekat boks biru lalu tekan Angkat Telepon. Perhatikan gagang bergerak dari kait ke telinga dan kabel mengikuti gerakan tangan. Gendong kucing di jalan untuk mencoba posisi jari.
5. **Toko Mainan**. Tekan G untuk naik dan turun Bajaj. Dua pintu di sisi pendekatan terbuka berurutan, karakter masuk lalu pintu menutup kembali. Gunakan V untuk Vespa. Di Pasar Malam, coba Cangkir Putar dan pindah ke POV.
6. **Pepohonan**. Pilih musim gugur dan bandingkan warna daun di tanah dengan tajuk terdekat. Kelapa di tepi laut dan palem kipas tinggi di darat tetap hijau. Cari bunga dan paku-pakuan di tepi jalan.
7. **Pantai barat**. Ikuti jalan dari Rumahku ke barat. Lihat kepiting, lumba-lumba, ombak di pasir, dan pari yang sesekali melintas dekat permukaan. Berenang ke arah laut, tekan T lalu lanjutkan ke air yang lebih dalam. Cari penyu, ikan badut dan pari di sekitar terumbu. Ubah jam untuk membandingkan pantulan pagi, siang, sore dan malam.

## Integrasi dan perawatan

- Suara rotor hanya untuk Baling-Baling Bambu. Sapu menanggalkan jejak kaki dan cakar, tetap memiliki percikan air saat melintas rendah. Titik turun kucing diperiksa terhadap tanah dan rintangan. Transformasi kucing dipulihkan saat lepas dari gagang.
- Mode foto melindungi pose penerbangan. Tombol kemudi Speedboat melepas input saat sentuhan berakhir atau dibatalkan. Video Hape memilih jenis berkas dari perekam, format yang diminta atau WebM. Dukungan MP4 bergantung pada browser.
- Ikon Tepi Sungai, ukuran tombol melesat desktop, teks dwibahasa, pelepasan listener WebGL dan penanganan kegagalan pemuatan model mendapat revisi.
- Terumbu dan tujuh berkas satwa bawah laut dimuat saat mendekati pantai. Geometri tanaman disusun per area dan instansinya berbagi material. Kompilasi shader aktor dimulai sebelum masuk kampung. Bayangan ikan mendukung kondisi tanpa ikan di layar saat awal menyelam.
- Model baru tersedia di `models/` dalam folder aset. Enam model dibuat lewat Meshy AI karena file GLB dari unggahan Discover yang dirujuk tidak bisa diimpor langsung. Ikan badut memakai ocellaris milik proyek. Kedua tampilan karakter memakai rig V24 dengan perubahan material, rambut dan kustomisasi di dalam game. Lihat `MODEL-V25.md` dan `ASSET_CREDITS.md`.
- Untuk membangun dari sumber, jalankan `npm ci`, `npm run build`, lalu `node play.mjs`. Uji peramban memakai Chrome atau Edge dan membaca variabel URL untuk alamat server. Skrip V25 meliputi `tests/flight25.mjs`, `tests/contact25.mjs`, `tests/shore25.mjs` dan `tests/ride25.mjs`.

## Batas pengujian

Pemeriksaan dilakukan dengan build produksi lokal di Chromium pada ukuran desktop dan ponsel. Performa dipengaruhi GPU, resolusi, musim, dan mode kualitas. Belum ada pengukuran 60 FPS di semua perangkat atau pengujian perekaman di Safari pada iPhone fisik. Fitur yang membuka situs eksternal tetap memerlukan jaringan.
