// src/hooks/profil.ts
import { queryOptions, useQuery } from "@tanstack/react-query";
import { ambilProfil } from "../api/auth";
import { kunciProfil } from "../api/kunci";

// Profil jarang berubah, jadi segar lebih lama (5 menit) daripada daftar jurnal (30 detik, bawaan)
export const profilSayaOptions = () =>
  queryOptions({
    queryKey: kunciProfil.saya,
    queryFn: ({ signal }) => ambilProfil(signal),
    staleTime: 5 * 60_000,
  });

export function useProfilSaya() {
  return useQuery(profilSayaOptions());
}
