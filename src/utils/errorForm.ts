// src/utils/errorForm.ts: error dari server (ApiError) menjadi error form React Hook Form
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";

// Pesan umum (tampil di atas form), disimpan di errors.root.server
function pesanUmum(error: ApiError): string {
  const laporan = teksKodeLaporan(error); // ada bila server mengirim requestId (mis. 500)
  const pesan = pesanUntukPengguna(error);
  return laporan === null ? pesan : `${pesan} ${laporan}`;
}

export function terapkanErrorServer<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  kolomDikenal: readonly Path<T>[],
): void {
  // Bukan error validasi (jaringan, 403, 429, 500, ...): satu pesan umum di atas form
  if (error.kode !== "VALIDATION_ERROR") {
    setError("root.server", { message: pesanUmum(error) });
    return;
  }

  const umum: string[] = [];
  let sudahFokus = false;

  for (const d of error.detail) {
    const kolom = kolomDikenal.find((k) => k === d.field); // tanpa as: hanya kolom yang memang ada di form
    if (kolom !== undefined) {
      // Hanya kolom pertama yang difokuskan, seperti perilaku klien
      setError(kolom, { type: "server", message: d.pesan }, { shouldFocus: !sudahFokus });
      sudahFokus = true;
    } else {
      umum.push(`${d.field}: ${d.pesan}`); // mis. lampiran.1.url: tidak punya kolom di form
    }
  }

  if (umum.length > 0) {
    setError("root.server", { message: umum.join("; ") });
  } else if (!sudahFokus) {
    // 422 tanpa detail yang bisa dipetakan: jangan biarkan pengguna tanpa kabar apa pun
    setError("root.server", { message: pesanUntukPengguna(error) });
  }
}
