// src/hooks/jurnal.ts: semua query jurnal di satu tempat. Kunci SELALU dari kunciJurnal.
import { keepPreviousData, queryOptions, skipToken, useQuery } from "@tanstack/react-query";
import { ambilJurnal, ambilJurnalSaya, ambilSemuaJurnal } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import type { FilterMentor } from "../api/kunci";

// queryOptions: opsi yang bisa dipakai ULANG (useQuery, prefetchQuery, setQueryData), dan kuncinya membawa tipe datanya
export const jurnalSayaOptions = (halaman: number) =>
  queryOptions({
    queryKey: kunciJurnal.saya(halaman),
    queryFn: ({ signal }) => ambilJurnalSaya({ halaman, signal }),
  });

export const jurnalDetailOptions = (id: number | null) =>
  queryOptions({
    queryKey: kunciJurnal.detail(id),
    // skipToken: "jangan jalankan query ini", aman untuk tipe. id belum valid = tidak ada permintaan sama sekali
    queryFn: id === null ? skipToken : ({ signal }) => ambilJurnal(id, signal),
  });

export const jurnalMentorOptions = (filter: FilterMentor) =>
  queryOptions({
    queryKey: kunciJurnal.mentor(filter),
    queryFn: ({ signal }) =>
      ambilSemuaJurnal({
        halaman: filter.halaman,
        status: filter.status === "semua" ? undefined : filter.status, // "semua" = tanpa filter di API
        signal,
      }),
  });

export function useJurnalSaya(halaman: number) {
  return useQuery({ ...jurnalSayaOptions(halaman), placeholderData: keepPreviousData });
}

export function useJurnal(id: number | null) {
  return useQuery(jurnalDetailOptions(id));
}

export function useJurnalMentor(filter: FilterMentor) {
  return useQuery({ ...jurnalMentorOptions(filter), placeholderData: keepPreviousData });
}
