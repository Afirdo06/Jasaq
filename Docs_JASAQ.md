# Dokumentasi Aplikasi Web JASAQ (Marketplace Jasa Berbasis Web)

> Dokumen ini disusun berdasarkan inspeksi kode front-end pada struktur React/TypeScript di folder `src/` (terutama `src/routes/AppRoutes.tsx` serta halaman terkait yang terlihat).

---

## 1) HALAMAN DAN ROUTE

### Sumber route
Semua route utama didefinisikan di: `src/routes/AppRoutes.tsx`.

### Ringkasan route berdasarkan role

#### A. Public (belum login)
| Halaman | URL | Fungsi utama |
|---|---|---|
| Home | `/` | Landing marketplace: hero, pencarian cepat, kategori populer, daftar jasa unggulan. |
| Home (alias) | `/home` | Halaman sama seperti `/`. |
| Browse Services | `/services` | Menjelajahi jasa dengan filter berbasis query string: kategori (`category`), pencarian (`search`), dan sorting (`sort`). |
| Service Detail | `/services/:slug` | Menampilkan detail jasa: deskripsi, info seller, ulasan, gallery, dan tombol aksi (mis. chat). |
| Checkout | `/checkout/:serviceId` | Membuat order untuk jasa dan melakukan pembayaran via Midtrans Snap. |
| Login | `/login` | Form login; setelah sukses redirect sesuai role (admin/seller/buyer). |
| Register | `/register` | Form registrasi; setelah sukses redirect ke `/login`. |
| Admin Login | `/admin/login` | Halaman login khusus admin. Jika admin sudah login akan redirect ke `/admin`. |
| Chat (guarded) | `/chat/:userId` | Route chat: hanya bisa diakses jika sudah login. Jika belum login redirect ke `/login`. |
| Buyer Messages (alias) | `/buyer/messages` | Alias untuk `Chat`. Jika belum login redirect ke `/login`. |
| Seller Messages (alias) | `/seller/messages` | Alias untuk `Chat`. Jika belum login redirect ke `/login`. |

> Catatan: Di beberapa halaman ada link seperti `/faq`, `/terms`, `/privacy`, `/forgot-password`, tetapi route tersebut **tidak muncul** di `AppRoutes.tsx` yang terinspeksi. Dokumen ini fokus pada route yang benar-benar terpasang.

---

#### B. Buyer (role: buyer)
| Halaman | URL | Fungsi utama |
|---|---|---|
| Buyer Dashboard | `/buyer` | Wrapper untuk dashboard buyer via guard. |
| Buyer Dashboard | `/buyer/dashboard` | Dashboard buyer: ringkasan pesanan aktif & riwayat terbaru, serta CTA ajukan jadi seller. |
| Become Seller | `/buyer/become-seller` | Ajukan verifikasi seller: upload identitas + selfie, isi data bank/e-wallet, submit ke admin. Menampilkan status: `pending`, `approved`, `rejected`. |

---

#### C. Seller (role: seller)
| Halaman | URL | Fungsi utama |
|---|---|---|
| Seller Dashboard | `/seller` | Wrapper dashboard seller via guard. |
| Seller Dashboard | `/seller/dashboard` | Dashboard seller: pesanan baru (pending), pesanan aktif (paid), statistik jasa milik seller, dan CTA buat jasa baru. |
| Create Service | `/seller/services/create` | Buat jasa baru: form title, kategori, deskripsi singkat & lengkap, price, delivery days, revision limit, upload thumbnail. Setelah submit menunggu review admin. |

---

#### D. Admin (role: admin)
| Halaman | URL | Fungsi utama |
|---|---|---|
| Admin Panel (catch-all) | `/admin/*` | Admin dashboard wrapper: menampilkan beberapa tab internal (Dashboard, Verifikasi Seller, Moderasi Jasa, Daftar User, Histori Transaksi, Pencarian Dana, Pengaturan). |
| Admin Login | `/admin/login` | Login admin (dilindungi oleh guard agar admin tidak perlu login ulang). |

