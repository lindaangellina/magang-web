// src/api/client.ts
// ATURAN: HANYA file ini yang boleh memanggil fetch. Komponen dan hook memakai fungsi di auth.ts dan jurnal.ts.
import { BASE_URL } from "./konfigurasi";
import { ApiError, adalahKode, bacaErrorBody } from "./errors";
import type { RefreshResponse } from "./types";

type Metode = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type NilaiQuery = string | number | boolean | undefined;

interface OpsiRequest {
  body?: unknown;
  query?: Record<string, NilaiQuery>;
  signal?: AbortSignal;                  // untuk membatalkan permintaan (Kamis)
}

// Access token HANYA di memori (hilang saat reload). Refresh token ada di cookie httpOnly: tidak pernah kita sentuh.
let accessToken: string | null = null;

// Penyegaran yang sedang berjalan (Promise-nya disimpan agar bisa dibagi): inti single-flight
let sedangRefresh: Promise<string> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

// Kait ke AuthProvider: dipanggil klien saat penyegaran token gagal 401 (sesi benar-benar berakhir).
// Klien API tidak mengenal React, jadi ia memberi tahu lewat handler, bukan memanggil setState.
let sesiBerakhirHandler: (() => void) | null = null;

export function setSesiBerakhirHandler(handler: (() => void) | null): void {
  sesiBerakhirHandler = handler;
}

function beritahuSesiBerakhir(): void {
  sesiBerakhirHandler?.();
}

// Cookie dikirim otomatis bila alamat API satu origin dengan halaman (proxy Vite, nginx): "same-origin".
// Bila BASE_URL berupa alamat lengkap (http...), browser menganggapnya lintas-origin dan cookie baru ikut dengan "include".
// "include" mensyaratkan backend memakai cors({ origin: <alamat persis>, credentials: true }); origin "*" ditolak browser.
const LINTAS_ORIGIN = BASE_URL.startsWith("http");

function buatUrl(path: string, query?: Record<string, NilaiQuery>): string {
  const url = new URL(BASE_URL + path, window.location.origin);
  for (const [kunci, nilai] of Object.entries(query ?? {})) {
    if (nilai !== undefined) url.searchParams.set(kunci, String(nilai));
  }
  return url.toString();
}

// kirim = satu kali permintaan, apa adanya (isi request Minggu 19). Tidak tahu apa-apa soal penyegaran.
async function kirim<T>(metode: Metode, path: string, opsi: OpsiRequest = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opsi.body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken !== null) headers["Authorization"] = `Bearer ${accessToken}`;

  // 1. Kirim permintaan. fetch menolak HANYA jika jaringan gagal
  let res: Response;
  try {
    res = await fetch(buatUrl(path, opsi.query), {
      method: metode,
      headers,
      body: opsi.body !== undefined ? JSON.stringify(opsi.body) : undefined,
      signal: opsi.signal,
      credentials: LINTAS_ORIGIN ? "include" : "same-origin", // kirim cookie refresh token
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;   // dibatalkan sengaja: jangan dibungkus
    throw new ApiError("Tidak dapat terhubung ke server", 0, "NETWORK_ERROR");
  }

  // 2. Baca isi sebagai teks dulu: isinya bisa kosong atau bukan JSON
  const requestId = res.headers.get("X-Request-Id") ?? undefined;
  const teks = await res.text();
  let json: unknown = null;
  if (teks !== "") {
    try {
      json = JSON.parse(teks);
    } catch {
      json = null;
    }
  }

  // 3. Status bukan 2xx: terjemahkan format error baku Minggu 13
  if (!res.ok) {
    const info = bacaErrorBody(json);
    throw new ApiError(
      info?.pesan ?? "Respons server tidak dikenali",
      res.status,
      info?.kode ?? "BAD_RESPONSE",
      info?.detail ?? [],
      info?.requestId ?? requestId
    );
  }

  // 4. Sukses
  if (res.status === 204) return undefined as T;        // 204 memang tanpa isi
  if (json === null) {
    throw new ApiError("Server tidak mengirim JSON yang valid", res.status, "BAD_RESPONSE", [], requestId);
  }
  return json as T;     // SATU-SATUNYA titik kepercayaan: kita menganggap bentuknya sesuai kontrak OpenAPI
}

// Penyegaran yang dibagi bersama (single-flight): bila sudah ada yang berjalan, semua pemanggil menunggu hasil yang sama.
export function refreshSekali(): Promise<string> {
  if (sedangRefresh === null) {
    sedangRefresh = (async () => {
      try {
        // Memakai kirim, BUKAN request: kalau memakai request, kegagalan penyegaran bisa memicu penyegaran lagi (lingkaran tak berujung).
        const body = await kirim<RefreshResponse>("POST", "/auth/refresh");
        accessToken = body.data.accessToken;
        return body.data.accessToken;
      } finally {
        // finally: berhasil atau gagal, kosongkan agar penyegaran berikutnya (15 menit lagi) bisa berjalan; tanpa ini macet selamanya.
        sedangRefresh = null;
      }
    })();
  }
  return sedangRefresh;
}

// request = kirim + SATU kali percobaan ulang setelah penyegaran. Inilah yang dipakai auth.ts dan jurnal.ts.
export async function request<T>(metode: Metode, path: string, opsi: OpsiRequest = {}): Promise<T> {
  try {
    return await kirim<T>(metode, path, opsi);
  } catch (err) {
    // Hanya TOKEN_EXPIRED yang bisa diperbaiki dengan penyegaran; UNAUTHORIZED (token hilang, login salah) tidak akan berubah olehnya.
    if (!adalahKode(err, "TOKEN_EXPIRED")) throw err;

    try {
      await refreshSekali();
    } catch (errRefresh) {
      // Hanya 401 yang berarti sesi berakhir; jaringan putus atau server mati BUKAN alasan untuk logout.
      if (errRefresh instanceof ApiError && errRefresh.status === 401) {
        accessToken = null;
        beritahuSesiBerakhir();
      }
      throw errRefresh;
    }

    // Diulang tepat SATU kali: bila masih gagal, errornya diteruskan apa adanya (tidak ada lingkaran).
    return kirim<T>(metode, path, opsi);
  }
}
