// src/api/kunci.ts: SATU tempat untuk semua queryKey (hindari mengetik kunci berulang di banyak file)
import type { FilterStatus } from "../types/jurnal";

// Semua yang memengaruhi hasil daftar mentor: halaman DAN filter status
export interface FilterMentor {
  halaman: number;
  status: FilterStatus;
}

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
