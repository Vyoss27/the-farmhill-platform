# The Farmhill — PT Kebun Bumi Lestari

Satu platform Next.js yang menggabungkan website company profile The Farmhill dan The Farmhill Store Semarang.

## Struktur pengalaman pengguna

- `/` — website utama PT Kebun Bumi Lestari / The Farmhill.
- `/tentang-kami` — profil perusahaan.
- `/fasilitas-greenhouse` — informasi fasilitas greenhouse.
- `/produk` — informasi varietas dan grading melon.
- `/akademi` — halaman informasi program edukasi.
- `/artikel-kegiatan` — artikel dan kegiatan.
- `/solusi-greenhouse` — informasi awal peluang diskusi solusi greenhouse.
- `/hubungi-kami` — kanal kontak perusahaan.
- `/store` — halaman utama The Farmhill Store Semarang.
- `/store/login` — login pelanggan dan staf.
- `/store/katalog` — katalog produk (dapat dilihat tanpa login).
- `/admin` — dashboard staf/admin.

Pengunjung dapat melihat website utama, beranda Store, katalog, dan detail produk tanpa akun. Untuk menambah produk ke keranjang, checkout, membuat pesanan, mengunggah bukti pembayaran, atau melihat detail/riwayat pesanan, pelanggan wajib login atau membuat akun terlebih dahulu. Setelah login/daftar, pelanggan dikembalikan ke halaman yang sebelumnya ingin dibuka.

URL Store lama seperti `/login`, `/katalog`, dan `/pesanan/...` diarahkan otomatis ke jalur `/store/...` untuk menjaga bookmark lama.

## Stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4
- Supabase Auth dan PostgreSQL
- Prisma ORM
- Vercel untuk deployment (opsional sesuai konfigurasi project)

## Menjalankan lokal

1. Gunakan Node.js versi 20.9 atau lebih baru (disarankan Node.js 22 LTS).
2. Salin `.env.example` menjadi `.env.local`.
3. Isi variabel Supabase dan database sesuai project.
4. Jalankan:

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Website utama dapat dibuka di `http://localhost:3000`, sedangkan Store di `http://localhost:3000/store`.

## Pemeriksaan sebelum deploy

```bash
npm run lint
npm run typecheck
npm run build
```

Build membutuhkan environment variable dan akses layanan yang sesuai untuk beberapa halaman dinamis. Jalankan build dengan environment staging/production yang valid.

## Deployment Vercel + Supabase

1. Hubungkan repository ke Vercel dan pilih root directory proyek ini.
2. Tambahkan semua environment variable dari `.env.example` ke Vercel.
3. Atur `NEXT_PUBLIC_APP_URL` dan `NEXT_PUBLIC_SITE_URL` ke domain production yang benar.
4. Jalankan migrasi Prisma ke database production sebelum mengaktifkan versi kode ini:

```bash
npx prisma migrate deploy
```

Gunakan `DIRECT_URL` production untuk migrasi.
5. Di Supabase Authentication, atur Site URL ke domain production dan tambahkan redirect URL:
   - `https://DOMAIN/store/login`
   - `https://DOMAIN/auth/callback`
   - `https://DOMAIN/store/reset-password`
6. Pastikan bucket Supabase Storage `bukti-pembayaran` dan `invoices` dibuat sesuai kebijakan akses private. Bucket `product-images` digunakan untuk foto katalog dan harus public-read; aplikasi akan mencoba membuat/mengatur bucket ini saat admin pertama kali mengunggah foto. `SUPABASE_SERVICE_ROLE_KEY` wajib tersedia di server/Vercel dan tidak boleh diekspos ke browser.
7. Isi `CRON_SECRET` agar scheduled task Vercel dapat mengakses `/api/cron/expire-orders`.
8. Isi `STOCK_SYNC_SECRET` hanya jika integrasi sinkronisasi stok Google Sheet digunakan.
9. Pastikan provider Google OAuth di Supabase sudah dikonfigurasi sebelum mengaktifkan `NEXT_PUBLIC_GOOGLE_LOGIN=true`.

## Mengelola foto katalog produk

1. Admin login, lalu buka `/admin/stok`.
2. Pada kolom Produk, klik **Tambah foto** untuk produk yang belum memiliki foto atau **Ganti foto** untuk memperbaruinya.
3. Pilih gambar JPG, PNG, atau WebP. Aplikasi akan mengompres gambar di browser sebelum mengunggahnya.
4. Foto disimpan di bucket Supabase Storage `product-images`, lalu URL-nya ditautkan ke tabel `product_photos`. Foto baru akan tampil di kartu katalog, halaman detail produk, dan beranda Store.

Bucket `product-images` bersifat public-read agar pengunjung dapat melihat foto. Upload hanya dilakukan melalui server action yang memverifikasi role admin. Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` di kode client.

## Animasi dan video company profile

Website menggunakan lapisan animasi ringan berbasis CSS dan Intersection Observer (tanpa runtime animasi tambahan):

- Hero entrance yang halus, scroll reveal untuk section/kartu, dan navbar yang mengecil saat halaman digulir.
- Galeri bergerak horizontal dengan jeda saat pointer berada di atasnya.
- Feedback tambah keranjang, animasi penghitung keranjang, dan transisi panel checkout.
- Feedback upload foto dan transisi form admin.
- Garis progres scroll di bagian atas halaman.
- Tidak ada efek parallax.
- Semua animasi menghormati pengaturan `prefers-reduced-motion` dan dibuat lebih singkat di layar kecil.

### Menambahkan video company profile

1. Siapkan video MP4 (H.264) atau WebM dan unggah ke hosting/CDN video.
2. Tambahkan URL file tersebut ke environment variable `NEXT_PUBLIC_COMPANY_PROFILE_VIDEO_URL` di `.env.local` dan Vercel.
3. Jika variabel belum diisi, section video tetap menampilkan poster dan pesan bahwa video sedang disiapkan.
4. Video baru dimuat ketika pengunjung menekan tombol Play; video tidak autoplay saat halaman dibuka.

Contoh `.env.local`:

```env
NEXT_PUBLIC_COMPANY_PROFILE_VIDEO_URL="https://cdn.example.com/the-farmhill-company-profile.mp4"
```

## Foto dan konten sementara

- Foto website company profile menggunakan gambar ilustrasi dari Unsplash.
- URL foto dikumpulkan di `src/lib/company-content.ts` agar mudah diganti dengan foto resmi.
- Logo perusahaan menggunakan aset yang diberikan pada `WEB UTAMA.zip`.
- Artikel di halaman Artikel & Kegiatan merupakan konten contoh, bukan berita kegiatan aktual.
- Periksa `CONTENT_REVIEW.md` dan `IMAGE_CREDITS.md` sebelum website dipublikasikan.

## File prototype yang tidak dipakai

File `.dc.html`, `support.js`, dan `image-slot.js` dari ZIP Web Utama merupakan file referensi desain, bukan bagian dari runtime production. Desain telah dibangun ulang menjadi komponen React/Next.js.
