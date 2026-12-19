# Game Nostalgia World · Kampung Melati, 2005

Prototipe v0.1 untuk browser. Eksplorasi satu kampung, ngobrol dengan sepuluh warga, atau mainkan langsung salah satu dari 24 permainan v242. Semua tempat buka sejak awal. Tidak perlu akun.

![Jalan di depan rumah](evidence/street.jpg)

## Menjalankan proyek

Gunakan Node.js 22.12+ atau 24 dan npm. Dari folder yang memuat package.json, jalankan

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Buka alamat yang dicetak Vite, biasanya http://127.0.0.1:5173/. Untuk menguji hasil produksi, hentikan server pengembangan dan jalankan

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

Buka http://127.0.0.1:4173/. Gunakan HTTP atau HTTPS dari root origin. Membuka index.html melalui file:// tidak mendukung modul dan komunikasi antarbingkai. Untuk ZIP siap main, ekstrak, buka terminal di folder index.html, lalu jalankan `python3 -m http.server 4173 --bind 127.0.0.1` atau `py -m http.server 4173 --bind 127.0.0.1` di Windows.

Untuk mencoba di ponsel pada Wi-Fi pribadi, gunakan `npm run preview -- --host 0.0.0.0`, lalu buka alamat Network yang dicetak Vite dari ponsel. Matikan server setelah selesai. Setiap origin dan perangkat menyimpan data sendiri.

## Mulai bermain

- Pilih **Jelajahi Dunia**. Di meja sebelah kiri teras ada Gelang Air, di kanan ada Gimbot. Dekati Dika di halaman atau ikuti jalan ke lapangan di seberang.
- Geser analog kiri. Tarik sedikit untuk berjalan, tarik sampai tepi untuk berlari. Sentuh benda yang sudah dekat, label interaksi, atau tombol tangan. Ikon peta berisi pilihan tujuan. Pilih nama permainan untuk berjalan ke sana. Centang **Pindah langsung** untuk tiba seketika. Interaksi tetap diperlukan. Gerakkan analog untuk membatalkan rute.
- Di desktop gunakan WASD atau panah, Shift untuk berlari, E atau Spasi untuk interaksi dan Esc untuk jeda atau kembali. Analog juga bisa ditarik dengan mouse.
- **Main Langsung** tersedia dari judul, ikon gamepad, dan menu jeda. Cari judul berbahasa Indonesia atau Inggris, filter lokasi, atau pilih Main Bareng untuk melihat 14 lobi multipemain lokal. Gunakan kontrol dan tutorial bawaan masing-masing permainan setelah masuk.
- Tombol kembali di atas layar permainan menutup sesi. Kembali ke katalog bila berangkat dari katalog, atau ke titik semula bila mulai dari dunia. Progres yang disimpan mesin asli tetap lokal. Ronde yang belum selesai tidak dapat dipulihkan. Lanjutkan memulihkan posisi dunia. Jelajahi Dunia mengonfirmasi sebelum menggantinya.
- Bahasa, empat pengatur suara, grafis dan reset ada di Pengaturan. Reset menghapus progres dunia dan permainan versi eksperimen pada origin ini.

## Build mandiri

Gunakan folder dist sebagai root situs statis untuk proyek Vercel baru yang terpisah. Preset Vite, build npm run build, output dist, tanpa variabel rahasia atau rewrite API. Sertakan seluruh subdirektori legacy. Hindari domain produksi dan subpath. vercel.json sudah disediakan. Belum ada deployment, integrasi Vercel atau PWA aktif.

## Batasan

Eksplorasi membutuhkan WebGL 2. Peramban tanpa dukungan itu masih bisa memakai katalog, sesuai kebutuhan grafis masing-masing game. Aktifkan akselerasi grafis. Mode Hemat mengurangi detail dan bayangan. Komputer virtual dengan rasterisasi CPU bisa sangat lambat. Pengujian ukuran layar belum menggantikan pengujian Safari dan Android fisik. Saat ini area rumah memakai teras terbuka. Animasi berbasis rig prosedural, pencahayaan sore tetap, NPC memakai rute pendek, dan beberapa benda dapat saling menutupi.

## Bukti dan panduan teknis

[Judul](evidence/title.jpg) · [Ponsel](evidence/street-phone.jpg) · [Warung](evidence/warung.jpg) · [Lapangan](evidence/field.jpg) · [Katalog](evidence/quick.jpg) · [Kelereng](evidence/marbles.jpg) · [Setelah kembali](evidence/return.jpg)

- [Arsitektur](ARCHITECTURE.md) dan [audit v242](LEGACY_INTEGRATION.md)
- [Hasil QA dan langkah uji](QA_REPORT.md)
- [Sumber aset dan referensi](ASSET_CREDITS.md)
- [Tahap selanjutnya](DEVELOPMENT_ROADMAP.md) dan [riwayat](CHANGELOG.md)
