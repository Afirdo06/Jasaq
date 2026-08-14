# Jasaq TODO

## Implementasi Admin: Kelola Kategori Jasa & Delete Jasa

- [ ] Backend: tambah endpoint admin untuk delete/hapus jasa (soft delete / set status inactive)
- [ ] Backend: tambah endpoint admin untuk delete/inactivate kategori dengan validasi relasi (kategori yang masih punya jasa tidak bisa dihapus atau di-inactivate)
- [ ] Backend: tambah endpoint admin list kategori (kategori termasuk inactive) karena saat ini /categories hanya active
- [ ] Frontend: tambah API client untuk kategori admin (fetchAllAdmin, update, delete)
- [ ] Frontend: buat halaman `AdminCategoryManagement` (CRUD/inactivate kategori)
- [ ] Frontend: update `AdminDashboard` untuk menambah menu/tab “Kategori Jasa” dan render halaman tersebut
- [ ] Frontend: update `AdminServiceModeration` untuk menampilkan tombol Hapus/Nonaktifkan jasa
- [ ] Wiring: tambah route admin guard (jika perlu) agar halaman bisa diakses dari dashboard
- [ ] Testing manual: login admin -> coba delete jasa & kategori; pastikan marketplace/public tidak menampilkan yang dinonaktifkan

