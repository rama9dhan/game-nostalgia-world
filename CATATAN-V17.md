# Kampung Melati V17

## Menjelajahi pulau

Vespa diparkir di sebelah kiri teras Rumahku. Dekati kendaraan atau tekan V. Lampu mengikuti waktu, dan bunyi mesin berubah sesuai kecepatan. Posisi parkir masuk ke data rides, sementara save lama tanpa Vespa memakai posisi awal. Tombol Turun berada di kanan bawah.

Di Jeda, aktifkan Mode Obor. Titik penyulutan memakai ukuran bangunan dan pagar. Api merambat ke tetangga, dengan dua sumber cahaya dinamis, suara spasial, tekstur gosong sementara, asap dan percikan. Objek tetap solid. Pulihkan Pulau atau ganti cuaca ke hujan atau badai. Hewan yang tidak digendong mencari jalur ke pantai. Keadaan darurat tidak ikut disimpan.

Di Pletokan Clash, Spasi menaikkan ketinggian dan Shift menurunkannya. Di layar sentuh, gunakan tombol naik dan turun. Regenerasi, kedua bonus 35 HP di balkon dan menu jeda tetap tersedia.

## Aset dan penyimpanan

- Daftar ukuran ada di MODEL-V17.md. Semua model V16 dipertahankan. Bagian meja dan aksesori toko yang tidak digunakan lagi disaring ketika dimuat. Hanya satu mobil bergerak di setiap meja.
- Ganti model skuter melalui public/models/vespa_biru.glb dan buat build baru. Untuk mempertahankan gerak individual, gunakan simpul Hull, Steer, Front dan Rear seperti model bawaan. Model satu bagian akan dipusatkan dan diskalakan otomatis. Arah depan yang diharapkan adalah +Z. Model parametrik lokal tersedia jika pembacaan GLB gagal.
- Lima filter berlaku untuk pratinjau dan hasil kamera. Foto pribadi disimpan di perangkat. Penghapusan foto dan video meminta konfirmasi di dalam galeri. Poster urutan 6 sampai 9 berada di sebelah pintu.

## Pemeriksaan teknis

Jalankan npm ci, node tools/check.mjs dan npm run build dari folder sumber. Periksa geometri dengan node tests/placement.mjs, node tests/routes.mjs, node tests/ground16.mjs dan node tests/arena-physics.mjs.

Untuk pengujian browser, jalankan node play.mjs kemudian buka terminal lain untuk menjalankan berkas di tests dengan Node.js. Skrip v17.mjs memeriksa Vespa, penyebaran api, pemulihan dan hujan. show17.mjs memeriksa pantai dan jejak. Gunakan room16.mjs, self16.mjs, sea16.mjs, ride.mjs dan arena-touch.mjs untuk regresi. Tes menggunakan profil browser terisolasi. post17.mjs memasang foto contoh pada poster kesembilan lalu memulihkan gambar semula. hdr17.mjs menonaktifkan ekstensi HDR di browser uji untuk memeriksa mode 8-bit.

Hasil pengujian otomatis mencakup posisi dan rute sampel. Kecepatan render aktual bergantung pada perangkat, resolusi dan preset. WebGL 2 diperlukan. Bila HDR tidak didukung, renderer menyediakan jalur 8-bit.
