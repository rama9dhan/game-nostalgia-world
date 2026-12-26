# Kampung Melati V11

## Tur singkat

Mulai dari Rumahku. Coba papan dengan **B**, tekan **J** saat meluncur, lalu turun sebelum masuk rumah. Kamar bisa dijelajahi dengan tombol arah, joystick, dan seret kamera. Buka komputer, lalu pilih Game Warnet. Rantai Kelereng memakai garis bidik dan tembakan warna. Benteng Bata memakai pantulan bola dan bonus pelebar papan.

Di luar, pergi ke warung dan ajak Bu Sari mengobrol. Setiap warga punya tiga topik. Simpan satu tips lalu buka Catatan dari menu Jeda atau MelatiNet. Temui juga Pak Bambang di Pos Ronda, Bu Lina di SD, Pak Darto di pantai, Mas Eko di Toko Mainan, dan Bang Udin di pasar.

Di Lapangan ada sepeda dan pohon buah. Balap BMX dua putaran memakai avatar pemain. Ambil Es Mambo untuk menambah kecepatan. Jaga jarak dari ayam dan lompat sebelum polisi tidur. Ketapel Buah memakai layar bidik 2D bergaya ilustrasi. Ambil delapan buah dalam satu menit. Kaca dan sarang tawon mengurangi skor.

Pintu Ajaib menghubungkan kampung dengan Metro Mini Drift. Di jalur malam, tahan Spasi saat berbelok lalu lepas untuk mendapat dorongan. Bus lawan membawa warna Kopaja, Mayasari, dan PPD. Sistem kemudi balap membantu mengikuti arah jalan.

Coba jalur barat menuju pantai. Tiga celah di pagar menghubungkan rumput dengan pasir. Jalur tengah menuju dermaga. Duduk di kursi pantai, lalu dekati jetboat. Pilih waktu dan kondisi air sebelum balapan dua putaran.

## Implementasi

- `shore.js`, `land.js`, `evening.js` dan `adventures/speedboat/ocean.js` mengatur batas pantai, transisi permukaan, cahaya, burung, gelombang, buih dan bendera. Setelan waktu otomatis memadukan jam permainan dengan posisi. Pilihan manual tetap tersedia.
- `walkable.js` membaca segitiga teras yang menghadap ke atas. `diorama.js` menggabungkan sampel dengan tangga rumah, dek jembatan, dermaga, dan ketinggian pantai. Transisi turun dihaluskan per frame.
- `places.js` dan `craft.js` memakai model khusus per aktivitas, material, papan nama dan 24 desain lambang. Bagian yang diam digabungkan ke mesh dan instans. Sebagian besar prop dibentuk dalam Three.js. Nama file GLB tidak mewakili jumlah objek di dunia.
- `cat-models.js` menambahkan gerak kepala, ekor dan telapak setelah mixer. Shader kelopak mata membaca posisi asli setiap motif sebelum deformasi tulang. Lima berkas GLB kucing tetap identik dengan paket masukan.
- `skateboard.js`, `player.js`, `rides.js` dan `cradle.js` mengatur antisipasi, dorongan, kemiringan, pendaratan dan gerakan tangan. Pengendara speedboat dan BMX memakai karakter aktif.
- `npcs.js` memuat enam warga 3D. Jalur sprite warga lama tetap nonaktif. Gambar sprite warga 2D tidak disertakan. Untuk memakai mode lama diperlukan kembali berkas public/sprites/npc-*.webp dari V10. `pencil/boulevard.js` memakai instancing rumah dan gerobak. Gerak benturan di arena memakai arah dan besar impuls.
- Kontrol utama memakai ikon SVG. Simbol bidak catur, jenis kartu, angka dan penanda skor tetap menjadi bagian permainan lama.

## Save

Simpan profil browser dan alamat server yang sama saat pindah dari V10. Alamat `localhost` dan `127.0.0.1` memiliki penyimpanan terpisah. Save dunia memakai `gnw:world:1`. Catatan memakai `gnw:catatan:1`. Rekor mini-game disimpan dengan awalan `gnw:warnet:`, `gnw:best:` dan `gnw:time:`. Jangan hapus data situs saat memperbarui game.

## Aset baru dan lisensi

Semua sumber berikut memakai [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Tidak ada token Meshy yang dipakai untuk warga. Aset V10 yang dipertahankan tercantum dalam ASSET_CREDITS.md.

| Sumber | Pemakaian |
| --- | --- |
| Quaternius [Modular Men](https://quaternius.com/packs/ultimatemodularcharacters.html) dan [Modular Women](https://quaternius.com/packs/ultimatemodularwomen.html) | Casual2, Farmer, Beach, Worker, Formal, Casual |
| Quaternius [Platformer Game Kit](https://quaternius.com/packs/ultimateplatformer.html) | Adaptasi Idle, Wave dan Yes untuk rig warga |
| Quaternius [Modular Streets](https://quaternius.com/packs/modularstreets.html) | Lampu jalan, lampu lalu lintas dan rambu |
| Kenney [Mini Arcade](https://kenney.nl/assets/mini-arcade) dan [Mini Skate](https://kenney.nl/assets/mini-skate) | Mesin arcade, meja hoki, papan pajangan |

Berkas sumber diperoleh dari [Quaternius Showcase](https://github.com/trebeljahr/quaternius-showcase/blob/main/LICENSES.md) dan [Kenney GLB](https://huggingface.co/datasets/rxr1/kenney-glb). Bodi jetboat dan bus, sepeda, papan yang bisa dinaiki, poster kamar, arena ketapel, serta papan nama dibuat untuk proyek ini. Pengolahan aset dilakukan secara lokal. Daftar model aktif ada di MODEL-V11.md.

## Verifikasi

Paket sumber menyertakan pengujian Node dan Playwright. Setelah `npm ci`, jalankan `npm run build` lalu `node play.mjs`. Untuk tes browser gunakan Chrome atau Edge dan setel variabel URL jika memakai port selain 4173.

| Pengujian | Cakupan |
| --- | --- |
| `node tools/check.mjs`, `node tools/check-cats.mjs`, `node tools/player/check.mjs` | Berkas game, animasi, ukuran, tekstur, rig dan geometri |
| `node tests/placement.mjs` dan `node tests/routes.mjs` | Area tabrakan, tinggi sampel, batas peta dan 1.521 pasangan rute |
| `node tests/polish.mjs` dengan FULL=1 | Papan, lompat, enam warga, catatan, Pintu Ajaib, dua lokasi baru, gazebo, pengendara, kamar dan PC |
| `node tests/direct-games.mjs` | 24 game lama serta dua akses untuk masing-masing balapan Mini 4WD dan Bajaj, termasuk posisi kembali |
| `node tests/expansion.mjs` dengan FINISH=1 | BMX dan Metro Mini sampai finis, skor Ketapel Buah |
| `node tests/sea.mjs` | Preset laut dan 36 gerbang speedboat |
| `node tests/cats.mjs` | Elus, gendong, jalan, lari dan turunkan untuk ketujuh kucing |
| `node tests/bajaj-physics.mjs` dan `node tests/catalog.mjs` | Fisika balapan, benturan dan tampilan katalog pada tujuh ukuran layar |

Uji visual memakai Chromium dengan WebGL. Pemeriksaan titik dan rute tidak menjamin semua pose bebas irisan di setiap frame. Laju gambar dipengaruhi GPU, resolusi dan peramban. Gunakan mode Hemat bila perlu. Panduan dan laporan V10 yang tersisa di sumber adalah arsip versi sebelumnya.
