// src/utils/review.ts: dua fungsi kecil yang dipakai panel mentor DAN halaman detail (supaya tidak ditulis dua kali)
import { adalahKode } from "../api/errors";
import type { ApiError } from "../api/errors";
import { pesanUntukPengguna } from "../api/pesan";
import type { ReviewJurnalRequest } from "../api/types";
import type { ReviewJurnal } from "../types/jurnal";
import { detailKeErrorsReview } from "./detailError";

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
