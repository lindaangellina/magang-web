// src/hooks/useJurnalMentor.ts
import { useCallback, useEffect, useState } from "react";
import { ambilSemuaJurnal } from "../api/jurnal";
import { keApiError } from "../api/errors";
import type { ApiError } from "../api/errors";
import type { StatusReview } from "../api/types";
import type { StatusPermintaan } from "./status";

type HasilJurnal = Awaited<ReturnType<typeof ambilSemuaJurnal>>;

// Hasil yang SUDAH selesai, ditandai untuk permintaan mana ia dihasilkan
type Selesai =
  | { kunci: string; status: "berhasil"; data: HasilJurnal }
  | { kunci: string; status: "gagal"; error: ApiError };

// Pola yang sama dengan useJurnalSaya, ditambah filter status (status === undefined berarti semua)
export function useJurnalMentor(halaman: number, status: StatusReview | undefined) {
  const [versi, setVersi] = useState(0); // dinaikkan untuk memuat ulang (setelah review, atau "Coba lagi")
  const [selesai, setSelesai] = useState<Selesai | null>(null);

  // Identitas permintaan: halaman, filter, dan versi. Hasil lama tidak pernah dianggap hasil permintaan baru.
  const kunci = `${halaman}:${status ?? "semua"}:${versi}`;

  useEffect(() => {
    const pengendali = new AbortController(); // jawaban lama yang lambat tidak boleh menimpa data baru

    ambilSemuaJurnal({ halaman, status, signal: pengendali.signal })
      .then((data) => setSelesai({ kunci, status: "berhasil", data }))
      .catch((err: unknown) => {
        if (pengendali.signal.aborted) return; // pembatalan sengaja bukan kegagalan
        setSelesai({ kunci, status: "gagal", error: keApiError(err) });
      });

    return () => pengendali.abort();
  }, [halaman, status, kunci]);

  const hasil: StatusPermintaan<HasilJurnal> =
    selesai !== null && selesai.kunci === kunci ? selesai : { status: "memuat" };

  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { hasil, muatUlang };
}
