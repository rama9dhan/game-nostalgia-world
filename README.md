# Kampung Melati V13

Buka **Jeda → Pengaturan → Gaya render** di dalam kampung untuk membandingkan **Melati** dan **Sinematik** dari lokasi yang sama.

Ekstrak ZIP, lalu buka [MULAI.cmd](MULAI.cmd) di Windows. Tekan **Q** untuk bersepeda, **X** untuk mengerem dan **K** untuk membunyikan bel. Waktu otomatis mengikuti lokasi saat dunia dibuka.

- [Petunjuk bermain](BACA-DULU.txt)
- [Revisi dan pemeriksaan V13](CATATAN-V13.md)
- [Ukuran seluruh GLB](MODEL-V13.md)
- [Kredit aset](ASSET_CREDITS.md)

## Menjalankan dari kode sumber

Gunakan Node.js 22.12+ atau 24 dan npm.

```sh
npm ci
npm run build
node play.mjs --open
```

Server lokal memakai http://127.0.0.1:4173/. Untuk pengembangan gunakan `npm run dev`. Vite membuat folder `dist` saat build. Gunakan profil browser dan port penyimpanan sebelumnya untuk melanjutkan permainan.

## Pengujian

```sh
node tools/check.mjs
node tools/check-v13.mjs
node tests/traffic.mjs
node tools/check-chicken.mjs
node tools/check-cats.mjs
node tools/player/check.mjs
node tests/placement.mjs
node tests/routes.mjs
```

Pengujian browser memerlukan server lokal aktif dan Chrome atau Edge. Jalankan perintah berikut di jendela kedua. Sesuaikan variabel CHROMIUM_PATH bila lokasi browser berbeda. Tes menggunakan profil browser sementara.

```sh
node tests/polish13.mjs
node tests/mobile13.mjs
node tests/locations13.mjs
node tests/look13.mjs
node tests/cats.mjs
node tests/ride.mjs
node tests/surfaces.mjs
node tests/polish.mjs
node tests/village.mjs
node tests/expansion.mjs
node tests/sea.mjs
node tests/direct-games.mjs
```

Untuk menguji Metro Mini Drift sampai finis, setel FINISH=1 sebelum menjalankan expansion.mjs. CAPTURES dapat diisi dengan direktori keluaran untuk menyimpan foto pengujian. Tes dan dokumen versi lama berfungsi sebagai arsip pengembangan.
