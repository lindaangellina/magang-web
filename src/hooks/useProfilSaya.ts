// src/hooks/useProfilSaya.ts
import { useCallback, useEffect, useState } from "react";
import { ambilProfil } from "../api/auth";
import { keApiError } from "../api/errors";
import type { ApiError } from "../api/errors";
import type { Peserta } from "../api/types";
import type { StatusPermintaan } from "./status";

type Selesai =
  | { versi: number; status: "berhasil"; data: Peserta }
  | { versi: number; status: "gagal"; error: ApiError };

// Mengambil data profil dari GET /me. Polanya sama dengan hook pengambil data lain (AbortController, status turunan).
export function useProfilSaya() {
  const [versi, setVersi] = useState(0);
  const [selesai, setSelesai] = useState<Selesai | null>(null);

  useEffect(() => {
    const pengendali = new AbortController();

    ambilProfil(pengendali.signal)
      .then((data) => setSelesai({ versi, status: "berhasil", data }))
      .catch((err: unknown) => {
        if (pengendali.signal.aborted) return;
        setSelesai({ versi, status: "gagal", error: keApiError(err) });
      });

    return () => pengendali.abort();
  }, [versi]);

  const hasil: StatusPermintaan<Peserta> = selesai !== null && selesai.versi === versi ? selesai : { status: "memuat" };
  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { hasil, muatUlang };
}
