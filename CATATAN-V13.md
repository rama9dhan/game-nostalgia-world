# Kampung Melati V13

## Dua gaya render

Saat berada di kampung, buka **Jeda → Pengaturan → Gaya render**. Pilihan disimpan di browser. Kedua gambar di tab diambil langsung dari game di jalan yang sama. Waktu, cuaca, posisi, dan progres tetap berlaku saat tampilan berubah.

- **Melati** adalah tampilan awal, dengan kamera lebih tinggi, material yang lebih jelas dan warna hangat.
- **Sinematik** memakai kamera lebih rendah, sudut pandang yang melebar saat melaju, kemiringan kecil ketika kamera berbelok, awan bertingkat serta pantulan lingkungan dan pemain di jalan. Saat salju menumpuk, genangan hilang. Tampilan ini diadaptasi dari video referensi untuk lingkungan dan karakter Kampung Melati.

Untuk membandingkan keduanya, coba jalur menuju pantai dari Pos Ronda pada pagi hari. Coba juga sore atau malam di Pasar Malam. Kualitas grafis dapat diturunkan tanpa mengubah progres. Pantulan membutuhkan penggambaran adegan tambahan sehingga kecepatannya bergantung pada GPU.

## Pemeriksaan revisi

| No. | Fitur dan cara memeriksa |
| --- | --- |
| 1 | Dengarkan tiga bagian musik akustik di awal kampung, lapangan dan pasar. Ombak menguat dekat pantai, bersama kokok ayam, serangga dan katak sesuai waktu. Pilih badai atau musim salju untuk membandingkan efek. Pengatur musik, suasana dan efek terpisah. |
| 2 | Main Langsung menawarkan 29 permainan. Lima kartu pertama memiliki lencana 3D. Poster baru Metro Mini Drift, Ketapel Buah dan Speedboat berasal dari paket V13. |
| 3 | Ukuran kanvas mengikuti viewport, perubahan orientasi dan pemulihan tab. Ukuran diperiksa kembali setelah transisi browser. Tes memakai simulasi perubahan tinggi dan peristiwa pemulihan di Chrome. |
| 4 | Vite memisahkan Three Core, WebGL, modul balapan, kamar, arkade dan musik. Build produksi tidak menaikkan ambang peringatan ukuran. |
| 5 | Tekstur memakai batas anisotropi GPU. Bahan, cahaya samping, pencahayaan lingkungan, bayangan dan kedalaman warna disetel ulang. Periksa tiang, atap, ubin dan jalan dari sudut rendah. |
| 6 | Stik sentuh lebih besar. Tombol Arah, selebrasi dan peregangan dihapus. Pilih ikon orang duduk, lalu seret untuk melihat sekeliling. |
| 7 | Lima bingkai di kamar menerima foto dari perangkat melalui IndexedDB. Kunjungi lagi kamar untuk memeriksa hasil. Komputer pribadi menyediakan Buka Tautan, pratinjau terisolasi dan pilihan membuka tab baru. |
| 8 | Skateboard berada di dekat Rumahku. Tekan B untuk berjalan ke papan, dorong dengan kaki kiri, meluncur dan turun. Kaki kanan diposisikan pada papan dengan IK. Posisi parkir ikut disimpan. |
| 9 | Tekan Q untuk mengambil sepeda, tahan X untuk berhenti, lalu periksa kaki kiri yang turun dan tangan mengikuti grip. Tombol K membunyikan bel. Uji rig mencakup 900 pose pedal dan 600 sampel tambahan. |
| 10 | Pada Metro Mini Drift dan Speedboat, sentuh kiri atau kanan, lalu tekan Boost. Tabrakan bus dihitung bertahap dan meliputi semua pasangan bus. Uji 36.000 langkah memakai proyeksi kotak kendaraan di koordinat dunia. |
| 11 | Ketapel Buah memakai kamera perspektif, batu dengan lintasan parabola, buah yang jatuh dan memantul, sarang tawon dan jendela kaca. Tampilan mendatar menyesuaikan orientasi. Target kemenangan 8 buah. |
| 12 | Tujuh kucing dapat dielus, digendong lalu diturunkan. Tombol baru muncul dalam jarak 0,82 m. Lapisan kedip hitam dan tanda hati dihilangkan. Si oren tetap mengikuti pemain. |
| 13 | Ada 28 kupu-kupu yang tersebar di area tanaman. Objek di kejauhan tidak perlu digambar setiap saat. |
| 14 | Tenda Pusat Hiburan, rak bebek dengan dua senapan mainan, kotak pukul dengan palu, botol dan pancing, bata pasar tanpa rumpun rumput. Adu Layangan ada di Lapangan, Metro Mini di samping Mini 4WD, Bajaj di Toko Mainan. Gerobak bakso berada di wilayah Pasar Malam. |
| 15 | Pintu Rumahku membuka ke ceruk gelap sebelum transisi kamar. Tepi laut melandai, pisang yang menghalangi pandangan dibersihkan, bendera tambahan dihapus dan papan Pos Ronda diturunkan. |
| 16 | Tes build, model, jalur, posisi benda, kamera, poster, kendaraan, audio, interaksi dan permainan tercantum dalam README paket sumber. |

## Acuan foto uji

| Foto | Bagian yang direvisi |
| --- | --- |
| 01 dan 07 | Papan Pos Ronda, kontrol dan kamera duduk |
| 02 dan 03 | Bendera lapangan dan batas laut |
| 04 dan 05 | Vegetasi dekat pasar, kebun dan pematang |
| 06 dan 20 | Kusen, ayunan daun pintu dan transisi kamar |
| 08 dan 09 | Penanda lokasi bakso dan detail permukaan bata |
| 10 | Pemulihan viewport dan pangkalan Metro Mini |
| 11 sampai 13 | Rumpun rumput, tenda, lapak, rak target dan alat permainan |
| 14 | Lokasi layangan |
| 15 sampai 19 | Jarak interaksi, ekspresi kucing dan gerakan skateboard |

Pengujian dilakukan di Chrome desktop termasuk simulasi sentuh, potret dan lanskap. Hasilnya tidak mencakup semua GPU, perangkat fisik atau kebijakan tiap situs web. Foto dan penyimpanan progres bersifat lokal pada profil serta alamat server yang sama.

