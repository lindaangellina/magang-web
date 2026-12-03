// src/hooks/useJurnalSaya.ts
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ambilJurnalSaya } from "../api/jurnal";

export function useJurnalSaya(halaman: number) {
  return useQuery({
    queryKey: ["jurnal", "saya", { halaman }], // identitas data ini di cache; berubah halaman = entri cache lain
    queryFn: ({ signal }) => ambilJurnalSaya({ halaman, signal }), // signal diberikan otomatis, tidak ada AbortController manual
    placeholderData: keepPreviousData, // selagi halaman baru dimuat, tetap tampilkan data halaman sebelumnya
  });
}
