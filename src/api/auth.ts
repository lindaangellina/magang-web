// src/api/auth.ts
import { ApiError } from "./errors";
import { refreshSekali, request, setAccessToken } from "./client";
import type { LoginResponse, Peserta, PesertaResponse } from "./types";

export async function login(email: string, password: string): Promise<Peserta> {
  const body = await request<LoginResponse>("POST", "/auth/login", { body: { email, password } });
  setAccessToken(body.data.accessToken); // di memori. Refresh token ada di cookie httpOnly, tidak pernah kita sentuh
  return body.data.peserta;
}

export async function ambilProfil(signal?: AbortSignal): Promise<Peserta> {
  const body = await request<PesertaResponse>("GET", "/me", { signal });
  return body.data;
}

export async function logout(): Promise<void> {
  await request<void>("POST", "/auth/logout");
  setAccessToken(null);
}

// Dipanggil saat aplikasi dibuka: adakah sesi yang masih berlaku?
export async function pulihkanSesi(): Promise<Peserta | null> {
  try {
    await refreshSekali(); // cookie httpOnly ikut terkirim otomatis oleh browser
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null; // memang tidak ada sesi: bukan error
    throw err; // jaringan atau server bermasalah
  }
  return ambilProfil();
}