---

## 2) PESAN SISTEM / NOTIFIKASI

### Kategori bentuk penyajian
Di kode yang terinspeksi, notifikasi muncul dalam beberapa bentuk:
1. **Inline box** di halaman (mis. `div` warna merah untuk error).
2. **Modal overlay** (menggunakan `AnimatePresence`, overlay hitam transparan).
3. **Browser alert()** (beberapa tempat masih menggunakan `alert(...)`).
4. **State-driven success screen** (mis. checkout menunjukkan halaman “Pembayaran Berhasil!”).

> Tidak terlihat penggunaan toast library seperti `react-toastify` pada file yang berhasil dibaca.

---

### Pesan sukses/error/validasi yang terdeteksi

#### 2.1 Login (`/login`)
- **Error (inline)**: `Email atau password salah. Silakan coba lagi.`
  - Pemicu: backend login mengembalikan error.
  - Bentuk: box merah di form.

---

#### 2.2 Register (`/register`)
- **Error (inline)**: `Registrasi gagal. Silakan coba lagi.` (atau fallback dari `err.message` / `err.errors.email[0]`)
  - Pemicu: validasi backend gagal.
  - Bentuk: box merah di halaman.
- **Sukses**:
  - Tidak menampilkan toast; setelah sukses langsung `navigate('/login')`.

---

#### 2.3 Checkout (`/checkout/:serviceId`)
- **Validasi UI**: tombol pembayaran `disabled` jika:
  - `isProcessing` true, atau
  - `notes` kosong (`!notes.trim()`).
- **Error (inline)**: `Pembayaran gagal atau dibatalkan. Silakan coba lagi.`
  - Pemicu: callback `onError` dari Midtrans Snap.
- **Error lain (inline)**:
  - `Gagal mendapatkan payment token`
  - `Midtrans Snap tidak tersedia`
  - Pemicu: respons backend tidak punya `snap_token` atau `window.snap` tidak tersedia.
- **Sukses (screen)**:
  - `Pembayaran Berhasil!` dan text follow-up.
  - Redirect ke `/buyer/dashboard` setelah 2 detik pada `onSuccess` dan `onPending`.

---

#### 2.4 Service Detail (`/services/:slug`)
- **Wishlist** (menggunakan `alert()`):
  - `Ditambahkan ke wishlist! ❤️`
  - `Dihapus dari wishlist! 💔`
  - Pemicu: klik tombol heart.
- **Share** (menggunakan `alert()`):
  - `Link jasa berhasil disalin ke clipboard! 🔗`
  - Pemicu: klik tombol share.

---

#### 2.5 Become Seller (`/buyer/become-seller`)
- **Validasi file (inline error box)**:
  - `Harap upload dokumen identitas dan foto selfie.`
  - Pemicu: submit jika file belum lengkap.
- **Error (inline)**:
  - Diambil dari struktur error backend: mis. `identity_number`, `identity_document`, `selfie_with_id`, atau fallback `Terjadi kesalahan. Silakan coba lagi.`
- **Status tampilan berbasis data**:
  - `Sudah Terverifikasi` (jika `existing?.status === 'approved'`)
  - `Sedang Ditinjau` (jika `existing?.status === 'pending'`)
  - `Permohonan Sebelumnya Ditolak` + `existing.rejection_reason` (jika `rejected`)
- **Sukses**:
  - `Pendaftaran Terkirim!` (setelah submit sukses)
  - Tidak ada redirect otomatis; ada tombol `Kembali ke Dashboard`.

---

#### 2.6 Create Service (`/seller/services/create`)
- **Validasi UI (inline)**:
  - `Anda harus menyetujui syarat & ketentuan JASAQ.`
  - `Pilih kategori jasa terlebih dahulu.`
  - Pemicu: submit tanpa memenuhi kondisi.
- **Error (inline)**:
  - Diambil dari backend: `title`, `category_id`, `description`, `price` (fallback).
- **Sukses (screen)**:
  - `Jasa Menunggu Peninjauan`
  - Setelah submit sukses: mengalihkan ke `/seller/dashboard` setelah 3 detik.

