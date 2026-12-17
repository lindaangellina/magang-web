// src/test/handlers.ts: API palsu bersama untuk semua tes. Bentuk respons mengikuti dokumen OpenAPI (Swagger) milikmu.
import { http, HttpResponse } from "msw";
import { BASE_URL } from "../api/konfigurasi";
import type { Jurnal, PaginationMeta } from "../api/types";

// Alamat dasar yang SAMA dengan yang dibentuk client.ts (new URL(BASE_URL + path, window.location.origin)).
// jsdom punya origin (http://localhost:3000), jadi alamat relatif "/api/v1" tidak menimbulkan "Invalid URL" di proyek ini.
export const API = new URL(BASE_URL, window.location.origin).toString().replace(/\/$/, "");

// Hanya field yang dipakai tampilan yang wajib; sisanya boleh diisi lewat `sisa`
type DataJurnal = Pick<Jurnal, "id" | "kegiatan" | "createdAt" | "statusReview"> & Partial<Jurnal>;
type MetaDaftar = Partial<Pick<PaginationMeta, "page" | "total" | "totalPages" | "hasNext" | "hasPrev">>;

export function buatJurnal(sisa: Partial<Jurnal> = {}): DataJurnal {
  return {
    id: 1,
    kegiatan: "Belajar Vitest",
    createdAt: "2026-03-02T08:00:00.000Z",
    statusReview: "belum",
    ...sisa,
  };
}

// Bentuk respons daftar: { data, meta } (bukan { items, meta })
export function buatDaftar(data: DataJurnal[], meta: MetaDaftar = {}) {
  return {
    data,
    meta: {
      page: 1,
      limit: 5,
      total: data.length,
      totalPages: data.length === 0 ? 0 : 1,
      hasNext: false,
      hasPrev: false,
      ...meta,
    },
  };
}

export const DAFTAR_KOSONG = buatDaftar([]);

// Format error baku Minggu 13: { error: { kode, pesan }, requestId } + header X-Request-Id
export function responsError(status: number, kode: string, pesan: string, requestId = "req-tes-1") {
  return HttpResponse.json({ error: { kode, pesan }, requestId }, { status, headers: { "X-Request-Id": requestId } });
}

export const handlers = [
  // Panel mentor: semua jurnal peserta
  http.get(`${API}/jurnal`, () =>
    HttpResponse.json(buatDaftar([buatJurnal(), buatJurnal({ id: 2, kegiatan: "Latihan MSW", statusReview: "sudah" })])),
  ),
  // Jurnal Saya (peserta)
  http.get(`${API}/me/jurnal`, () => HttpResponse.json(buatDaftar([buatJurnal()]))),
  // Saat AuthProvider dipasang, ia memulihkan sesi lewat refresh. Bawaan: tidak ada sesi (401), jadi status menjadi "keluar".
  http.post(`${API}/auth/refresh`, () => responsError(401, "UNAUTHORIZED", "Tidak ada sesi")),
];
