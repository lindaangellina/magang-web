import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { keApiError } from "../../api/errors";
import { useBuatJurnal } from "../../hooks/jurnal";
import { skemaFormJurnal } from "../../schema/jurnal";
import type { FormJurnal as NilaiFormJurnal } from "../../schema/jurnal";
import { terapkanErrorServer } from "../../utils/errorForm";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import styles from "../ui/Form.module.css";

// Kolom yang punya input di form ini: 422 dari server untuk kolom lain menjadi pesan umum
const KOLOM = ["kegiatan", "hambatan", "linkCommit"] as const;

// Form menghasilkan string. API menolak null, jadi kolom opsional yang kosong DIHILANGKAN (undefined)
function keJurnalBaru(nilai: NilaiFormJurnal) {
  return {
    kegiatan: nilai.kegiatan,
    hambatan: nilai.hambatan === "" ? undefined : nilai.hambatan,
    linkCommit: nilai.linkCommit === "" ? undefined : nilai.linkCommit,
  };
}

export default function FormJurnal() {
  // Minggu 18-19: useState untuk nilai dan errors, ref untuk fokus, validasi tulisan tangan, StatusKirim.
  // Sekarang: nilai dipegang DOM, aturan ada di skema Zod, fokus ke kolom salah diurus handleSubmit.
  const buat = useBuatJurnal();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<NilaiFormJurnal>({
    resolver: zodResolver(skemaFormJurnal),
    defaultValues: { kegiatan: "", hambatan: "", linkCommit: "" }, // WAJIB lengkap: hindari undefined
  });

  // handleSubmit: validasi dulu, fungsi di dalamnya HANYA jalan bila valid.
  // Bila gagal, kolom pertama yang salah otomatis difokuskan.
  const kirim = handleSubmit(async (nilai) => {
    if (buat.isPending) return; // pengaman kedua selain tombol nonaktif
    try {
      await buat.mutateAsync(keJurnalBaru(nilai), {
        // Urusan LAYAR: jurnal terbaru ada di halaman 1. (Invalidasi data ada di useBuatJurnal.)
        onSuccess: () => navigate("/jurnal", { replace: true }),
      });
      reset(); // kosongkan form HANYA setelah server menyatakan sukses
    } catch (err) {
      // Tidak ada reset(): isian pengguna tetap ada saat gagal
      terapkanErrorServer(keApiError(err), setError, KOLOM);
    }
  });

  return (
    <form className={styles.form} onSubmit={(e) => void kirim(e)} noValidate>
      {errors.root?.server && <Alert tipe="bahaya">{errors.root.server.message}</Alert>}
      {buat.isPaused && <Alert tipe="info">Menunggu koneksi... jurnal dikirim begitu kembali online.</Alert>}
      {buat.isSuccess && !isDirty && <Alert tipe="sukses">Jurnal tersimpan.</Alert>}

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="kegiatan">
          Kegiatan hari ini
        </label>
        <textarea
          id="kegiatan"
          className={styles.kontrol}
          rows={3}
          aria-invalid={errors.kegiatan ? true : undefined}
          aria-describedby={errors.kegiatan ? "kegiatan-error" : undefined}
          {...register("kegiatan")} // menyambungkan kolom ke form (name, ref, onChange, onBlur)
        />
        {errors.kegiatan && (
          <p id="kegiatan-error" className={styles.error} role="alert">
            {errors.kegiatan.message}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="hambatan">
          Hambatan (opsional)
        </label>
        <textarea
          id="hambatan"
          className={styles.kontrol}
          rows={2}
          aria-invalid={errors.hambatan ? true : undefined}
          aria-describedby={errors.hambatan ? "hambatan-error" : undefined}
          {...register("hambatan")}
        />
        {errors.hambatan && (
          <p id="hambatan-error" className={styles.error} role="alert">
            {errors.hambatan.message}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="linkCommit">
          Link commit (opsional)
        </label>
        <input
          id="linkCommit"
          className={styles.kontrol}
          aria-invalid={errors.linkCommit ? true : undefined}
          aria-describedby={errors.linkCommit ? "linkCommit-error" : undefined}
          {...register("linkCommit")}
        />
        {errors.linkCommit && (
          <p id="linkCommit-error" className={styles.error} role="alert">
            {errors.linkCommit.message}
          </p>
        )}
      </div>

      <div className={styles.aksi}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : "Simpan jurnal"}
        </Button>
      </div>
    </form>
  );
}