---

#### 2.7 Admin modals/alerts
- **AdminServiceModeration** & **AdminSellerVerification**:
  - **Error (alert)**:
    - `Masukkan alasan penolakan.`
      - Pemicu: klik reject tanpa alasan.
    - `Gagal menyetujui jasa.` / `Gagal menyetujui seller.`
      - Pemicu: API approve gagal.
    - `Gagal menolak jasa.` / `Gagal menolak seller.`
      - Pemicu: reject gagal.

- **AdminPayouts**:
  - **Sukses (inline animate box)**:
    - `Konfirmasi transfer berhasil disimpan! Seller telah dinotifikasi.`
    - Pemicu: `adminApi.confirmPayout()` sukses.
  - **Error (alert)**:
    - `Gagal mengonfirmasi transfer: ...`
    - Pemicu: confirm payout gagal.

---

#### 2.8 Chat (`/chat/:userId` dan alias)
- **Error (alert)**:
  - Upload file: `Gagal mengunggah file. Pastikan ukuran file di bawah 20MB.`
  - Offer accept: `Penawaran tidak ditemukan. Silakan refresh dan coba lagi.`
  - Release escrow: `Gagal melepas pembayaran.`
  - Review submit: `Gagal mengirim ulasan.`

- **Sukses (modal overlay)**
  - `Ulasan Terkirim!`
  - `Konfirmasi Dikirim!`

- **Sukses/error Midtrans di chat**
  - `Pembayaran berhasil! Order dimulai.` (alert)
  - error: `Pembayaran gagal atau dibatalkan. Silakan coba lagi.` (alert)

---

## 3) NAVIGASI ANTAR HALAMAN

### 3.1 Tombol/link yang membawa antar halaman
- Home (`/`):
  - Cari → `/services?search=...`
  - Lihat Semua → `/services`
  - Kategori → `/services?category=<slug>`

- Login (`/login`) redirect otomatis:
  - admin → `/admin`
  - seller → `/seller/dashboard`
  - buyer (default) → `/buyer/dashboard`

- Register (`/register`) sukses → `/login`

- Buyer Dashboard (`/buyer/dashboard`) :
  - Ajukan Jadi Seller → `/buyer/become-seller`

- Seller Dashboard (`/seller/dashboard`) :
  - Tambahkan Jasa Baru → `/seller/services/create`

- Service Detail (`/services/:slug`) :
  - Chat & Pesan Jasa Ini → `/chat/<sellerId>?serviceId=<serviceId>`

- Checkout (`/checkout/:serviceId`) :
  - Setelah Midtrans `onSuccess` atau `onPending` → `/buyer/dashboard` (delay 2 detik)

- Create Service (`/seller/services/create`) :
  - Sukses → `/seller/dashboard` (delay 3 detik)
  - Batal → `/seller/dashboard`

- Become Seller (`/buyer/become-seller`) :
  - Approved → tombol `Buka Dashboard Seller` → `/seller/dashboard`
  - Pending → tombol `Kembali ke Dashboard` → `/buyer/dashboard`
  - Sukses submit → tombol `Kembali ke Dashboard` → `/buyer/dashboard`

---

### 3.2 Redirect otomatis & akses khusus
- **Guard Login** untuk chat:
  - Route chat butuh `user`; jika `user` null redirect ke `/login`.

- **Guard Role**:
  - Admin hanya bisa akses `/admin/*`.
  - Buyer hanya bisa akses `/buyer/*`.
  - Seller hanya bisa akses `/seller/*`.

- **Admin login guard**:
  - Jika role admin membuka `/admin/login`, akan diarahkan ke `/admin`.

---

## 4) TEKNOLOGI YANG DIGUNAKAN

### 4.1 Framework frontend
- **React (TypeScript)**
- **react-router-dom** untuk routing
- **Tailwind CSS** (utility classes)
- **axios** (API client)
- **motion/react** untuk animasi
- **lucide-react** untuk ikon

