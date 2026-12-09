// src/api/kunci.ts: SATU tempat untuk semua queryKey (hindari mengetik kunci berulang di banyak file)
import type { paths } from "./schema";

// Parameter GET /jurnal menurut dokumen OpenAPI (tipe DIHASILKAN, tidak ditulis tangan)
type QueryDaftarJurnal = NonNullable<paths["/jurnal"]["get"]["parameters"]["query"]>;

// Semua yang memengaruhi hasil daftar mentor: halaman, urutan, filter status, dan rentang tanggal.
// Diberi nama seperti parameter API, dan SELURUH objeknya masuk ke queryKey.
export type FilterMentor = Pick<QueryDaftarJurnal, "sortBy" | "order" | "statusReview" | "from" | "to"> & {
  page: number;
};

export const kunciJurnal = {
  semua: ["jurnal"] as const,
  // Awalan (prefix) untuk invalidasi: cocok dengan SEMUA halaman daftar saya / SEMUA filter dan halaman daftar mentor
  sayaSemua: ["jurnal", "saya"] as const,
  mentorSemua: ["jurnal", "mentor"] as const,
  saya: (halaman: number) => ["jurnal", "saya", { halaman }] as const,
  mentor: (filter: FilterMentor) => ["jurnal", "mentor", filter] as const,
  detail: (id: number | null) => ["jurnal", "detail", id] as const,
};

export const kunciProfil = {
  saya: ["profil", "saya"] as const,
};
