// src/lib/paramJurnal.ts
// URL adalah INPUT dari luar (sama tidak tepercayanya dengan body request di backend), jadi semua isinya divalidasi
// dengan whitelist. Semua fungsi di sini MURNI: tidak menyentuh React, DOM, atau jaringan.
import type { FilterMentor } from "../api/kunci";
import type { StatusReview } from "../api/types";
import { bacaHalaman } from "../utils/parameterUrl";

export const SORT_JURNAL = ["createdAt", "statusReview"] as const;
export const ARAH = ["asc", "desc"] as const;
// Isinya mengikuti enum di dokumen OpenAPI ("belum" | "sudah"), bukan contoh "pending/approved/revisi" di materi.
// `satisfies` membuat TypeScript menolak nilai yang tidak ada di StatusReview.
export const STATUS_REVIEW = ["belum", "sudah"] as const satisfies readonly StatusReview[];

export type SortJurnal = (typeof SORT_JURNAL)[number];
export type Arah = (typeof ARAH)[number];

// Bentuk parameter di URL (bahasa Indonesia, milik pengguna)
export type ParamJurnal = {
  halaman: number;
  urut: SortJurnal;
  arah: Arah;
  status?: StatusReview;
  dari?: string;
  sampai?: string;
};

// Type guard generik: menyempitkan string menjadi salah satu anggota daftar, tanpa "as"
function anggota<T extends string>(daftar: readonly T[], nilai: string | null): nilai is T {
  return nilai !== null && (daftar as readonly string[]).includes(nilai);
}

// "2026-02-31" lolos regex tapi bukan tanggal nyata. Round-trip menangkapnya:
// Date menggeser 31 Februari ke Maret, sehingga hasil toISOString tidak sama dengan masukan.
function tanggalValid(nilai: string | null): string | undefined {
  if (!nilai || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) return undefined;
  const d = new Date(`${nilai}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString().startsWith(nilai) ? nilai : undefined;
}

// get() hanya mengembalikan nilai PERTAMA bila parameter ganda (?status=belum&status=sudah menjadi "belum").
// Nilai buruk apa pun jatuh ke bawaan, bukan error.
export function bacaParamJurnal(p: URLSearchParams): ParamJurnal {
  const urut = p.get("urut");
  const arah = p.get("arah");
  const status = p.get("status");

  return {
    halaman: bacaHalaman(p.get("halaman")), // aturan yang sama dengan halaman lain, batas atas sama dengan backend
    urut: anggota(SORT_JURNAL, urut) ? urut : "createdAt",
    arah: anggota(ARAH, arah) ? arah : "desc",
    status: anggota(STATUS_REVIEW, status) ? status : undefined,
    dari: tanggalValid(p.get("dari")),
    sampai: tanggalValid(p.get("sampai")),
  };
}

export type Perubahan = Partial<Record<"halaman" | "urut" | "arah" | "status" | "dari" | "sampai", string | undefined>>;

// Mengembalikan URLSearchParams BARU (yang lama tidak diubah). Nilai undefined atau "" menghapus parameternya.
export function ubahParam(
  lama: URLSearchParams,
  perubahan: Perubahan,
  opsi: { resetHalaman?: boolean } = {},
): URLSearchParams {
  const baru = new URLSearchParams(lama);
  for (const [kunci, nilai] of Object.entries(perubahan)) {
    if (nilai === undefined || nilai === "") baru.delete(kunci);
    else baru.set(kunci, nilai);
  }
  // Filter atau urutan berubah: halaman 5 dari hasil lama tidak berarti apa-apa di hasil baru
  if (opsi.resetHalaman) baru.delete("halaman");
  return baru;
}

// Satu-satunya tempat yang tahu nama parameter API (Query DTO backend). Tipe FilterMentor diturunkan dari dokumen
// OpenAPI, jadi nama atau nilai yang salah ditolak kompiler. Dokumen menulis order sebagai ASC atau DESC.
export function keFilterApi(p: ParamJurnal): FilterMentor {
  return {
    page: p.halaman,
    sortBy: p.urut,
    order: p.arah === "asc" ? "ASC" : "DESC",
    statusReview: p.status,
    from: p.dari,
    to: p.sampai,
  };
}
