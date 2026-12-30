# Pulau Nostalgia V21

## Tur singkat

1. Di Rumahku, coba selfie sambil menggendong kucing. Buka Hape, pilih kamera dan balik lensa. Coba Y saat terbang untuk melihat pulau tanpa kepala dan baling-baling di depan lensa.
2. Buka Jeda → Kekuatan Elemen. Pilih Es dan gunakan tombol aksi di dekat pepohonan, hewan atau bangunan. Gunakan Api untuk mencairkan es, Api sekali lagi untuk menyulut, lalu Air untuk memadamkannya. Tombol pemulihan tersedia di bilah elemen.
3. Buka peta dan pilih Layar Tancep. Dari dekat layar, aktifkan tampilan interaktif untuk menelusuri portofolio Rama. Jika situs diblokir browser, beralihlah ke pratinjau lokal. Situs pihak luar memerlukan koneksi dan dapat berubah sewaktu-waktu.
4. Cari Bajaj jingga di dekat Toko Mainan dan tekan G. Coba belok di pasir. Untuk melihat percikan, aktifkan hujan. Gunakan K untuk klakson dan G untuk turun. Animasi turun Vespa juga diperbarui.
5. Dekati bebek di pantai, lalu ikuti rusa di tepi lapangan. Setelah gelap, berenanglah untuk melihat plankton biru. Selami sisi barat pulau untuk mencari ikan, terumbu dan tiga rumah.
6. Coba Kereta Langit, Balon Pelangi, Cangkir Putar dan Bianglala bergantian. Masuk kamar di Rumahku untuk membuka Pintu Ajaib.

## Perubahan

- Karakter baru mempertahankan animasi jalan, lari dan diam. Posisi saat menyelam, selfie, membawa kucing dan berkendara disesuaikan dengan rig baru.
- Rumpun kembang sepatu tumbuh di pagar dan dekat bioskop. Di bawah air, kipas karang dan spons biru muncul di jalan setapak tiga rumah. Tekstur dan geometri masing-masing digunakan bersama.
- Pesisir mendapat atap anyaman, payung berusuk dan lereng pasir bertahap. Rumput berhelai, bunga, burung dan satwa bergerak memperkaya halaman. Malam menampilkan bintang tanpa awan.
- Pembaruan meliputi penutup atap sekolah, kemasan di Toko Mainan, pencahayaan, hujan di berbagai ketinggian, permukaan salju dan tata letak wahana. Kanopi cangkir diam saat masing-masing cangkir berputar.
- Main Langsung berisi 28 pilihan. Metro Mini Drift dan Bajaj Express sudah keluar dari daftar. Bajaj sekarang kendaraan bebas. Data lama tidak perlu dihapus.
- Game menggunakan Three.js dan WebGL 2. Untuk perangkat yang terasa lambat, kurangi kualitas grafis. Laju gambar bergantung pada perangkat, resolusi dan pilihan kualitas.

## Pengujian di paket sumber

Jalankan npm ci lalu npm run build. Jalankan node play.mjs. Dengan server tetap aktif, jalankan skrip di bawah dari terminal kedua. Tes menggunakan Chrome atau Edge dan profil terisolasi.

- node tests/journey21.mjs mengunjungi empat wahana lalu membuka portal kamar.
- node tests/powers21.mjs mencoba tiga elemen, pemulihan dan lokasi satwa.
- node tests/wheels21.mjs mencoba Bajaj dan Vespa.
- node tests/blue21.mjs mencakup laut, penyelaman dan musim salju.
- node tests/self21.mjs memeriksa selfie dan POV.
- node tests/lot21.mjs mencakup situs interaktif dan memerlukan internet.
- node tests/views21.mjs dan node tests/postcards21.mjs mengambil pemandangan jika variabel CAPTURES menunjuk ke folder keluaran.
