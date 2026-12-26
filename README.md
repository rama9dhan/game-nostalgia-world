# Kampung Melati V11 · Mega Expansion

Untuk bermain di Windows, ekstrak ZIP lalu buka [MULAI.cmd](MULAI.cmd). Lihat [petunjuk dan kontrol](BACA-DULU.txt). Versi sumber memasang dependensi pada pemakaian pertama.

- [Catatan V11, asal model dan pengujian](CATATAN-V11.md)
- [Ukuran semua model yang dimuat](MODEL-V11.md)
- [Kredit aset sebelumnya](ASSET_CREDITS.md)

## Menjalankan dari sumber

Gunakan Node.js 22.12+ atau 24.

```
npm ci
npm run build
node play.mjs --open
```

Server lokal memakai http://127.0.0.1:4173/. Untuk pengembangan jalankan `npm run dev`. Berkas produksi dihasilkan di `dist`. Folder tersebut tidak disertakan dalam ZIP sumber.

Dokumen, demo dan tes bertanda versi terdahulu merekam perilaku versi masing-masing. Untuk V11, ikuti daftar pengujian di CATATAN-V11.md.
