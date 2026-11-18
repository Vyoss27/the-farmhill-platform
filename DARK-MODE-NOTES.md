# Dark Mode / Light Mode — The Farmhill

Fitur tema terang dan gelap tersedia pada:

- Website utama PT Kebun Bumi Lestari / The Farmhill.
- The Farmhill Store, termasuk beranda dan katalog.
- Halaman login, daftar, dan autentikasi pelanggan.
- Dashboard admin.

## Cara menggunakan

1. Klik tombol ikon matahari/bulan pada header.
2. Tema akan langsung berubah tanpa memuat ulang halaman.
3. Pilihan disimpan di browser menggunakan `localStorage` dengan key `the-farmhill-theme`.
4. Saat website dibuka kembali, tema yang terakhir dipilih akan diterapkan sebelum halaman tampil untuk mengurangi kilatan tema.

Tema awal untuk browser yang belum memiliki pilihan tersimpan adalah Light Mode.

## Catatan tampilan

- Dark mode menggunakan palet hijau hutan gelap dan teks krem/hijau muda, bukan sekadar membalik warna.
- Invoice dan area QR pembayaran sengaja mempertahankan latar putih agar tetap jelas saat dicetak atau dipindai.
- Jika penyimpanan lokal browser dibatasi, tombol tetap mengubah tema untuk sesi halaman yang sedang dibuka, tetapi pilihan mungkin tidak bertahan setelah browser ditutup.
