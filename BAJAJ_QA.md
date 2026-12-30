# Hasil uji · Mini 4WD dan Balap Bajaj Jakarta

Kedua sirkuit dapat dimainkan di proyek V5. Pengujian dilakukan secara lokal di Chromium 156 headless pada Linux x86-64, AMD EPYC 9V74, kuota dua inti dan RAM 8 GiB. WebGL 2 memakai ANGLE SwiftShader di CPU. Perangkat fisik belum diuji. Tidak ada deploy produksi.

## Ringkasan penerimaan

| Uji | Hasil | Bukti |
| --- | --- | --- |
| Instalasi terkunci, pemeriksaan aset dan build Vite | Lulus. Node 24.22.3, Vite 7.3.8. Chunk Three.js 508,33 kB menghasilkan peringatan ukuran. Chunk balapan dimuat sesuai kebutuhan, JS 42,26 kB atau gzip 20,08 kB, CSS 5,22 kB. | [Instalasi](evidence/racing/mini-ci.log), [build](evidence/racing/final-race-build.log) |
| Katalog awal | 24/24 dibuka, diberi satu aksi dan ditutup lewat Main Langsung. 24/24 lewat kampung dengan posisi kembali diperiksa. Tidak menguji semua level tiap permainan. | [Katalog](evidence/raceLegacy.json), [kampung](evidence/raceWorld.json) |
| Navigasi dan kampung | 841 pasangan rute lolos. Interaksi bengkel lewat peta dan pindah langsung. Lima sesi Mini 4WD, posisi dan kamera sama saat kembali, jumlah listener setelah pengumpulan sampah tetap 87. Tidak ada RAF balap, konteks audio aktif atau kanvas balap yang tertinggal. Escape, browser Back, kehilangan konteks dan masuk Bajaj sesudahnya lulus. | [Rute](evidence/racing/mini-routes.log), [sesi](evidence/racing/mini-world-current.log) |
| Fitur lama | Dialog Bu Sari, pakaian, waktu, bahasa Inggris, kucing, kembali dari Bajaj dan pemulihan konteks kampung lulus. | [Nostalgia](evidence/racing/nostalgia-race.log) |
| Mini 4WD | Input keyboard otomatis menyelesaikan 105 gerbang dalam 188,53 detik waktu simulasi di Easy, termasuk lap 65,14 / 61,62 / 61,77. Reload offline, hasil, penyimpanan, retry dan kembali lulus. | [Log](evidence/racing/mini-finish-v6.log), [hasil](evidence/mini-results.jpg) |
| Bajaj | Interaksi pangkalan, ketujuh pilihan cat, warna kustom, reset, naik, kamera kabin, resize, 105 gerbang dan kembali lulus. Waktu simulasi 194,36 detik di Easy dengan lap 66,98 / 63,65 / 63,74. Skor Mini 4WD dan riwayat permainan lama tetap terpisah. | [Log](evidence/racing/bajaj-race-v6.log), [hasil](evidence/prix-results.jpg) |
| Bajaj setelah koneksi diputus | Batal saat naik, muat ulang dari cache, warna Hijau Betawi, masuk balapan, maju dan kembali ke kampung lulus. | [Log offline](evidence/racing/bajaj-offline.log) |
| Fisika dan AI | Semua pembalap AI menyelesaikan tiga lap di tiga kesulitan pada kedua lintasan. Uji arah terbalik, gerbang yang terlewat, reset dekat finis, sambungan lintasan, beda tinggi jembatan 24,96 m, dinding, tabrakan, permukaan, boost, tiga bodi, penyimpanan rusak dan diblokir lulus. | [Mini 4WD](evidence/racing/mini-unit.log), [Bajaj](evidence/racing/bajaj-physics.log) |
| Layar dan masukan | Semua ukuran di bawah lulus tes dimensi dan tumpang tindih HUD Mini 4WD. Perubahan orientasi saat balapan, kombinasi kemudi dan gas lewat CDP, touchCancel, gamepad simulasi dan pelepasan input, mute, kehilangan fokus, jeda dan konfirmasi ulang lulus. | [Log layar](evidence/racing/mini-layout-current.log) |
| Garasi | Semua kategori Mini 4WD dapat diubah, konfigurasi dan kesulitan tersimpan sesudah reload. Ketiga bodi diuji menang di Easy memakai pengemudi otomatis. | [Garasi](evidence/mini-custom.jpg), [reload](evidence/racing/solo-perf.log) |

Ukuran CSS layar balap Mini 4WD yang diuji adalah 320×568, 360×640, 390×844, 430×932, 844×390, 667×375, 768×1024, 1024×768, 1280×720, 1920×1080 dan 2560×1080. Sebagian menu, garasi dan hasil diuji pada ukuran representatif. Bajaj diuji antara lain pada 690×412, 390×844 dan 844×390. Menu sempit dapat digulir.

