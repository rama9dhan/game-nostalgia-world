# Kampung Melati V10

Mulai dengan **MULAI.cmd**. Untuk membawa progres dari v9.5, gunakan profil peramban, nama host dan port yang sama. Jangan hapus penyimpanan situs. Tombol kembali dari balapan dan kamar mengembalikan permainan ke dunia utama.

## Perubahan dan cara memeriksanya

| No. | Fitur | Hasil dan cakupan |
| --- | --- | --- |
| 1 | Rambut | Peta warna di player.glb diperbaiki. Tampak depan, tiga perempat, samping dan belakang diperiksa pada pose diam dan lari. Warna pilihan pemain masih tersedia. |
| 2 | Penempatan | Pohon di dekat jembatan dipindah ke sisi jalan. Uji 175 bidang tabrakan tidak menemukan irisan di atas toleransi 8 mm. Seluruh 1.156 pasangan rute lolos. |
| 3 | Kucing | Ketujuh kucing bisa dielus, dibawa berjalan atau berlari, lalu diturunkan. Kucing menghadap ke depan di dada dan kucing oren tetap mengikuti. Kelima GLB kucing dipertahankan persis dari v9.5. |
| 4 | Bajaj Express | Delapan corak berbeda, satu pengemudi pada kendaraan pemain. Ada kemiringan bodi, efek benturan, asap knalpot, percikan dan jalan kampung. Simulasi kampanye menguji 2, 3 dan 3 putaran serta tabrakan. |
| 5 | Pantai dan Speedboat | Dermaga barat bisa dicapai dari kampung. Empat perahu kosong, tiga suasana waktu, tiga tingkat ombak, minimap, buih, percikan dan tetesan lensa. Uji kemudi menuntaskan 36 gerbang dalam dua putaran di tingkat Klasik. |
| 6 | Rumahku | Masuk dari depan rumah. Uji membuka komputer, mengakses galeri, tidur dan bangun pada hari kedua. MelatiNet menyajikan kabar, cuaca, catatan, riwayat lokal dan rekor Speedboat. |
| 7 | Hape | Kamera depan dan kamera dunia, foto JPEG, video, galeri, unduh dan bagikan. Uji foto dan rekaman lewat peramban serta pemutaran di galeri. |
| 8 | Hewan | Tiga ayam, tiga burung, enam kupu-kupu bersayap animasi. Uji memegang dan melepas ayam serta burung. NPC manusia masih dinonaktifkan. |
| 9 | Permainan kampung | 24 properti lama diberi detail tiga dimensi, bahan dan ornamen sesuai lokasi di src/places.js. Akses Toko Mainan dan Pasar Malam tetap memakai progres balap yang sama. |
| 10 | Cahaya | Warna atmosfer, cahaya tepi, bayangan dan lampu hangat menyesuaikan waktu. Gunakan jam untuk berpindah antara pagi, sore dan malam. |
| 11 | Salju | Shader permukaan untuk atap, kanopi, tanah dan jembatan berbagi geometri yang sama. Dua lapisan serpihan bergerak di sekitar pemain. |
| 12 | Musim | Di menu Jeda, tepat di bawah Ubah Avatar. Hasil muncul tanpa menutup menu. |
| 13 | Cuaca | Uji seluruh 16 kombinasi empat musim dengan cerah, hujan, badai petir dan mendung. Efek badai mengikuti preferensi pengurangan gerak perangkat untuk kilatan. |
| 14 | Gerak | Ekspresi wajah, tatapan, kedipan, tekukan badan, IK kedua lengan dan pijakan kaki. Baca ANIMASI.md untuk 12 prinsip gerak. |
| 15 | Pintu Ajaib | Satu pintu di taman dengan empat tujuan. Uji membuka pilihan tujuan dan masuk ke balap laut. |
| 16 | Masuk dunia | Kartu pos dari blueprint 08, kucing di bilah progres, tips dan transisi kamera. Aset inti dimuat paralel. Kamar dan balapan laut dimuat saat masuk. |
| 17 | Validasi | Pemeriksaan berkas, model pemain dan kucing, build produksi, rute, penempatan serta sesi peramban lokal. Ada peringatan ukuran modul Three.js dari Vite. |

