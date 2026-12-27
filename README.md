# Kampung Melati V15 · Suasana Pulau

Ekstrak ZIP dan jalankan [MULAI.cmd](MULAI.cmd) di Windows. Gunakan alamat dan profil browser yang sama untuk membaca simpanan lama.

Coba berjalan ke dermaga saat sore. Ketuk jam untuk memilih malam dan lihat aurora. Di **Jeda → Pengaturan**, nyalakan **Efek Habis Hujan (Pantulan Basah)**. Buka ikon hape, pilih Kamera dan balik lensa untuk berfoto. Coba juga kamar di Rumahku.

Untuk **Pletokan Clash 14.1**, pilih Main Langsung, Pintu Ajaib atau stand di SD Tunas Jaya. Ambil bola pemulih di kedua balkon dan atur bidikan di menu jeda.

- [Petunjuk bermain](BACA-DULU.txt)
- [Catatan perubahan dan pemeriksaan V15](CATATAN-V15.md)
- [Ukuran seluruh GLB](MODEL-V15.md)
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

Dari direktori sumber setelah npm ci, jalankan pengujian geometri dan simulasi berikut.

```sh
node tools/check.mjs
node tests/placement.mjs
node tests/routes.mjs
node tests/lens.mjs
node tests/arena-physics.mjs
```

Dengan server produksi tetap berjalan pada port 4173, gunakan terminal kedua untuk pengujian Chrome atau Edge. Setel CHROMIUM_PATH jika peramban berada di luar lokasi standar. Gunakan URL bila port berbeda.

```sh
node tests/arena15.mjs
node tests/arena-touch.mjs
node tests/clash.mjs
node tests/phone15.mjs
node tests/island15.mjs
node tests/ride.mjs
node tests/cats.mjs
```

CAPTURES dapat menunjuk ke folder keluaran untuk menyimpan tangkapan layar. Tes dan dokumen versi terdahulu merupakan arsip pengembangan.
