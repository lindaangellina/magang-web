// src/hooks/jurnal.ts: semua query jurnal di satu tempat. Kunci SELALU dari kunciJurnal.
import { keepPreviousData, queryOptions, skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ambilJurnal, ambilJurnalSaya, ambilSemuaJurnal, buatJurnal, reviewJurnal } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import type { FilterMentor } from "../api/kunci";
import type { JurnalBaru, ReviewJurnalRequest } from "../api/types";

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

// ---------------------------------------------------------------------------------------------
// MUTATION (menulis data). Berbeda dari useQuery: tidak jalan otomatis, tidak di-cache, TIDAK diulang
// otomatis (retry bawaan mutation = 0; queryClient.ts hanya mengatur retry untuk query). Menambah jurnal
// dua kali bukan hal yang aman diulang diam-diam.
// ---------------------------------------------------------------------------------------------

export function useBuatJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: JurnalBaru) => buatJurnal(data),

    // Urusan DATA diletakkan di sini (bukan di mutate()): harus selalu jalan, walau komponen sudah dilepas.
    // Jurnal baru hanya mengubah daftar "saya" (semua halamannya, karena isi dan jumlah halaman bergeser).
    // Mengembalikan Promise: mutasi baru dianggap selesai SETELAH data segar tiba.
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: kunciJurnal.sayaSemua });
    },
  });
}

// Parameter dari tipe yang DIHASILKAN dokumen OpenAPI (oneOf): "sudah" wajib bercatatan.
// Tidak ditulis ulang dengan tangan, jadi tidak bisa menyimpang dari dokumen.
export type ParamReview = { id: number } & ReviewJurnalRequest;

export function useReviewJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...body }: ParamReview) => reviewJurnal(id, body),

    // Yang berubah oleh sebuah review: daftar milik mentor (semua filter dan halaman) dan detail jurnal ini.
    // Daftar "saya" milik peserta tidak ikut: itu cache di browser peserta, bukan di sini.
    onSuccess: async (_data, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: kunciJurnal.mentorSemua }),
        queryClient.invalidateQueries({ queryKey: kunciJurnal.detail(id) }),
      ]);
    },
  });
}

// Pembaruan OPTIMISTIS untuk halaman detail: tampilan berubah SEKARANG, lalu dikembalikan bila server menolak.
export function useReviewDetailOptimistis(id: number) {
  const queryClient = useQueryClient();
  const opsi = jurnalDetailOptions(id); // kunci dari queryOptions membawa tipe datanya (Jurnal)

  return useMutation({
    mutationFn: (body: ReviewJurnalRequest) => reviewJurnal(id, body),

    onMutate: async (body) => {
      await queryClient.cancelQueries({ queryKey: opsi.queryKey }); // 1. hentikan pengambilan yang berjalan (jangan menimpa)
      const sebelumnya = queryClient.getQueryData(opsi.queryKey); // 2. simpan salinan untuk rollback

      // 3. ubah cache SEKARANG, dengan objek BARU (jangan mengubah objek lama).
      // Server mengosongkan catatan saat status kembali "belum", jadi tampilan optimistis meniru itu.
      queryClient.setQueryData(opsi.queryKey, (lama) =>
        lama
          ? { ...lama, statusReview: body.statusReview, catatanMentor: body.statusReview === "sudah" ? body.catatan : null }
          : lama,
      );

      return { sebelumnya }; // dikirim ke onError sebagai "konteks"
    },

    onError: (_error, _body, konteks) => {
      // 4. gagal: kembalikan nilai semula
      if (konteks) queryClient.setQueryData(opsi.queryKey, konteks.sebelumnya);
    },

    // 5. akhirnya (sukses maupun gagal): sinkronkan dengan server. Daftar mentor ikut basi karena statusnya berubah.
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: opsi.queryKey }),
        queryClient.invalidateQueries({ queryKey: kunciJurnal.mentorSemua }),
      ]);
    },
  });
}
