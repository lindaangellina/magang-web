// src/auth/context.ts
import { createContext } from "react";
import type { ApiError } from "../api/errors";
import type { Peserta } from "../api/types";

export type Peran = Peserta["role"]; // union turunan dari dokumen API

// Discriminated union: tidak ada keadaan mustahil (mis. "masuk" tanpa pengguna)
export type StatusAuth =
  | { status: "memeriksa" } // aplikasi baru dibuka: mencoba memulihkan sesi
  | { status: "keluar"; alasan?: "sesi-berakhir" | "keluar" } // tidak ada sesi; alasan hanya diisi saat sesi berakhir di tengah pemakaian atau pengguna menekan Keluar
  | { status: "masuk"; pengguna: Peserta }
  | { status: "galat"; error: ApiError }; // gagal memeriksa (mis. server mati), BUKAN berarti tidak login

export interface NilaiAuth {
  auth: StatusAuth;
  masuk: (email: string, password: string) => Promise<void>;
  keluar: () => Promise<void>;
}

export const AuthContext = createContext<NilaiAuth | null>(null);
