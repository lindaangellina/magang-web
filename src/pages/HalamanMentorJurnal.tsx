import { useSearchParams } from "react-router";
import { adalahKode } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import appStyles from "../App.module.css";
import DaftarJurnal from "../components/jurnal/DaftarJurnal";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useJurnalMentor } from "../hooks/useJurnalMentor";
import { bacaHalaman } from "../utils/parameterUrl";

// Hanya mentor (dijaga RuteRole). Tetap menangani FORBIDDEN dari server: penjaga di frontend bisa dilewati, server tidak.
export default function HalamanMentorJurnal() {
  const [params, setParams] = useSearchParams();
  const halaman = bacaHalaman(params.get("halaman"));
  const { hasil, muatUlang } = useJurnalMentor(halaman);

  function isi() {
    switch (hasil.status) {
      case "memuat":
        return <p role="status">Memuat jurnal peserta...</p>;

      case "gagal": {
        const { error } = hasil;
        const kodeLaporan = teksKodeLaporan(error);
        return (
          <Alert tipe="bahaya">
            <p>{pesanUntukPengguna(error)}</p>
            {kodeLaporan !== null && <p>{kodeLaporan}</p>}
            {/* FORBIDDEN tidak akan berubah dengan mencoba lagi */}
            {!adalahKode(error, "FORBIDDEN") && (
              <Button ukuran="sm" onClick={muatUlang}>
                Coba lagi
              </Button>
            )}
          </Alert>
        );
      }

      case "berhasil": {
        const { daftar, meta } = hasil.data;
        return (
          <>
            <DaftarJurnal jurnal={daftar} denganTautan pesanKosong="Belum ada jurnal dari peserta." />
            <nav aria-label="Halaman">
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasPrev}
                onClick={() => setParams({ halaman: String(halaman - 1) })}
              >
                Sebelumnya
              </Button>
              <span>
                {" "}
                Halaman {meta.page} dari {meta.totalPages}{" "}
              </span>
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasNext}
                onClick={() => setParams({ halaman: String(halaman + 1) })}
              >
                Berikutnya
              </Button>
            </nav>
          </>
        );
      }
    }
  }

  return (
    <section aria-labelledby="judul-mentor">
      <h2 id="judul-mentor" className={appStyles.judulDaftar}>
        Panel Mentor: Jurnal Semua Peserta
      </h2>
      {isi()}
    </section>
  );
}
