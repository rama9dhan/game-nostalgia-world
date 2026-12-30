# Balap Bajaj Jakarta · Piala Jakarta

![Dua lawan di depan pangkalan](evidence/prix-chase.jpg)

Di Pulau Nostalgia, buka **Peta → Bajaj → Balap Bajaj Jakarta**. Ikuti rute ke pangkalan dekat Pasar Malam atau pakai pindah langsung. Hadap bajaj, tekan **E** atau ketuk tombol main. Pilih skin dan tingkat kesulitan. Buka Garasi untuk mengganti warna bodi, atap, lis dan menyetel komponen. Geser pratinjau untuk memutar kendaraan. **Mulai Balap** menjalankan animasi naik sebelum lima lampu start.

Ada dua lawan, tiga lap dan tiga kamera. C berpindah dari belakang ke kursi pengemudi lalu bumper. Gunakan WASD atau panah, Spasi untuk nitro, T untuk pulih, R untuk ulang, M untuk suara, Esc untuk jeda. Kontrol sentuh dan gamepad dijelaskan di [panduan balapan](RACING.md). Pilih **Kembali ke Kampung** dari menu, jeda atau hasil untuk pulang ke tempat naik. Kucing tetap di kampung. Tombol Back browser mengakhiri sesi.

## Perubahan dari versi kota

- Balapan ini menggantikan perjalanan bebas di dunia kota. Lintasan fiktif Piala Jakarta sepanjang 3,85 km memadukan ruko, lampion, palem, gerbang lomba, siluet Monas dan warna senja. Tata jalannya rancangan permainan. Model dan ilustrasi tidak dimaksudkan sebagai rekonstruksi jalan atau bangunan bersejarah.
- Bajaj memakai sistem gerak, AI, checkpoint, kontrol dan hasil yang sama dengan Mini 4WD. Tinggi kamera, bunyi mesin, tampilan, lawan, sirkuit, penyetelan dan posisi pengemudi disesuaikan untuk tiga roda. Kecepatan yang terlihat adalah angka arkade. Animasi pengemudi memakai representasi sederhana dengan tangan mengikuti setang.
- `src/adventures/bajaj/model.js` memuat kendaraan, pangkalan dan skin. `course.js` mendefinisikan lintasan. `session.js` memasang kendaraan dan tampilan khusus pada mesin balapan bersama. `style.css` hanya memengaruhi tampilan Bajaj. Dekorasi lintasan berada di `src/pencil/boulevard.js`.
- Skin lama tetap memakai `gnw:adventure:bajaj:1`. Pilihan yang tidak valid kembali ke oranye klasik. Papan skor dan setelan balap memakai `gnw:bajaj-race:1`. Posisi dunia tetap di `gnw:world:1`. Balap Bajaj dapat dimasuki melalui pangkalan di dunia dan tidak dicatat sebagai kemenangan permainan lama.
- Untuk mengganti proyek lama, ekstrak paket sumber lengkap ke folder kosong. Menumpuk file di atas instalasi lama dapat meninggalkan data kota yang sudah tidak terpakai. Gunakan hasil build terbaru dari `dist`.

[Hasil uji](BAJAJ_QA.md) · [Sumber aset](BAJAJ_ASSETS.md)
