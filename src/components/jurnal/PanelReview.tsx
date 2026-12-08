import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Jurnal } from "../../api/types";
import { skemaFormReview } from "../../schema/review";
import type { FormReview } from "../../schema/review";
import type { ReviewJurnal } from "../../types/jurnal";
import { keReviewJurnal } from "../../utils/review";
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
  const {
    register,
    handleSubmit,
    control,
    setFocus,
    formState: { errors },
  } = useForm<FormReview>({
    resolver: zodResolver(skemaFormReview),
    // Panel dibuat baru setiap dibuka, jadi nilai awal cukup diberikan sekali di sini
    defaultValues: { statusReview: "sudah", catatan: jurnal.catatanMentor ?? "" },
  });

  const status = useWatch({ control, name: "statusReview" }); // baca nilai saat berubah; useWatch aman untuk React Compiler (watch() memunculkan peringatan lint)

  const idCatatan = `${id}-catatan`;
  const idPetunjuk = `${id}-petunjuk`;
  const idError = `${id}-error`;

  // Kesalahan klien (skema) didahulukan; bila tidak ada, pesan dari server
  const pesanError = errors.catatan?.message ?? errorServer;

  // Server menolak: arahkan fokus ke kolom catatan (sama seperti kesalahan dari validasi klien)
  useEffect(() => {
    if (errorServer !== undefined) setFocus("catatan");
  }, [errorServer, setFocus]);

  const kirim = handleSubmit((nilai) => {
    onSimpan(keReviewJurnal(nilai)); // bentuk form -> ReviewJurnal; induk mengubahnya menjadi body API lewat keBodyReview
  });

  return (
    <form id={id} className={styles.panel} onSubmit={(e) => void kirim(e)} noValidate aria-label="Review jurnal">
      <div className={formStyles.kolom}>
        <label className={formStyles.label} htmlFor={`${id}-status`}>
          Status review
        </label>
        <select id={`${id}-status`} className={formStyles.kontrol} {...register("statusReview")}>
          <option value="sudah">Sudah direview</option>
          <option value="belum">Kembalikan ke belum</option>
        </select>
      </div>

      <div className={formStyles.kolom}>
        <label className={formStyles.label} htmlFor={idCatatan}>
          Catatan mentor {status === "sudah" ? "(wajib)" : "(opsional)"}
        </label>
        <textarea
          id={idCatatan}
          className={formStyles.kontrol}
          rows={3}
          aria-invalid={pesanError ? true : undefined}
          aria-describedby={pesanError ? `${idPetunjuk} ${idError}` : idPetunjuk}
          {...register("catatan", { onChange: () => onUbah?.() })}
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
          {mengirim ? "Menyimpan..." : "Simpan review"}
        </Button>
        <Button variant="secondary" ukuran="sm" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </form>
  );
}
