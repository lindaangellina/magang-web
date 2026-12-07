import { useRef, useState } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import { useNavigate } from "react-router";
import { keApiError } from "../../api/errors";
import type { ApiError } from "../../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../../api/pesan";
import { useBuatJurnal } from "../../hooks/jurnal";
import { detailKeErrors } from "../../utils/detailError";
import { validasiFormJurnal } from "../../utils/validasiJurnal";
import type { FormJurnalErrors, FormJurnalState } from "../../utils/validasiJurnal";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import styles from "../ui/Form.module.css";

// Di luar komponen supaya tidak dibuat ulang di setiap render
const NILAI_AWAL: FormJurnalState = { kegiatan: "", hambatan: "", linkCommit: "" };

// Hanya 422 yang membawa detail per kolom; error lain cukup satu pesan umum
function petakanError(error: ApiError) {
  const { kolom, umum } = error.kode === "VALIDATION_ERROR" ? detailKeErrors(error.detail) : { kolom: {}, umum: [] };
  const adaKolom = Object.keys(kolom).length > 0;
  return {
    kolom,
    umum,
    pesan: adaKolom && umum.length === 0 ? null : pesanUntukPengguna(error),
    kodeLaporan: teksKodeLaporan(error),
  };
}

export default function FormJurnal() {
  // State biasa: server adalah sumber kebenaran, tidak ada lagi localStorage untuk jurnal.
  // Minggu 19 ada StatusKirim (diam | mengirim | tersimpan | gagal) buatan sendiri: tidak diperlukan lagi,
  // sebab useMutation sudah menyediakan isPending, error, dan isSuccess.
  const [nilai, setNilai] = useState<FormJurnalState>(NILAI_AWAL);
  const [errors, setErrors] = useState<FormJurnalErrors>({});
  const buat = useBuatJurnal();
  const navigate = useNavigate();

  // Ref untuk memindahkan fokus ke kolom pertama yang salah
  const kegiatanRef = useRef<HTMLTextAreaElement>(null);
  const hambatanRef = useRef<HTMLTextAreaElement>(null);
  const linkCommitRef = useRef<HTMLInputElement>(null);

  function fokusKolomPertama(e: FormJurnalErrors) {
    if (e.kegiatan) kegiatanRef.current?.focus();
    else if (e.hambatan) hambatanRef.current?.focus();
    else if (e.linkCommit) linkCommitRef.current?.focus();
  }

  // SATU handler untuk semua kolom: name di elemen = nama properti di state
  const ubah: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement> = (e) => {
    const { name, value } = e.target;
    setNilai((sebelumnya) => ({ ...sebelumnya, [name]: value })); // [name]: kunci dinamis
    setErrors((sebelumnya) => ({ ...sebelumnya, [name]: undefined })); // hapus error kolom yang sedang diedit
    if (buat.isSuccess) buat.reset(); // pesan "tersimpan" hilang saat mulai mengetik lagi
  };

  const submit: FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault(); // cegah browser memuat ulang halaman
    if (buat.isPending) return; // pengaman kedua selain tombol nonaktif (mis. Enter dua kali)

    const hasil = validasiFormJurnal(nilai);
    setErrors(hasil);
    if (Object.keys(hasil).length > 0) {
      fokusKolomPertama(hasil); // ada error di klien: hentikan, fokus ke kolom pertama yang salah
      return;
    }

    try {
      await buat.mutateAsync(
        {
          kegiatan: nilai.kegiatan.trim(),
          // Kolom opsional yang kosong DIHILANGKAN (undefined), bukan null: CreateJurnalRequest tidak menerima null
          hambatan: nilai.hambatan.trim() || undefined,
          linkCommit: nilai.linkCommit.trim() || undefined,
        },
        {
          // Urusan LAYAR di callback mutate(): hanya untuk pengiriman ini dan hanya bila form masih tampil.
          // Jurnal terbaru ada di halaman 1, jadi kembali ke /jurnal tanpa ?halaman. (Invalidasi data ada di useBuatJurnal.)
          onSuccess: () => navigate("/jurnal", { replace: true }),
        },
      );
      setNilai(NILAI_AWAL); // kosongkan form HANYA setelah server menyatakan sukses
      setErrors({});
    } catch (err) {
      const { kolom } = petakanError(keApiError(err));
      setErrors(kolom);
      fokusKolomPertama(kolom);
      // Isian pengguna TIDAK dikosongkan saat gagal: mereka tinggal memperbaiki
    }
  };

  const mengirim = buat.isPending;
  const galat = buat.error !== null ? petakanError(buat.error) : null; // diturunkan dari error mutation, bukan state buatan

  return (
    <form className={styles.form} onSubmit={(e) => void submit(e)} noValidate>
      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="kegiatan">
          Kegiatan hari ini
        </label>
        <textarea
          ref={kegiatanRef}
          id="kegiatan"
          name="kegiatan"
          className={styles.kontrol}
          rows={3}
          value={nilai.kegiatan}
          onChange={ubah}
          aria-invalid={errors.kegiatan ? true : undefined}
          aria-describedby={errors.kegiatan ? "kegiatan-error" : undefined}
        />
        {errors.kegiatan && (
          <p id="kegiatan-error" className={styles.error} role="alert">
            {errors.kegiatan}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="hambatan">
          Hambatan (opsional)
        </label>
        <textarea
          ref={hambatanRef}
          id="hambatan"
          name="hambatan"
          className={styles.kontrol}
          rows={2}
          value={nilai.hambatan}
          onChange={ubah}
          aria-invalid={errors.hambatan ? true : undefined}
          aria-describedby={errors.hambatan ? "hambatan-error" : undefined}
        />
        {errors.hambatan && (
          <p id="hambatan-error" className={styles.error} role="alert">
            {errors.hambatan}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="linkCommit">
          Link commit (opsional)
        </label>
        <input
          ref={linkCommitRef}
          id="linkCommit"
          name="linkCommit"
          className={styles.kontrol}
          value={nilai.linkCommit}
          onChange={ubah}
          aria-invalid={errors.linkCommit ? true : undefined}
          aria-describedby={errors.linkCommit ? "linkCommit-error" : undefined}
        />
        {errors.linkCommit && (
          <p id="linkCommit-error" className={styles.error} role="alert">
            {errors.linkCommit}
          </p>
        )}
      </div>

      {galat !== null && (galat.pesan !== null || galat.umum.length > 0) && (
        <Alert tipe="bahaya">
          {galat.pesan !== null && <p>{galat.pesan}</p>}
          {galat.umum.length > 0 && (
            <ul>
              {galat.umum.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          )}
          {galat.kodeLaporan !== null && <p>{galat.kodeLaporan}</p>}
        </Alert>
      )}
      {buat.isSuccess && <Alert tipe="sukses">Jurnal tersimpan.</Alert>}

      <div className={styles.aksi}>
        <Button type="submit" disabled={mengirim}>
          {mengirim ? "Menyimpan..." : "Simpan jurnal"}
        </Button>
      </div>
    </form>
  );
}
