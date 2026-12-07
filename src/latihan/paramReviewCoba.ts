// Soal 5 (Rabu): bukti bahwa TypeScript menolak review "sudah" tanpa catatan.
// Baris bertanda @ts-expect-error HARUS memang error. Kalau suatu hari tidak lagi error, compiler memprotes.
import type { ParamReview } from "../hooks/jurnal";

export const sudahBercatatan: ParamReview = { id: 1, statusReview: "sudah", catatan: "Sudah bagus" };
export const belumTanpaCatatan: ParamReview = { id: 1, statusReview: "belum" };

// @ts-expect-error "sudah" wajib punya catatan, jadi baris ini harus ditolak compiler
export const sudahTanpaCatatan: ParamReview = { id: 1, statusReview: "sudah" };
