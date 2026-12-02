// src/auth/AuthProvider.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { login, logout, pulihkanSesi } from "../api/auth";
import { setAccessToken, setSesiBerakhirHandler } from "../api/client";
import { keApiError } from "../api/errors";
import { AuthContext } from "./context";
import type { NilaiAuth, StatusAuth } from "./context";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StatusAuth>({ status: "memeriksa" });

  // 1. Saat aplikasi dibuka: pulihkan sesi dari cookie
  useEffect(() => {
    let dibatalkan = false;

    pulihkanSesi()
      .then((pengguna) => {
        if (!dibatalkan) setAuth(pengguna ? { status: "masuk", pengguna } : { status: "keluar" });
      })
      .catch((err: unknown) => {
        if (!dibatalkan) setAuth({ status: "galat", error: keApiError(err) });
      });

    return () => {
      dibatalkan = true; // StrictMode memasang-melepas-memasang: hasil lari pertama diabaikan
    };
  }, []);

  // 2. Bila klien API menyatakan sesi berakhir (penyegaran gagal 401), status di sini ikut berubah
  useEffect(() => {
    setSesiBerakhirHandler(() => setAuth({ status: "keluar", alasan: "sesi-berakhir" }));
    return () => setSesiBerakhirHandler(null);
  }, []);

  const masuk = useCallback(async (email: string, password: string) => {
    const pengguna = await login(email, password); // melempar ApiError bila gagal (ditangani form)
    setAuth({ status: "masuk", pengguna });
  }, []);

  const keluar = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Walau server gagal dihubungi, sesi di klien tetap diakhiri
    }
    setAccessToken(null);
    setAuth({ status: "keluar", alasan: "keluar" });
  }, []);

  // Identitas nilai dijaga: tanpa useMemo, objek baru dibuat di setiap render
  // dan SEMUA konsumen ikut render ulang walau isinya sama
  const nilai = useMemo<NilaiAuth>(() => ({ auth, masuk, keluar }), [auth, masuk, keluar]);

  return <AuthContext value={nilai}>{children}</AuthContext>;
}
