# Game Nostalgia World · Kampung Melati, 2005

**Balapan baru di Kampung Melati** · [Mini 4WD — Pencil Racing](RACING.md) dan [Balap Bajaj Jakarta](BAJAJ_ADVENTURE.md). Lihat [laporan uji](BAJAJ_QA.md), [aset dan lisensi](BAJAJ_ASSETS.md), serta [daftar perubahan](CHANGED_FILES.txt).

- Untuk Mini 4WD, buka **Main Langsung → Mini 4WD** atau **Peta → Toko Mainan → Mini 4WD**. Dekati meja beratap merah putih, lalu tekan E atau ketuk tombol main.
- Untuk Bajaj, buka **Peta → Bajaj → Balap Bajaj Jakarta**. Dekati kendaraan oranye di Pasar Malam, tekan E, pilih skin, lalu **Mulai Balap**. Versi balap menggantikan mode keliling kota.
- Untuk keluar dari sirkuit, tekan Esc atau ketuk Pause/Jeda lalu pilih **Back to World** atau **Kembali ke Kampung**.

![Balap Bajaj](evidence/prix-chase.jpg)
![Mini 4WD](evidence/mini-curve.jpg)

Kedua balapan memakai mesin balap bersama. Katalog 24 permainan v242, karakter, pakaian, area kampung, dan progres lama tetap tersedia.

[Panduan kampung](MELATI.md) · [Hasil uji balapan](BAJAJ_QA.md)

![Meja Mini 4WD](evidence/mini-workshop.jpg)

## Menjalankan proyek

Pilih ZIP Source atau ekstrak Part 1 dan Part 2 ke folder kosong yang sama. Kedua bagian berisi file berbeda dan keduanya diperlukan jika memakai paket terbagi. Untuk build siap pakai, cukup ekstrak ZIP Play lalu gunakan server lokal di folder yang memuat index.html.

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

Buka http://127.0.0.1:4173/. Gunakan HTTP atau HTTPS dari root origin. Membuka index.html melalui file:// tidak mendukung modul dan komunikasi antarbingkai. Untuk ZIP Play, ekstrak lalu buka terminal di folder hasil ekstraksi yang berisi index.html, lalu jalankan `python3 -m http.server 4173 --bind 127.0.0.1` atau `py -m http.server 4173 --bind 127.0.0.1` di Windows.

Untuk mencoba di ponsel pada Wi-Fi pribadi, gunakan `npm run preview -- --host 0.0.0.0`, lalu buka alamat Network yang dicetak Vite dari ponsel. Matikan server setelah selesai. Setiap origin dan perangkat menyimpan data sendiri.

## Mulai bermain

