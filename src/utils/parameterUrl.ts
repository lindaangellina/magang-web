// src/utils/parameterUrl.ts
import type { FilterStatus } from "../types/jurnal";
// URL adalah INPUT dari luar, sama seperti body request: isinya bisa apa saja.
// Fungsi MURNI ini mengubah teks dari URL menjadi bilangan bulat positif, atau null bila tidak valid.
// Batasnya sengaja sama dengan backend (IdParamDto: maks 2147483647, ListQueryDto: page maks 1000000).
export const MAKS_ID = 2147483647;
export const MAKS_HALAMAN = 1000000;

export function bacaBilanganPositif(mentah: string | null | undefined, maks: number): number | null {
  if (mentah === null || mentah === undefined) return null;
  if (!/^[1-9]\d*$/.test(mentah)) return null; // tolak "abc", "-5", "2.5", "3abc", "0", "007", "" dan " 4"
  const angka = Number(mentah);
  return angka <= maks ? angka : null;
}

// Nomor halaman yang tidak valid atau tidak ada dianggap halaman 1 (tidak perlu layar error)
export function bacaHalaman(mentah: string | null): number {
  return bacaBilanganPositif(mentah, MAKS_HALAMAN) ?? 1;
}

// Filter status review dari URL (?status=belum): selain "belum" dan "sudah" dianggap "semua".
// Tanpa as: hasil perbandingan sudah menyempit sendiri ke literal yang benar.
export function bacaFilterStatus(mentah: string | null): FilterStatus {
  if (mentah === "belum") return "belum";
  if (mentah === "sudah") return "sudah";
  return "semua";
}
