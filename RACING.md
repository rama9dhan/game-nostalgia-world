# Mini 4WD — Pencil Racing

Buka Main Langsung, atau pilih Mini 4WD di bagian Toko Mainan pada Peta dan datangi bengkel di tepi sawah. Tekan E. Pilih Blazing Arrow, Sonic Wave atau Thunder Fang, pilih tingkat kesulitan dan tekan Start Race. Di Garage, geser mobil ke samping atau atas dan bawah, lalu gunakan Zoom. Pengaturan langsung tersimpan. Reset setup mengembalikan komponen standar.

## Kontrol kedua sirkuit

| Aksi | Keyboard | Layar sentuh | Gamepad standar |
| --- | --- | --- | --- |
| Kemudi | A/D atau kiri/kanan | Panah kiri dan kanan | Stik kiri |
| Gas | W atau atas | Go / Gas | RT |
| Rem, kemudian mundur | S atau bawah | Stop / Rem | LT |
| Akselerasi ekstra | Spasi | Bolt / Nitro | RB |
| Kamera | C | Cam / Kamera | LB |
| Jeda | Esc | Pause / Jeda | Start |
| Konfirmasi, kembali | Enter, Esc | Tombol menu | A, B |
| Pulihkan posisi | T | Reset | Gunakan menu layar |
| Ulangi | R, lalu konfirmasi | Menu jeda | Gunakan menu layar |
| Suara | M | Mute / Bisu | Gunakan menu layar |

Tombol 1, 2, 3 memilih tingkat kesulitan di menu. Pengaturan gas otomatis, sensitivitas, kualitas, gerak ringan, dan pedal tersedia lewat How to Play atau jeda. Kontrol layar muncul otomatis pada layar sentuh. Di desktop pilih Pedals → Show bila diperlukan. Gamepad melayani balapan dan konfirmasi dasar. Gunakan sentuhan atau mouse untuk pilihan terperinci di garasi.

## Cara kerja

Kedua lintasan memakai jalur tertutup Catmull–Rom terukur sepanjang 3.850 meter, disampel menjadi 1.100 segmen. Mobil memiliki kecepatan maju bertanda, posisi dan kecepatan lateral. Sistem membantu mengikuti arah lintasan. Pemain bebas memilih garis balap, mengerem dan menyalip di seluruh lebar jalur. Posisi memanjang memisahkan cabang di atas dan di bawah jembatan. Kendaraan menempel pada permukaan. Tidak ada simulasi lompatan atau kerusakan fisik.

Simulasi berjalan 60 langkah per detik dengan interpolasi tampilan. Waktu per frame dibatasi hingga 200 ms. Setiap lap memerlukan 35 gerbang berurutan. T memulihkan kecepatan ke nol pada gerbang yang aman. Urutan finis memakai waktu persilangan. Tiga detik setelah pemain finis, lawan yang belum selesai tampil sebagai DNF. AI membaca kelengkungan ke depan, mencari ruang menyalip, mengerem dan sesekali meleset. Tidak ada pemindahan lawan untuk mengejar pemain.

Kecepatan merupakan skala fantasi arkade dalam km/jam. Rasio gigi tetap selama balapan. P1–P7 menampilkan tingkat daya virtual. Bantuan percepatan berlangsung 1,75 detik. Berkendara di aspal dengan laju di atas 10 m/s selama sepuluh detik mengisi ulang meter. Motor, rasio gigi, ban, rangka, roller dan rem mengubah respons fisika. Bodi, cat, lis dan pelek bersifat kosmetik.

## Integrasi

- `src/registry.js`, `menu.js`, `map.js`, `world.js`, `main.js` dan `src/pencil/hobby.js` menghubungkan meja, daftar, rute, interaksi, dan penyimpanan dunia.
- `src/pencil/session.js` mengisolasi fokus dan kembali ke layar asal. `game.js` dimuat sesuai kebutuhan, mengatur satu loop dan membersihkan sumber daya. Sistem balapan memakai penjaga sesi yang sama dengan peluncur lama.
- `track.js`, `race.js` dan `setup.js` menangani jalur, fisika, AI, konfigurasi dan skor. `car.js`, `art.js`, `circuit.js`, `boulevard.js`, `paper.js` dan `view.js` membuat geometri, kamera dan shader. `audio.js`, `input.js`, `ui.js` dan `pencil.css` menangani suara, masukan dan layar permainan.
- `gnw:mini4wd:1` memuat komponen terpilih, preferensi dan lima waktu terbaik per kesulitan. Bila penyimpanan diblokir, permainan masih dapat berlangsung dalam sesi ini. Reset dunia juga menghapus catatan balapan.
- `tools/pencil-sw.mjs` dan `vite.config.mjs` menghasilkan service worker produksi dengan versi berdasarkan aset build. Muat satu balapan saat daring dan tunggu pemasangan cache selesai. Gunakan HTTPS atau localhost dan buka dari root situs. Cache meliputi halaman utama, aset kampung dan dua sirkuit. Game iframe lama tetap memakai mekanisme pemuatan semula. Kunjungan pertama, penyimpanan yang dihapus dan server pengembangan membutuhkan akses ke server.
- Instalasi dan build ada di [README](README.md). Lihat [QA dan batasan](BAJAJ_QA.md).
