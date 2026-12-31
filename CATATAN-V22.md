# Game Nostalgia World V22

Ekstrak ZIP ke folder baru lalu jalankan **MULAI.cmd** dengan Node.js 22.12+ atau 24. Paket Siap Main sudah berisi hasil build. Paket sumber membutuhkan npm dan koneksi saat pertama dipasang. Untuk mempertahankan progres, buka di profil browser, alamat dan port yang sama. Jangan hapus data situs.

## Coba tiga perubahan ini

1. Di peta, pilih **Layar Tancep**. Datang saat malam dan lihat cahaya lentera pada karakter. Kain layar tetap polos sampai kamu menyentuh tombol **Sentuh Layar untuk Menonton**. Situs [Rama](https://rama9dhan.vercel.app) perlu internet. Tombol Pratinjau memakai gambar lokal. Kembali menutup situs.
2. Buka **Jeda → Kekuatan Elemen → Es** di dekat sakura. Arahkan ke batang, lalu tekan E. Es membentuk tepian organik di tanah dan membekukan pohon sampai ke ujung tajuk. Coba Api, lalu Padamkan Pulau. Elemen pilihan tetap aktif.
3. Masuk ke laut dan tekan T untuk menyelam. Dekati terumbu. Dua spesies baru, ikan badut dan botana biru, mengibaskan sirip dan ekor di bawah pantulan cahaya air.

## Perubahan dari V21

### P0 · Layar, elemen dan lingkungan

- Kamera bioskop menyesuaikan bidang pandang ponsel. Penyangga berada di luar tulisan, lampu plaza menerangi penonton dan deretan kontrol menyesuaikan ruang aman layar. Pratinjau lokal dikecualikan dari pemasangan awal PWA.
- Jejak es memakai jarak radial dengan variasi bentuk tepi. Akar setiap pohon menautkan batang, cabang dan daun agar membeku bersama, termasuk pada geometri gabungan.
- Bahu dan tekukan siku saat memakai kekuatan disesuaikan. Baris tombol elemen dipisahkan dari POV dan terbang di layar tegak.
- Kolong sakura lebih berisi. Kelopak dekat pagar Toko Mainan dibatasi. Kelapa di jalur pandang Cangkir Putar dan Balon Pelangi diberi jarak. Bedeng kebun dirapikan. Cangkir punya profil melengkung, bibir berlapis dan ornamen emas.
- Empat bebek menyusuri pantai, tiga rusa di lapangan. Jalur mempertimbangkan tinggi pasir, jarak antarsatwa dan penghalang. Hewan yang panik memilih arah menjauhi sumber api terdekat.

### P1 · Kendali dan interaksi

- Kamera mulai menghindar dengan interpolasi pada bingkai pertama. Batas vertikal disamakan dengan sudut efektif. Lengan kanan dirapatkan saat swafoto, termasuk saat menggendong kucing.
- Es di titik tanah yang sama digunakan ulang, maksimum 24 titik. Api mengabaikan titik itu saat membidik. Hujan dan Padamkan Pulau mempertahankan elemen. Burung yang terbang dikecualikan dari pembekuan.
- Turun dari Vespa memakai perlambatan dan transisi ke posisi berdiri. Pemain mendapat pesan jika jalur turun terhalang. Bajaj memiliki ikon sendiri dan ketiga roda berputar. Titik Pintu Ajaib dan tidur berjarak sekitar 1,25 m.

### P2 · Render dan kinerja

- Dua model bertekstur WebP 768 piksel dan Meshopt menambah 254.376 byte. Dua konsep dan dua model memakai 48 kredit Meshy. Rincian 40 GLB ada di [MODEL-V22.md](MODEL-V22.md).
- Pembaruan verteks kain berhenti saat situs aktif. Pendar lampu memakai satu grup instans. Siluet awan malam diperhalus, termasuk saat langit mendung.
- Nama menu, judul halaman, ikon dan manifest PWA menampilkan **Game Nostalgia World**. Jika pintasan lama masih menampilkan nama terdahulu, buka ulang dari alamat yang sama setelah pembaruan layanan. Sistem operasi bisa menyimpan ikon lama sementara. Saat pemasangan atau pembukaan PWA mandiri dengan koneksi aktif, layanan menyimpan menu dan aset dunia. Dua entri poster ganda dihapus agar pemasangan cache berhasil. Situs eksternal dan permainan lama dapat tetap memerlukan jaringan.

## Verifikasi yang dapat diulang dari paket sumber

- Jalankan `npm ci`, `node tools/check.mjs`, `node tools/audit22.mjs`, `node tests/fire22.mjs`, lalu `npm run build`.
- Pemeriksaan sintaks dengan `node --check` mencakup semua berkas JavaScript di src. Pemeriksaan aset mencakup 28 permainan Main Langsung, jalur statis dan identitas PWA.
- Jalankan `node play.mjs`. Dengan Chrome atau Edge terpasang, jalankan `node tests/pwa22.mjs`, `node tests/cinema22.mjs`, `node tests/elements22.mjs`, `node tests/look22.mjs`, `node tests/self21.mjs`, `node tests/blue21.mjs`, `node tests/wheels21.mjs` dan `node tests/journey21.mjs` satu per satu di terminal lain.
- Pengujian tampilan mencakup ukuran 390 × 844 dan lanskap di browser desktop. Audit statis mencari konstruksi langsung vektor, matriks, warna, Euler dan quaternion di fungsi pembaruan. Pengukuran laju bingkai pada ponsel fisik masih diperlukan untuk memastikan 60 FPS di perangkat tertentu.