### 4.2 Framework backend (indikasi dari pola API)
- API mengarah ke `http://localhost:8000/api/...`
- Pola response tampak seperti Laravel: `{ status: 'success', data: ... }`
- Auth menggunakan session/cookie + CSRF:
  - `GET /sanctum/csrf-cookie`
  - Auth call: `/auth/login`, `/auth/register`, `/user`

### 4.3 Midtrans integration
- Implementasi memakai **Midtrans Snap JS**.
- Flow (di `Checkout.tsx`):
  1. Buat order: `orderService.createOrder(...)`
  2. Ambil token: `paymentService.createTransaction(orderId)` → backend mengembalikan `snap_token`
  3. Jalankan pembayaran: `window.snap.pay(snapToken, callbacks...)`
  4. OnSuccess/OnPending: tampilkan success screen dan redirect.

- Flow (di `Chat.tsx` untuk custom offer):
  1. Buyer men-resolve/accept offer → create order
  2. ambil `snap_token`
  3. buka modal pembayaran di UI chat
  4. pada callbacks success/pending: update status order via `orderService.updateOrderStatus(..., 'paid')`
  5. kirim pesan chat konfirmasi.

### 4.4 Real-time chat implementation
- Real-time chat **tidak** memakai Pusher/Echo/WebSocket.
- Implementasi menggunakan **Polling**:
  - `setInterval(..., 3000)` memanggil `chatService.getMessages(activeChatId)`.

- Endpoints yang digunakan (indikasi dari `chatApi`):
  - `GET /chats` (rooms)
  - `GET /chats/:roomId` (messages)
  - `POST /messages` (send message)
  - `POST /messages/upload` (upload file)

---

## 5) FITUR PER ROLE

### 5.1 Admin
**Halaman akses**:
- `/admin/*`

**Kemampuan yang terlihat**:
- Dashboard analytics (stats pengguna, jasa, transaksi, pendapatan platform)
- Verifikasi seller (approve/reject)
- Moderasi jasa (approve/tolak dengan alasan)
- Daftar user (list seluruh pengguna)
- Histori transaksi (list order + status)
- Pencarian dana / payout manual:
  - konfirmasi transfer escrow ke seller
  - menampilkan success box “Seller telah dinotifikasi”

---

### 5.2 Seller
**Halaman akses**:
- `/seller/dashboard`
- `/seller/services/create`
- (Chat) `/seller/messages` (alias)

**Kemampuan yang terlihat**:
- Dashboard pesanan:
  - pending vs paid
  - daftar ringkas
- Buat jasa baru:
  - form detail + upload thumbnail
  - submit untuk review admin
- Chat & penawaran custom:
  - komunikasi dengan buyer
  - pengiriman konfirmasi penyelesaian kerja (seller mengirim message tipe payment untuk memicu proses konfirmasi buyer)

---

### 5.3 Buyer
**Halaman akses**:
- `/buyer/dashboard`
- `/buyer/become-seller`
- (Public checkout) `/checkout/:serviceId`
- (Chat) `/buyer/messages` (alias)

**Kemampuan yang terlihat**:
- Dashboard:
  - ringkasan pesanan aktif & riwayat
- Checkout:
  - membuat order dan membayar via Midtrans Snap
- Ajukan jadi seller:
  - upload dokumen verifikasi + status review
- Chat:
  - custom offer acceptance dan pembayaran (modal Snap)
  - setelah seller menyelesaikan kerja (`activeOrder.status === 'paid'`):
    - buyer dapat melakukan release escrow
  - setelah release:
    - buyer mengisi review (rating + komentar) ke endpoint `/reviews`.

---

## KETERBATASAN DATA
- Ada link UI yang tampak mengarah ke route yang tidak terlihat pada `src/routes/AppRoutes.tsx` (mis. `/faq`, `/terms`, `/privacy`, `/forgot-password`).
- Dokumen ini memprioritaskan route yang benar-benar ada pada `AppRoutes.tsx` dan perilaku yang terlihat di file yang berhasil dibaca.

