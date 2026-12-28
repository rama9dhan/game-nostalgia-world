# Kampung Melati V16

## Perubahan di pulau

- Model karakter, hewan dan lingkungan memakai 36 GLB yang dipertahankan dari V15. Pepohonan memakai gugus daun bervolume dan perubahan warna musim. Bunga berkelopak melengkung dan pakis bergerak mengikuti angin. Bayangan awan lembut terbatas pada cuaca mendung.
- Material PBR memakai lapisan tanah dan serat katun dari Poly Haven, noise prosedural, relief dan roughness. Peta ambient occlusion dibuat saat memuat dunia. Jalur HDR Medium dan High menambahkan occlusion berbasis kedalaman saat resolusi mencukupi, warna bayangan dingin, sorotan hangat, bloom dan vinyet tipis. Jalur ringan mempertahankan bayangan kontak. Kulit memakai pendekatan hamburan cahaya dalam shader dengan transmisi hangat di area tipis.
- Pasir dan bata menyatu melalui batas berbasis noise. Tebing batu menutup celah jembatan dan ujung sungai. Tepi Sungai menggantikan nama area lama. Bangku lapangan, orang-orangan sawah, papan arah dan benda bulat pantai dibersihkan. Tiang tepi jalan, ujung pagar dan jarak antarfurnitur pantai diperbaiki.
- Pagar sekolah memakai bidang kolisi yang diperluas. Posisi mobil di kedua meja Mini 4WD mengikuti garis tengah jalur, tinggi lintasan serta arah tangennya. Sepeda bisa mengikuti sisi penghalang dan berputar untuk keluar. Kendaraan mulai di depan rumah. Titik permainan Gimbot dan Gelang Air ada di Toko Mainan.
- Air pasang memicu cipratan saat cerah. Butiran tanah muncul saat berlari. Percikan dari roda belakang memakai arah gerak. Tiga ayam memiliki warna berbeda. Enam kucing kampung menyusuri rute lintas wilayah. Si oren menyusul pemiliknya saat di darat.
- Kamera mendukung putaran bebas, inersia, gulir dan cubit. Hape menampilkan WebGL langsung dan menyalin gambar hanya saat mengambil foto atau merekam. Lensa dapat dibalik ketika merekam. Galeri Hape dan PC berbagi tombol hapus. Situs yang menolak iframe dapat dibuka di tab tersendiri.
- Pintu masuk, keluar dan portal memakai engsel. Kamar memiliki lemari dan panel aksi sesuai jarak. Musik kampung dimuat dari MP3 lokal. Pletokan memakai gravitasi, empat ramp dan lompatan. Ketapel memakai bidikan manual. Pintu Ajaib menyediakan tujuh kartu tujuan bergambar.
- Berenang, papan selancar dan speedboat bebas memakai gerak, propulsi dan efek air tersendiri. Batas aman mengikuti garis pantai. Simpanan saat di laut memakai lokasi aman terakhir di darat. Balapan Speedboat tetap terpisah.

## Pemeriksaan yang dapat diulang

| Perintah | Cakupan |
| --- | --- |
| `node tools/check.mjs` | Entri Main Langsung dan aset |
| `npm run build` | Paket produksi Vite |
| `node tests/placement.mjs` | Area penghalang, tinggi permukaan dan akses pantai |
| `node tests/routes.mjs` | Rute antartujuan |
| `node tests/ground16.mjs` | Naik turun empat ramp, lompatan, dua putaran pulau |
| `node tests/arena-physics.mjs` | Duel, tembakan, perisai, pickup dan respawn |
| `node tests/arena-touch.mjs` | Kontrol sentuh Pletokan |
| `node tests/sea16.mjs` | Renang, mengapung, selancar, kapal, pagar dan portal |
| `node tests/self16.mjs` | Selfie kucing, filter, zoom, foto, hapus dan video dua lensa |
| `node tests/room16.mjs` | Lemari, tidur, PC dan keluar kamar |
| `node tests/light16.mjs` | Jalur komposit HDR dan kamera |

Kinerja mengikuti GPU, resolusi, cuaca dan browser. Pengujian browser otomatis memakai mesin lokal. Pengaturan Medium menyesuaikan resolusi secara dinamis. Gunakan Low pada perangkat yang kesulitan menjaga laju gambar.
