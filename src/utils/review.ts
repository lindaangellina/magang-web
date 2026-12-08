// src/utils/review.ts: dua fungsi kecil yang dipakai panel mentor DAN halaman detail (supaya tidak ditulis dua kali)
import { adalahKode } from "../api/errors";
import type { ApiError } from "../api/errors";
import { pesanUntukPengguna } from "../api/pesan";
import type { ReviewJurnalRequest } from "../api/types";
import type { FormReview } from "../schema/review";
import type { ReviewJurnal } from "../types/jurnal";
import { detailKeErrorsReview } from "./detailError";

// Nilai form panel review (React Hook Form + Zod) menjadi ReviewJurnal. Skema sudah men-trim catatan; catatan kosong menjadi null.
export function keReviewJurnal(nilai: FormReview): ReviewJurnal {
  return { status: nilai.statusReview, catatanMentor: nilai.catatan === "" ? null : nilai.catatan };
}

// Hasil form panel review menjadi body API (union sesuai dokumen: catatan WAJIB saat "sudah").
// Catatan pada "belum" tidak dikirim: server mengabaikannya dan mengosongkan catatan lama.
export function keBodyReview(review: ReviewJurnal): ReviewJurnalRequest {
  return review.status === "sudah"
    ? { statusReview: "sudah", catatan: review.catatanMentor ?? "" }
    : { statusReview: "belum" };
}

// 422 untuk "catatan" tampil di kolom catatan; error lain menjadi satu pesan umum
export function pesanErrorReview(error: ApiError): string {
  if (adalahKode(error, "VALIDATION_ERROR")) {
    const { kolom, umum } = detailKeErrorsReview(error.detail);
    return kolom.catatan ?? umum[0] ?? pesanUntukPengguna(error);
  }
  return pesanUntukPengguna(error);
}
