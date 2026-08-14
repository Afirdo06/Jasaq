/**
 * Satu-satunya tempat alamat backend ditentukan.
 *
 * Nilainya diambil dari VITE_API_ORIGIN saat build. Bila tidak disetel,
 * jatuh ke localhost:8000 sehingga pengembangan lokal berjalan seperti biasa.
 * Untuk hosting satu domain, setel VITE_API_ORIGIN kosong agar permintaan
 * memakai jalur relatif (/api dan /sanctum/csrf-cookie).
 */
export const API_ORIGIN = (import.meta.env.VITE_API_ORIGIN ?? 'http://api.jasaq.my.id').replace(/\/+$/, '');

export const API_BASE_URL = `${API_ORIGIN}/api`;
export const SANCTUM_BASE_URL = API_ORIGIN;
