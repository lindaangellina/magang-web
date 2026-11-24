// src/hooks/useJurnal.ts: mengambil SATU jurnal. Pola yang sama dengan useJurnalSaya (abort, cleanup, status turunan).
import { useCallback, useEffect, useState } from "react";
import { keApiError } from "../api/errors";
import type { ApiError } from "../api/errors";
import { ambilJurnal } from "../api/jurnal";
import type { Jurnal } from "../api/types";
import type { StatusPermintaan } from "./status";

type Selesai =
  | { kunci: string; status: "berhasil"; data: Jurnal }
  | { kunci: string; status: "gagal"; error: ApiError };

export function useJurnal(id: number) {
  const [versi, setVersi] = useState(0);
  const [selesai, setSelesai] = useState<Selesai | null>(null);

  // id ikut dalam kunci: pindah dari /jurnal/5 ke /jurnal/6 (komponen yang sama) tidak menampilkan data jurnal 5
  const kunci = `${id}:${versi}`;

  useEffect(() => {
    const pengendali = new AbortController();

    ambilJurnal(id, pengendali.signal)
      .then((data) => setSelesai({ kunci, status: "berhasil", data }))
      .catch((err: unknown) => {
        if (pengendali.signal.aborted) return;
        setSelesai({ kunci, status: "gagal", error: keApiError(err) });
      });

    return () => pengendali.abort();
  }, [id, kunci]);

  const hasil: StatusPermintaan<Jurnal> = selesai !== null && selesai.kunci === kunci ? selesai : { status: "memuat" };
  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { hasil, muatUlang };
}
