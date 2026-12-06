# JASAQ (frontend)

Marketplace jasa berbasis web: pengguna jasa (buyer) mencari dan memesan jasa, penyedia jasa (seller) menawarkan dan mengerjakannya, dan admin memverifikasi serta memoderasi. Dana pembayaran ditahan sistem (escrow) dan baru diteruskan ke seller setelah hasil pekerjaan disetujui.

Proyek ini adalah skripsi S1 Teknik Informatika UNIKOM. Hasil UAT ke 36 responden (21 pengguna jasa dan 15 penyedia jasa): skor 95,69%, kategori sangat baik.

Repositori ini hanya frontend. Backend ada di [jasaq-api](https://github.com/Afirdo06/jasaq-api).

## Fitur

- Katalog jasa dengan pencarian, filter kategori dan harga, serta halaman detail.
- Pendaftaran dan login dengan verifikasi email (OTP) dan pemulihan kata sandi.
- Pemesanan dan pembayaran lewat Midtrans Snap (mode sandbox).
- Chat antara buyer dan seller, status pesanan yang diperbarui otomatis, notifikasi, dan ulasan.
- Alur escrow: bayar, kerjakan, kirim hasil, revisi bila perlu, konfirmasi, dana masuk ke saldo seller, lalu pencairan.
- Verifikasi seller (identitas dan rekening) dan verifikasi identitas buyer, disetujui admin.
- Dashboard seller (pesanan, saldo, grafik) dan dashboard admin (verifikasi, moderasi jasa, pengguna, transaksi, pencairan, kategori).

## Teknologi

React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Axios, Recharts, Motion, Lucide.

## Menjalankan secara lokal

Butuh Node.js dan backend [jasaq-api](https://github.com/Afirdo06/jasaq-api) yang berjalan (`php artisan serve`, port 8000).

```bash
npm install
cp .env.example .env.local   # isi VITE_API_ORIGIN dengan alamat backend
npm run dev                  # http://localhost:3000
```

Perintah lain:

```bash
npm run lint      # pemeriksaan tipe TypeScript
npm run build     # build produksi ke dist/
npm run preview   # menjalankan hasil build
```

Akun contoh (admin dan buyer) dibuat oleh seeder di jasaq-api. Akun seller dibuat lewat pendaftaran dan verifikasi, sesuai alur aplikasinya.

## Struktur

```
src/
  api/          pemanggilan REST API (axios)
  components/   layout dan komponen UI bersama
  context/      state aplikasi (pengguna yang login)
  pages/        halaman per peran: public, buyer, seller, admin, shared
  routes/       definisi route dan guard per peran
  services/     logika di atas lapisan api
  types/        tipe TypeScript
```

## Status

Frontend ini di-deploy di [jasaq.my.id](https://jasaq.my.id). Backend sudah tidak dihosting, jadi halaman yang membutuhkan data tidak akan terisi di sana. Untuk melihat aplikasi berjalan penuh, jalankan backend secara lokal seperti di atas.

## Dokumentasi tambahan

Daftar halaman dan route ada di [Docs_JASAQ.md](Docs_JASAQ.md).
