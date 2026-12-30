# Pulau Nostalgia V19

## Coba dalam lima menit

1. Berdiri di jalan depan Rumahku. Pilih Fall, tekan T, terbang di atas lapangan lalu seret kamera. Bandingkan warna pohon rindang dengan pohon kelapa. Tekan Y untuk melihat dari mata pemain. Tekan T untuk mencari tempat mendarat.
2. Dekati laut di Teluk Nostalgia. Renang melewati samping dermaga, tekan Selam, lalu tahan panah bawah sampai mendekati karang. Tekan T untuk kembali ke permukaan.
3. Lalui pasir dengan Vespa, sepeda dan skateboard. Cek garis ban dan jejak telapak pemain serta kucing. Saat berlari, si oren mempercepat langkah lalu melambat lagi di dekat pemain.
4. Buka pengaturan bahasa. Papan 3D, nama sekolah, teluk dan meja permainan diperbarui di tempat. Kunjungi Warung Nostalgia untuk melihat rak jajanan.
5. Di Bianglala, buka kamera, ambil foto, dan coba jeda. Kendaraan diparkir sebelum naik, obor disimpan dan tangan mengikuti palang.

## Perubahan teknis

- Baling-baling memakai bilah melengkung selebar 35,6 cm secara keseluruhan. Bibir dudukan mengikuti kontur rambut. Poros dan rotor mengikuti tulang kepala, termasuk saat karakter miring. Gerak terbang mencakup ancang-ancang, lepas landas, kaki menggantung asimetris, gerak susulan tangan dan kaki, belokan melengkung dan tekukan lutut saat mendarat.
- Cahaya langit berasal dari panorama awan CC0 yang dipadukan dengan arah matahari, bulan, cuaca dan warna air. Permukaan laut, jejak, kanopi, kelopak, penanda toko, atap dan halaman sekolah diperbarui. Kelapa tetap hijau pada musim gugur sesuai revisi terakhir.
- Bawah laut memiliki enam kelompok bentuk ikan, variasi corak, tiga penyu, anemon, rumput laut, bintang laut, kerang, karang, gelembung dan pola cahaya. Penggambaran objek berulang memakai instancing. Objek di luar pandangan dipangkas. Filter audio mengikuti kedalaman. Area laut tetap dibatasi pelampung.
- Resolusi menyesuaikan waktu per bingkai tanpa melepas tombol yang ditahan. Sasaran 60 FPS bergantung pada perangkat. Gunakan kualitas rendah bila GPU terbatas. Diperlukan WebGL 2.
- Satu bendera di sekolah, kios kedua menjadi rumah, jepitan semak dan pagar diperbaiki, gerak rambut dinonaktifkan, alis dan warna kulit tangan diperbaiki. Rute evakuasi tidak dapat melompat dari tepi kiri ke kanan grid.

## Tindak lanjut audit V18

| Kasus | Perubahan |
| --- | --- |
| 1. Coba Lagi | Simpan tujuan peluncuran dan kondisi pemain sebelum memuat ulang. |
| 2. Dua tab | Tolak penulisan progres dari tab dengan salinan usang. |
| 3. Kemenangan | Gunakan hasil permainan, termasuk catur. Waktu di menu tidak dihitung sebagai kemenangan. |
| 4. Reset | Bersihkan progres permainan lewat penyimpanan terpusat. Foto pribadi ditangani terpisah. |
| 5. Avatar | Kembalikan pemain ke tempat aman dekat kendaraan. |
| 6. Kabin | Perbaiki pandangan saat kabin masih rendah dan di layar tegak. |
| 7. Main Langsung | Perbarui penghitung saat kembali dalam sesi yang sama. |
| 8. Jalur kembali | Pertahankan asal peluncuran untuk permainan khusus. |
| 9. Filter | Selaraskan lokasi dan urutan riwayat. |
| 10. Bahasa | Perbaiki label cuaca dan bahasa Inggris. |
| 11. Katalog | Sesuaikan pemeriksaan otomatis dengan 30 permainan. |
| 12. Jam | Jelaskan durasi pengaturan manual. Sesi baru kembali ke otomatis. |

Simpanan lama memakai kunci yang sama. Jalankan di alamat, port dan profil peramban yang sama. Jika penyimpanan peramban ditolak, cadangan memori hanya berlaku selama sesi berjalan.

## Pengujian dari paket sumber

Jalankan npm ci, npm run build lalu node play.mjs. Gunakan Chrome atau Edge untuk npm test. Skrip di tests dapat memakai URL dan CAPTURES dari lingkungan. Uji sky19, flight19, depth19, trails19, gait19, island19, outlook19 dan live19 mencakup perjalanan, kamera, satwa, panel kontrol dan bahasa. Pengujian otomatis memakai profil sementara. Pengukuran browser headless tidak mewakili FPS pada ponsel fisik.
