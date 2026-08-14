/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Asal (origin) backend Laravel, tanpa garis miring di akhir.
   * Kosongkan bila frontend dan API disajikan dari satu domain,
   * sehingga permintaan memakai jalur relatif /api.
   */
  readonly VITE_API_ORIGIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
