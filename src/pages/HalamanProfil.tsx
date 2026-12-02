import { adalahKode } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import type { Peserta } from "../api/types";
import appStyles from "../App.module.css";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useProfilSaya } from "../hooks/useProfilSaya";
import styles from "./HalamanProfil.module.css";

const NAMA_PERAN: Record<Peserta["role"], string> = { peserta: "Peserta", mentor: "Mentor" };
const NAMA_STATUS: Record<Peserta["status"], string> = { aktif: "Aktif", berhenti: "Berhenti", lulus: "Lulus" };

// Data dari GET /me (bukan salinan di memori), dengan tiga keadaan seperti halaman data lain: memuat, gagal, berhasil.
export default function HalamanProfil() {
  const { hasil, muatUlang } = useProfilSaya();

  function isi() {
    switch (hasil.status) {
      case "memuat":
        return <p role="status">Memuat profil...</p>;

      case "gagal": {
        const kodeLaporan = teksKodeLaporan(hasil.error);
        return (
          <Alert tipe="bahaya">
            <p>{pesanUntukPengguna(hasil.error)}</p>
            {kodeLaporan !== null && <p>{kodeLaporan}</p>}
            {!adalahKode(hasil.error, "FORBIDDEN") && (
              <Button ukuran="sm" onClick={muatUlang}>
                Coba lagi
              </Button>
            )}
          </Alert>
        );
      }

      case "berhasil": {
        const p = hasil.data;
        return (
          <dl className={styles.daftar}>
            <dt>Nama</dt>
            <dd>{p.nama}</dd>
            <dt>Sekolah</dt>
            <dd>{p.sekolah}</dd>
            <dt>Email</dt>
            <dd>{p.email}</dd>
            <dt>Telepon</dt>
            <dd>{p.telepon ? p.telepon : "Belum diisi"}</dd>
            <dt>Fase</dt>
            <dd>{p.fase}</dd>
            <dt>Status</dt>
            <dd>{NAMA_STATUS[p.status]}</dd>
            <dt>Role</dt>
            <dd>{NAMA_PERAN[p.role]}</dd>
          </dl>
        );
      }
    }
  }

  return (
    <section aria-labelledby="judul-profil">
      <h2 id="judul-profil" className={appStyles.judulDaftar}>
        Profil
      </h2>
      {isi()}
    </section>
  );
}
