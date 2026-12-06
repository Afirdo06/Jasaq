/**
 * Satu-satunya tempat alamat backend ditentukan.
 *
 * Nilainya diambil dari VITE_API_ORIGIN saat build. Bila tidak disetel,
 * dipakai http://api.jasaq.my.id (alamat hosting). Untuk pengembangan lokal,
 * setel VITE_API_ORIGIN=http://localhost:8000 di .env.local.
 * Untuk hosting satu domain, setel VITE_API_ORIGIN kosong agar permintaan
 * memakai jalur relatif (/api dan /sanctum/csrf-cookie).
 */
export const API_ORIGIN = (import.meta.env.VITE_API_ORIGIN ?? 'http://api.jasaq.my.id').replace(/\/+$/, '');

export const API_BASE_URL = `${API_ORIGIN}/api`;
export const SANCTUM_BASE_URL = API_ORIGIN;
