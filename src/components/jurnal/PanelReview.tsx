import { useEffect, useRef, useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import type { Jurnal, StatusReview } from "../../api/types";
import type { ReviewJurnal } from "../../types/jurnal";
import { validasiReview } from "../../utils/validasiJurnal";
import Button from "../ui/Button";
import formStyles from "../ui/Form.module.css";
import styles from "./PanelReview.module.css";

interface PanelReviewProps {
  id: string; // id elemen, supaya tombol "Review" bisa mengaitkannya lewat aria-controls
  jurnal: Jurnal;
  onSimpan: (review: ReviewJurnal) => void; // peristiwa NAIK: panel hanya memberi kabar
  onBatal: () => void;
  errorServer?: string; // pesan penolakan dari server (mis. 422), ditampilkan di kolom catatan
  mengirim?: boolean; // permintaan sedang berjalan: tombol dimatikan agar tidak terkirim dua kali
  onUbah?: () => void; // catatan mulai diedit: induk menghapus pesan server yang lama
}

export default function PanelReview({ id, jurnal, onSimpan, onBatal, errorServer, mengirim = false, onUbah }: PanelReviewProps) {
  // Hanya nilai AWAL dari catatan yang ada. Panel dibuat baru setiap dibuka, jadi tidak perlu disinkronkan lagi.
  const [catatan, setCatatan] = useState(jurnal.catatanMentor ?? "");
  const [error, setError] = useState<string | undefined>(undefined);
  const catatanRef = useRef<HTMLTextAreaElement>(null);

  const idCatatan = `${id}-catatan`;
  const idPetunjuk = `${id}-petunjuk`;
  const idError = `${id}-error`;

  const ubah: ChangeEventHandler<HTMLTextAreaElement> = (e) => {
    setCatatan(e.target.value);
    setError(undefined); // hapus error saat kolom mulai diedit
    onUbah?.();
  };

  const pesanError = error ?? errorServer; // kesalahan klien didahulukan; bila tidak ada, pesan dari server

  // Server menolak: arahkan fokus ke kolom catatan (sama seperti kesalahan dari validasi klien)
  useEffect(() => {
    if (errorServer !== undefined) catatanRef.current?.focus();
  }, [errorServer]);

  function simpan(status: StatusReview) {
    const pesan = validasiReview(status, catatan); // aturan yang sama dengan API
    if (pesan) {
      setError(pesan);
      catatanRef.current?.focus();
      return;
    }
    onSimpan({ status, catatanMentor: catatan.trim() || null }); // catatan kosong menjadi null
  }

  const kirim: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    simpan("sudah"); // tombol submit = tandai sudah direview
  };

  return (
    <form id={id} className={styles.panel} onSubmit={kirim} noValidate aria-label="Review jurnal">
      <div className={formStyles.kolom}>
        <label className={formStyles.label} htmlFor={idCatatan}>
          Catatan mentor
        </label>
        <textarea
          ref={catatanRef}
          id={idCatatan}
          className={formStyles.kontrol}
          rows={3}
          value={catatan}
          onChange={ubah}
          aria-invalid={pesanError ? true : undefined}
          aria-describedby={pesanError ? `${idPetunjuk} ${idError}` : idPetunjuk}
        />
        <p id={idPetunjuk} className={styles.petunjuk}>
          Wajib minimal 5 karakter untuk menandai sudah direview. Opsional jika dikembalikan ke belum.
        </p>
        {pesanError && (
          <p id={idError} className={formStyles.error} role="alert">
            {pesanError}
          </p>
        )}
      </div>
      <div className={formStyles.aksi}>
        <Button type="submit" ukuran="sm" disabled={mengirim}>
          {mengirim ? "Menyimpan..." : "Tandai sudah direview"}
        </Button>
        <Button variant="secondary" ukuran="sm" disabled={mengirim} onClick={() => simpan("belum")}>
          Kembalikan ke belum
        </Button>
        <Button variant="secondary" ukuran="sm" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </form>
  );
}
