# V17 · Dua belas prinsip animasi dalam gerak karakter

Rig asli digerakkan oleh klip dasar dan lapisan pose prosedural di `player.js`, `playerWardrobe.js`, `cradle.js`, `world.js` dan `tides.js`. Pose sebelumnya dipulihkan sebelum sampel baru untuk membatasi pergeseran sendi.

| Prinsip | Penerapan |
| --- | --- |
| Squash and stretch | Pinggul merendah saat kompresi dan melurus ketika mendorong. Kucing bereaksi saat terangkat. |
| Anticipation | Lutut siap dan tangan menjangkau pagar sebelum tolakan. |
| Staging | Lensa selfie memberi tempat pada wajah dan kucing, tangan kamera menjulur ke sisi bingkai. |
| Straight ahead dan pose to pose | Waktu kayuhan renang terus terintegrasi. Tumpuan pagar, puncak, dan pendaratan memiliki fase pose terpisah. |
| Follow through dan overlapping action | Rambut merespons perubahan kecepatan, pergelangan tangan menyusul siku, badan mengikuti bahu. |
| Slow in dan slow out | Transisi lari, masuk air, mengapung serta mengangkat kucing memakai interpolasi halus. |
| Arcs | Lengan menyapu air, tubuh melengkung melewati pagar, dan kucing terangkat lewat lintasan busur. |
| Secondary action | Kedipan dengan selang bervariasi, pipi, napas, gerak kepala dan ayunan tangan. |
| Timing | Tendangan berfrekuensi dua kali ayunan lengan. Gerakan melambat saat berhenti. |
| Exaggeration | Aksen pada dorongan, angkatan lutut, senyum dan gerak ambil napas. |
| Solid drawing | Rangka tiga dimensi, sumbu engsel, tumpuan tangan dan IK menjaga proporsi. |
| Appeal | Ekspresi berubah halus saat diam, penasaran, memegang kucing, selfie, selancar dan mengambil napas. |

# Gerak pemain dan kucing

Coba aktifkan Salju, lalu cari kucing abu-abu polos dekat SD Tunas Jaya. Elus untuk melihat reaksi hati. Gendong, berjalan, lalu tahan Shift. Putar kamera ke depan untuk melihat posisi kedua tangan. Si oren tetap mengejar pemain. Tekan F untuk melihat gerakan menurunkan kucing.

## Asal model

V10 memakai kelima GLB dari paket Kucing-Meshy-GLB milik pengguna tanpa ekspor ulang. Klip asli menjadi dasar untuk koreksi pose saat bermain. Kucing abu-abu polos memakai bentuk model abu-abu belang dengan tekstur bulu baru. Mata, hidung dan bagian dalam telinga tetap berwarna. Lima GLB dipakai bersama oleh tujuh kucing, masing-masing dengan kerangka dan waktu animasi sendiri.

| Motif | Jumlah | Lokasi awal |
| --- | ---: | --- |
| Oren | 1 | Dekat Rumahku, mengikuti pemain |
| Belang tiga | 2 | Jalan Utama dan Lapangan |
| Hitam putih | 2 | Warung Bu Sari dan Pasar Malam |
| Abu-abu belang | 1 | Pos Ronda |
| Abu-abu polos | 1 | SD Tunas Jaya |

## Penerapan 12 prinsip animasi

1. **Squash and stretch**. Saat siap diangkat, tubuh kucing memendek hingga 6,1% dan melebar sedikit. Saat naik, tubuh memanjang sebentar.
2. **Anticipation**. Pemain menekuk lutut dan mencondongkan badan sebelum menerima berat kucing.
3. **Staging**. Kucing tegak di dada dengan wajah menghadap ke depan. Kedua lengan melingkar di bawah kaki depan.
4. **Straight ahead dan pose to pose**. Pose jongkok, angkat dan peluk menjadi patokan. Saat permainan berjalan, gerakan bahu dan goyangan kucing dihitung dari keadaan sebelumnya.
5. **Follow through dan overlapping action**. Lengan dan kucing mengikuti naik-turun bahu dengan sedikit jeda. Ekor bergerak mengikuti iramanya sendiri.
6. **Slow in dan slow out**. Kurva halus memperlambat gerak saat tangan mendekat dan saat kucing tiba di pelukan.
7. **Arcs**. Lintasan kucing melengkung hingga 7,7 cm di atas garis langsung antara tanah dan pelukan.
8. **Secondary action**. Kepala pemain menunduk, telinga kucing bergerak, dan hati muncul saat dielus.
9. **Timing**. Mengangkat atau menurunkan memakan 0,92 detik. Peralihan klip kucing berlangsung 0,16 detik. Irama berjalan mengikuti kecepatan.
10. **Exaggeration**. Pantulan lembut hingga 2,1 cm mempertegas saat beban kucing berpindah ke lengan.
11. **Solid drawing**. Dalam ruang 3D, inverse kinematics menjaga panjang lengan dan tungkai. Telapak kaki bertumpu saat berjongkok. Tangan mengarah ke bawah dada dan pinggul kucing.
12. **Appeal**. Posisi tangan yang sedikit berbeda tinggi, kemiringan kepala dan siluet ekor membantu pose terlihat santai.

## Lokasi kode

- [cradle.js](src/cradle.js) mengatur lengan, tangan, lutut dan titik tumpu kedua telapak kaki pada rig pemain.
- [companions.js](src/companions.js) mengatur rute, transisi mengangkat dan menurunkan, serta respons saat dielus.
- [cat-models.js](src/cat-models.js) memadukan klip Idle, Walking dan Carry dari GLB.
- [snow.js](src/snow.js) mengatur serpihan salju dan lapisan di permukaan. Shader memakai geometri lingkungan yang sama sepanjang tahun.

## Gerakan baru

- Jari mengikuti dua zona lengkung yang dihitung dari posisi setiap vertex di ruang lokal tulang tangan. Faktor genggam mengikuti aksi. Rig dasar dan bobot kulit tetap bisa dipakai dengan klip lama.
- Di atas Vespa, target tangan mengikuti putaran setang. Kaki bertumpu pada dek dan pinggul mengikuti orientasi sadel. Di speedboat, target tangan memakai posisi kemudi dunia.
- Saat berenang, arah kayuh bergantian dan siku naik pada fase pemulihan. Saat melambat, tangan kembali menyapu permukaan air. Membuka kamera menonaktifkan kayuhan.
- Tendangan menyimpan waktu persiapan, ayun, kontak dan pemulihan. Gerak dada dan kepala menyeimbangkan ayunan kaki.
