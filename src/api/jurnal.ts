// src/api/jurnal.ts
import { request } from "./client";
import type { FilterMentor } from "./kunci";
import type { JurnalBaru, JurnalListResponse, JurnalResponse, ReviewJurnalRequest } from "./types";

interface OpsiDaftar {
  halaman?: number;
  signal?: AbortSignal;
}

// GET /me/jurnal sekarang berpagination (Minggu 19 Kamis): bertipe JurnalListResponse, lengkap dengan `meta`.
export async function ambilJurnalSaya({ halaman, signal }: OpsiDaftar = {}) {
  const body = await request<JurnalListResponse>("GET", "/me/jurnal", {
    query: { page: halaman, limit: 5 },
    signal,
  });
  return { daftar: body.data, meta: body.meta };   // buka bungkus supaya komponen tidak perlu data.data
}

export async function buatJurnal(data: JurnalBaru) {
  const body = await request<JurnalResponse>("POST", "/jurnal", { body: data });
  return body.data;
}

// GET /jurnal/{id}: detail satu jurnal. `signal` supaya hook bisa membatalkan permintaan.
export async function ambilJurnal(id: number, signal?: AbortSignal) {
  const body = await request<JurnalResponse>("GET", `/jurnal/${id}`, { signal });
  return body.data;
}

// GET /jurnal: semua jurnal, HANYA untuk mentor. Peserta mendapat 403 FORBIDDEN dari server.
// `filter` sudah memakai nama parameter API (dibentuk oleh keFilterApi), jadi cukup diteruskan.
export async function ambilSemuaJurnal({ signal, ...filter }: FilterMentor & { signal?: AbortSignal }) {
  const body = await request<JurnalListResponse>("GET", "/jurnal", {
    query: { ...filter, limit: 5 },
    signal,
  });
  return { daftar: body.data, meta: body.meta };
}

// PATCH /jurnal/{id}/review: "sudah" WAJIB bercatatan (5 sampai 2000 karakter, kalau tidak 422); "belum" tanpa catatan.
// Bentuk body (union) ditentukan pemanggil: tipenya sudah menolak "sudah" tanpa catatan sebelum sampai ke sini.
export async function reviewJurnal(id: number, isi: ReviewJurnalRequest) {
  const body = await request<JurnalResponse>("PATCH", `/jurnal/${id}/review`, { body: isi });
  return body.data;
}
