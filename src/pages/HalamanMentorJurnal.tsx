import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { reviewJurnal } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";
import { adalahKode, keApiError } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import appStyles from "../App.module.css";
import DaftarJurnal from "../components/jurnal/DaftarJurnal";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import formStyles from "../components/ui/Form.module.css";
import { useJurnalMentor } from "../hooks/jurnal";
import type { FilterStatus, ReviewJurnal } from "../types/jurnal";
import { detailKeErrorsReview } from "../utils/detailError";
import { bacaFilterStatus, bacaHalaman } from "../utils/parameterUrl";

const PILIHAN_FILTER: readonly { nilai: FilterStatus; teks: string }[] = [
  { nilai: "semua", teks: "Semua" },
  { nilai: "belum", teks: "Belum direview" },
  { nilai: "sudah", teks: "Sudah direview" },
];

// Hanya mentor (dijaga RuteRole). Tetap menangani FORBIDDEN dari server: penjaga di frontend bisa dilewati, server tidak.
export default function HalamanMentorJurnal() {
  // Halaman dan filter hidup di URL (?halaman=2&status=belum) dan SELALU divalidasi: URL adalah input dari luar.
  const [params, setParams] = useSearchParams();
  const halaman = bacaHalaman(params.get("halaman"));
  const status = bacaFilterStatus(params.get("status"));
  // Halaman DAN filter masuk ke queryKey: semua yang memengaruhi hasil harus ada di kunci
  const query = useJurnalMentor({ halaman, status });
  const queryClient = useQueryClient();

  // Nilai bawaan (halaman 1, semua) tidak ditulis ke URL supaya alamatnya tetap bersih
  function aturUrl(halamanBaru: number, statusBaru: FilterStatus) {
    const baru: Record<string, string> = {};
    if (statusBaru !== "semua") baru.status = statusBaru;
    if (halamanBaru > 1) baru.halaman = String(halamanBaru);
    setParams(baru);
  }

  // Dipanggil kartu saat mentor menyimpan review. Mengembalikan null bila berhasil, atau pesan untuk kolom catatan.
  async function simpanReview(id: number, review: ReviewJurnal): Promise<string | null> {
    try {
      await reviewJurnal(id, review.status, review.catatanMentor);
      // Tandai data jurnal di cache basi: daftar dimuat ulang dari server (jurnal yang tidak cocok dengan filter hilang sendiri)
      void queryClient.invalidateQueries({ queryKey: kunciJurnal.semua });
      return null;
    } catch (err) {
      const error = keApiError(err);
      if (adalahKode(error, "VALIDATION_ERROR")) {
        const { kolom, umum } = detailKeErrorsReview(error.detail);
        return kolom.catatan ?? umum[0] ?? pesanUntukPengguna(error); // 422 untuk "catatan" tampil di kolom catatan
      }
      return pesanUntukPengguna(error);
    }
  }

  function isi() {
    switch (query.status) {
      case "pending":
        return <p role="status">Memuat jurnal peserta...</p>;

      case "error": {
        const { error } = query;
        const kodeLaporan = teksKodeLaporan(error);
        return (
          <Alert tipe="bahaya">
            <p>{pesanUntukPengguna(error)}</p>
            {kodeLaporan !== null && <p>{kodeLaporan}</p>}
            {/* FORBIDDEN tidak akan berubah dengan mencoba lagi */}
            {!adalahKode(error, "FORBIDDEN") && (
              <Button ukuran="sm" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            )}
          </Alert>
        );
      }

      case "success": {
        const { daftar, meta } = query.data;

        if (daftar.length === 0) {
          // Berhasil tetapi kosong DAN total > 0: nomor halaman di URL melewati halaman terakhir (mis. ?halaman=99)
          if (meta.total > 0) {
            return (
              <Alert tipe="info">
                <p>
                  Halaman {meta.page} tidak ada. Hasilnya hanya sampai halaman {meta.totalPages}.
                </p>
                <Button ukuran="sm" onClick={() => aturUrl(1, status)}>
                  Ke halaman 1
                </Button>
              </Alert>
            );
          }
          return (
            <Alert tipe="info">
              {status === "semua" ? "Belum ada jurnal dari peserta." : "Tidak ada jurnal dengan status ini."}
            </Alert>
          );
        }

        return (
          <>
            {/* isPlaceholderData: yang tampil masih data filter atau halaman sebelumnya, jadi dipudarkan */}
            <div aria-busy={query.isPlaceholderData} style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }}>
              <DaftarJurnal jurnal={daftar} denganTautan onReview={simpanReview} />
            </div>
            <nav aria-label="Halaman">
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasPrev || query.isPlaceholderData}
                onClick={() => aturUrl(halaman - 1, status)}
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
                disabled={!meta.hasNext || query.isPlaceholderData}
                onClick={() => aturUrl(halaman + 1, status)}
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

      <div className={appStyles.kontrol}>
        <div className={formStyles.kolom}>
          <label className={formStyles.label} htmlFor="filter-status">
            Filter status review
          </label>
          <select
            id="filter-status"
            className={formStyles.kontrol}
            value={status}
            // Ganti filter selalu kembali ke halaman 1: halaman lama bisa tidak ada pada hasil yang baru
            onChange={(e) => aturUrl(1, bacaFilterStatus(e.target.value))}
          >
            {PILIHAN_FILTER.map((p) => (
              <option key={p.nilai} value={p.nilai}>
                {p.teks}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isi()}
    </section>
  );
}