## Penyimpanan dan integrasi

- Dunia menggunakan `gnw:world:1`. Saat tidur, hari dan waktu diperbarui. Rekor permainan tetap disimpan di kunci masing-masing. Galeri menggunakan IndexedDB `melati-foto` dan beralih ke memori sesi bila penyimpanan tidak tersedia. Unduh rekaman yang ingin disimpan permanen.
- Hape merekam gambar permainan, tanpa memakai kamera atau mikrofon fisik. Format video bergantung pada dukungan MediaRecorder. Tombol Instagram, Threads, TikTok dan Facebook membuka menu berbagi sistem pada perangkat yang mendukung pengiriman berkas. Jika tidak tersedia, gunakan unduhan, salin keterangan dan buka tautan platform. Pengguna memilih sendiri tujuan dan mengonfirmasi publikasi. OAuth dan pengunggahan langsung memerlukan penyedia melalui `addProvider`, `connectAccount` dan `publishMedia` di src/social-share.js.
- Untuk menambah tujuan Pintu Ajaib, tambahkan entri unik pada `portalGames` di src/portal-games.js. Gunakan `game` untuk ID permainan terdaftar atau `route` untuk tujuan yang memiliki penangan di src/main.js. Tujuan baru memerlukan implementasi permainannya.
- Sesi yang dikembalikan `speedboat(opt, done)` di src/adventures/speedboat/session.js menyediakan `mountPlayerRider(characterModel, seatOffset)`. Offset awal [0, 0.72, -0.32] dalam koordinat lokal perahu. Kirim salinan model untuk menghindari perpindahan pemain utama dari kampung.
- Uji peramban mencakup 28 akses ke 26 permainan lama, posisi kembali, HUD 360 px serta alur fitur baru. Simulasi ini tidak memeriksa setiap bingkai, poligon dekorasi, kombinasi aksesori, perangkat atau layanan sosial. Kontak pose dan pencahayaan diperiksa melalui sampel visual. Laju bingkai dan waktu muat bergantung pada perangkat. Tidak ada perbandingan waktu muat terkontrol dengan v9.5.

## Aset dan kredit

V10 memakai proyek dan referensi visual pengguna. Tidak ada kredit Meshy yang dipakai dalam pengerjaan V10. Bajaj dikembangkan dari rig kendaraan proyek. Detail lingkungan, meja dan kios disusun di Three.js. Kucing memakai lima GLB Meshy yang sudah tersedia. Hewan tambahan berasal dari unduhan gratis.

- Ayam dan burung menggunakan model Quaternius. [Chicken di Poly Pizza](https://poly.pizza/m/Z3RCoCYss4) dan [Bird di CodeLove](https://models.codelove.in/models/q-animals-bird/).
- Kupu-kupu menggunakan karya CC0 Čestmír Dammer dengan tekstur dari dokumentasi foto Rick Hoppmann. Aset dikonversi di Blender dengan animasi terbang dan tekstur WebP. Sumber ini dipilih karena pencarian aset gratis Meshy tidak tersedia melalui konektor dan hewan harus berasal dari unduhan gratis. [Butterfly Animated di OpenGameArt](https://opengameart.org/content/butterfly-animated).
- Ranjang, kursi, rak buku, tanaman dan lampu memakai House Interior Pack dari Quaternius. [Daftar lisensi aset](https://github.com/trebeljahr/quaternius-showcase/blob/main/LICENSES.md).
- Perahu, meja dan monitor memakai [Watercraft Kit](https://kenney.nl/assets/watercraft-kit) dan [Furniture Kit](https://kenney.nl/assets/furniture-kit) Kenney melalui [koleksi GLB](https://huggingface.co/datasets/rxr1/kenney-glb).

