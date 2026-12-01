// src/auth/useAuth.ts
import { useContext } from "react";
import { AuthContext } from "./context";
import type { NilaiAuth } from "./context";

export function useAuth(): NilaiAuth {
  const nilai = useContext(AuthContext);
  if (nilai === null) {
    // Kesalahan pemrogram (lupa membungkus dengan AuthProvider): gagal cepat dan jelas, bukan diam-diam salah
    throw new Error("useAuth harus dipakai di dalam AuthProvider");
  }
  return nilai;
}