## Performa yang terukur

Masing-masing pengukuran mandiri menggunakan 80 sampel setelah melewatkan 15 frame awal, kualitas rendah, 844×390. Pengukuran panggilan gambar dan segitiga adalah satu titik pada akhir sampel. Tingkat resolusi otomatis turun ke 0,55 kali resolusi internal awal.

| Sirkuit | p50 | p95 | Draw calls | Segitiga | Tekstur |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Mini 4WD](evidence/racing/solo-perf.log) | 100 ms | 166,7 ms | 26 | 35.526 | 5 |
| [Bajaj](evidence/racing/bajaj-offline.log) | 83,3 ms | 150 ms | 101 | 79.366 | 7 |

Render pertama Mini 4WD teramati setelah 1,296 detik, termasuk jeda otomatisasi. Heap JS sekitar 36 MB pada akhir pengukuran. [Saat tes lain berjalan](evidence/racing/mini-perf-current.log), p50 Mini 4WD menjadi 166,6 ms, p95 283,4 ms. Target 30–60 FPS belum tercapai dengan rendering software ini. Kinerja GPU ponsel, desktop, Safari dan PWA fisik belum diketahui. Prioritas berikutnya adalah profil perangkat nyata, pengurangan detail kendaraan jauh dan biaya shader pada kualitas rendah.

## Cara membaca bukti

- Pengujian tiga lap di browser memakai jam virtual dan input keyboard yang mengikuti kelengkungan lintasan. Harness menonaktifkan panggilan gambar WebGL selama percepatan antarcuplikan. Simulasi, AI, urutan checkpoint dan skor berjalan dari kode build. Waktu uji tiga lap tidak mengukur kecepatan rendering atau kemampuan pemain manusia.
- Tangkapan layar dan kedua video berasal dari permainan yang dirender. Video tanpa suara disusun dari 195 frame masing-masing dengan waktu virtual 15 fps. Audio prosedural teruji aktif dan dapat dibisukan. Mutu suara belum dievaluasi pada speaker fisik.
- Perbandingan gambar dengan referensi disediakan di berkas terpisah GNW-Galeri.html. Kejar dan onboard mempertahankan arah gerak serta susunan mobil, dengan cowl dan roller menggantikan kokpit Formula. Garis pensil lebih kontras, lintasan dan proporsi kendaraan berbeda. Bajaj memakai palet senja, kabin, lampu jalan dan rute sendiri.
- Pemeriksaan tampilan menemukan kamera awal terpotong, sisi bengkel tertutup bangunan dan frame ultrawide salah rasio. Jarak dan titik bidik kamera, letak bengkel dan pemeriksaan ukuran sebelum render diperbaiki. Pemeriksaan juga menemukan listener DOM yang tertahan dan enam prefetch iframe saat offline. Keduanya diperbaiki dan diuji ulang.
- Tidak ada pengujian perangkat sentuh, gamepad fisik, takik layar asli, keseimbangan lewat pemain manusia, semua tautan referensi luar, atau sesi ketahanan berjam-jam. Proyek V5 ini menyediakan kucing sebagai teman yang aktif. Sepeda yang disebut di dokumentasi historis tidak tersedia sebagai item aktif dalam basis yang diterima. Tidak ada sistem sepeda yang dihapus oleh pembaruan ini.

## Menjalankan ulang

Jalankan dari root proyek setelah npm ci. Browser memakai playwright-core dan /usr/bin/chromium, atau tetapkan CHROMIUM_PATH. Server pengujian harus memakai hasil build untuk tes service worker.

```sh
npm run build
node tests/routes.mjs
node tests/mini.mjs
node tests/bajaj-physics.mjs
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Di terminal kedua, gunakan perintah berikut. STILL membatasi animasi kampung untuk pengujian software. Tanpa opsi tersebut, npm test menjalankan kedua jalur dengan animasi biasa.

```sh
export URL=http://127.0.0.1:4173/
MODE=quick OUT=raceLegacy npm test
MODE=world STILL=1 OUT=raceWorld npm test
node tests/mini-world.mjs
node tests/nostalgia-bajaj.mjs
node tests/mini-layout.mjs
node tests/mini-perf.mjs
node tests/mini-finish.mjs
node tests/bajaj-race.mjs
node tests/bajaj-offline.mjs
node tests/mini-view.mjs
FRAMES=../clip node tests/mini-clip.mjs
BAJAJ=1 FRAMES=../bajaj-frames node tests/mini-clip.mjs
```

Tidak ada skrip lint terdaftar. Berkas [perubahan](CHANGED_FILES.txt) membandingkan isi sumber dengan paket V5 Bajaj sebelumnya. Panduan teknis ada di [RACING.md](RACING.md) dan [BAJAJ_ADVENTURE.md](BAJAJ_ADVENTURE.md).
