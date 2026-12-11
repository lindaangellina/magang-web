// src/lib/statusReview.ts
// Satu-satunya tempat teks dan warna status review. Status disampaikan lewat TEKS, bukan hanya warna.
// Record memaksa kompiler menagih satu entri untuk SETIAP status yang ada di dokumen OpenAPI:
// status baru di backend (setelah tipe dibuat ulang) langsung menjadi error di sini, bukan bug diam-diam di layar.
// Nama kelas ditulis LENGKAP supaya terbaca oleh Tailwind.
import type { StatusReview } from "../api/types";

export const GAYA_STATUS: Record<StatusReview, { kelas: string; teks: string }> = {
  belum: { kelas: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200", teks: "Belum direview" },
  sudah: { kelas: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200", teks: "Sudah direview" },
};