- Pilih **Jelajahi Dunia**. Kamu mulai di gang depan Warung Bu Sari. Dekati meja congklak atau ajak Bu Sari mengobrol. Ikuti penanda sawah ke timur untuk menyeberang lewat jembatan. Peta juga punya tiga tujuan di Tepi Kali. Cahaya berubah menuju malam di sekitar pasar.
- Di **Jeda → Ubah avatar**, coba pilihan gender, warna kulit, rambut, pakaian, penutup kepala, kacamata dan tas. Pilih warna baju, lengan, dan celana dengan tiga swatch. Geser Putar untuk melihat sisi lain. Perubahan langsung tersimpan di browser.
- Gunakan peta untuk menemukan kucing di kampung. Dekati lalu ketuk tombol aksi atau tekan E. Letakkan kucing dengan F.
- Di **Peta → Benda di kampung** pilih tujuan untuk duduk, membunyikan bel, menerbangkan layangan, atau mengangkat kelinci kain. Tekan F untuk berdiri atau menaruh kelinci. Letakkan kucing sebelum bermain dengan benda di kampung.
- Penanda biru di peta menunjukkan posisi dan arah kamera. Pilih satu lokasi untuk memfilter aktivitas dan melihat rute ke aktivitas pertamanya. Ketuk kembali lokasi untuk mengembalikan daftar penuh. Pilih aktivitas untuk menjalankan rute tepatnya.
- Buka kamera dengan ikon kamera atau **C**. Pilih Third Person, Close Follow, Wide View atau Cinematic. Seret bagian kosong untuk melihat sekeliling. Cubit layar, gulir roda mouse atau pakai tombol + dan − untuk zoom. **R** atau Atur ulang menghadap ke arah karakter. Mode, arah horizontal dan sensitivitas tersimpan lokal.
- Untuk mengambil gambar bersih, pilih **Sembunyikan HUD**. Tetap bisa bergerak dengan keyboard dan menggeser pandangan. Ketuk tanpa menyeret atau tekan Esc untuk memunculkan kontrol lagi. Gunakan perekam layar perangkat jika perlu video.
- Pilih **Film · Uang Kembalian** di panel kamera. Tiga penggalan cerita diputar langsung di dunia 3D. Tekan Lewati atau Esc untuk melanjutkan dari posisi sebelumnya.
- Geser analog kiri. Tarik sedikit untuk berjalan, tarik sampai tepi untuk berlari. Sentuh benda yang sudah dekat, label interaksi, atau tombol tangan. Ikon peta berisi pilihan tujuan. Pilih nama permainan untuk berjalan ke sana. Centang **Pindah langsung** untuk tiba seketika. Interaksi tetap diperlukan. Gerakkan analog untuk membatalkan rute.
- Di desktop gunakan WASD atau panah, Shift untuk berlari, E atau Spasi untuk interaksi dan Esc untuk jeda atau kembali. Analog juga bisa ditarik dengan mouse.
- **Main Langsung** tersedia dari judul, ikon gamepad, dan menu jeda. Cari judul berbahasa Indonesia atau Inggris, filter lokasi, atau pilih Main Bareng untuk melihat 14 lobi multipemain lokal. Gunakan kontrol dan tutorial bawaan masing-masing permainan setelah masuk.
- Tombol kembali di atas layar permainan menutup sesi. Kembali ke katalog bila berangkat dari katalog, atau ke titik semula bila mulai dari dunia. Progres yang disimpan mesin asli tetap lokal. Ronde yang belum selesai tidak dapat dipulihkan. Lanjutkan memulihkan posisi dunia. Jelajahi Dunia mengonfirmasi sebelum menggantinya.
- Bahasa, empat pengatur suara, grafis dan reset ada di Pengaturan. Reset menghapus progres dunia dan permainan versi eksperimen pada origin ini.

## Build mandiri

Gunakan folder dist sebagai root situs statis untuk proyek Vercel baru yang terpisah. Preset Vite, build npm run build, output dist, tanpa variabel rahasia atau rewrite API. Sertakan seluruh subdirektori legacy. Hindari domain produksi dan subpath. vercel.json sudah disediakan. Skrip build tidak mengunggah apa pun.

## Batasan

Eksplorasi membutuhkan WebGL 2. Peramban tanpa dukungan itu masih bisa memakai katalog, sesuai kebutuhan grafis masing-masing game. Aktifkan akselerasi grafis. Mode Hemat mengurangi detail dan bayangan. Komputer virtual dengan rasterisasi CPU bisa sangat lambat. Pengujian ukuran layar belum menggantikan pengujian Safari dan Android fisik. Saat ini area rumah memakai teras terbuka. Animasi berbasis rig prosedural, perubahan sore ke malam berdasarkan lokasi, NPC memakai rute pendek, dan beberapa benda dapat saling menutupi.

## Bukti dan panduan teknis

[Judul](evidence/start.jpg) · [Ponsel](evidence/portrait.jpg) · [Warung](evidence/walk-congklak.jpg) · [Lapangan](evidence/walk-kelereng.jpg) · [Katalog](evidence/quick.jpg) · [Kelereng](evidence/marbles.jpg) · [Setelah kembali](evidence/return.jpg)

- [Arsitektur](ARCHITECTURE.md) dan [audit v242](LEGACY_INTEGRATION.md)
- [Hasil QA remaster](REMASTER.md) dan [arsip uji v0.1](QA_REPORT.md)
- [Sumber aset dan referensi](ASSET_CREDITS.md)
- [Tahap selanjutnya](DEVELOPMENT_ROADMAP.md) dan [riwayat](CHANGELOG.md)
