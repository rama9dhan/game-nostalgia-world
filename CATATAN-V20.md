# Pulau Nostalgia V20

## Tur singkat

Dari Rumahku, coba terbang dengan T lalu ganti POV dengan Y. Dekati satu pagar di pantai dengan berjalan kaki untuk melewatinya. Di air, T berfungsi untuk menyelam dan kembali ke permukaan. Cari tiga rumah setelah berenang ke barat dari jalan depan Rumahku. Saat di bawah air, arahkan kamera ke atas di dekat pantai untuk melihat pulau lewat permukaan air.

Lewat peta, cari Metro Mini di sisi Bajaj dekat Toko Mainan. Lanjut ke Pasar Malam dan coba empat wahana. C untuk mengganti kamera di wahana. Ada akses Hape di kanan atas. Gunakan tombol Turun untuk kembali ke gerbang.

## Perubahan dari V19

- Kamera POV dimulai searah karakter. Kamera luar menghindari dinding, melunakkan perubahan jarak dan membatasi sudut ekstrem. HUD dapat disembunyikan lalu dipanggil dengan ketukan.
- Jeda tidak membiarkan karakter berjalan ketika WebGL pulih. Efek suara selam dan baling-baling kembali netral saat audio dunia dihentikan. Obor hanya di darat. Pemberitahuan jam bisa ditutup saat terbang dan menyelam.
- Kucing memakai posisi aman di darat saat pemilik pergi ke laut. Pencarian rute yang gagal tidak diulang setiap bingkai. Uji jalan kaki dan Bajaj memakai interaksi lokasi langsung.
- Kereta tiga gerbong mengikuti kurva rel, berubah kecepatan dan miring di tikungan. Enam balon berputar naik turun. Wahana cangkir menempati lahan lama Metro. Pose penumpang memakai target palang yang bergerak bersama kendaraan.
- Terumbu memakai lereng dari kontur pantai, tampilan pulau terbiaskan, sorot cahaya, bayangan dan formasi ikan dengan gerak sirip. Ketiga bangunan memiliki kontur khusus, kaca cembung, ukiran, pintu lengkung dan batas renang. Dekati rumah nanas untuk melihat detail sisik timbul dan kemudi kapalnya. Target render permukaan dipakai ulang dan resolusi ikut menyesuaikan beban.
- Hujan mengikuti kamera. Kilat bercabang dan guntur berjarak waktu. Preferensi sistem untuk mengurangi gerakan menonaktifkan kilatan. Pohon kelapa memanjang di pesisir dan daun maple memakai siluet yang sama di tajuk, udara dan tanah.
- Kedip menutup dari kedua kelopak. Pewarnaan baju dan rambut menggunakan koordinat awal mesh. Saat mendorong skateboard, kaki keluar dari tepi papan sebelum menapak tanah. Lengan terbang dan sapuan tangan saat menyelam mengikuti gerak badan.
- Simpanan dan ID mini-game tetap menggunakan format lama. Salinan browser lain atau alamat server berbeda tidak berbagi penyimpanan lokal.

## Pengujian dari paket sumber

Jalankan `npm ci` lalu `npm run build`. Untuk geometri, jalankan `node tests/sole20.mjs`, `node tests/grips-motion18.mjs` dan `node tests/routes.mjs`.
Untuk tes browser, jalankan `node play.mjs` dan buka terminal kedua. Jalankan `node tests/audit20.mjs`, `node tests/dive20.mjs`, `node tests/inlet20.mjs`, `node tests/climate20.mjs`, `node tests/camera20.mjs` dan `node tests/rides20.mjs`. Tes memakai Chrome atau Edge. Opsi CAPTURES mengarah ke folder tangkapan layar yang sudah ada.

Kecepatan tampilan bergantung pada GPU, resolusi dan pengaturan. Untuk HP dengan keterbatasan memori gunakan kualitas Rendah.
