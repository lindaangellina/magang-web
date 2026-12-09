import { useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { adalahKode } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import KepalaUrut from "../components/jurnal/KepalaUrut";
import StatusBadge from "../components/jurnal/StatusBadge";
import { jurnalMentorOptions, useJurnalMentor } from "../hooks/jurnal";
import { bacaParamJurnal, keFilterApi, ubahParam, type Perubahan, type SortJurnal } from "../lib/paramJurnal";
import { cn } from "../utils/cn";
import { formatTanggal } from "../utils/format";

const KOLOM_URUT: Record<SortJurnal, string> = { createdAt: "Tanggal", statusReview: "Status" };

const GAYA_ISIAN =
  "rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand";

// Hanya mentor (dijaga RuteRole). Tetap menangani FORBIDDEN dari server: penjaga di frontend bisa dilewati, server tidak.
export default function HalamanMentorJurnal() {
  // Halaman, urutan, filter, dan rentang tanggal hidup di URL, dan SELALU divalidasi: URL adalah input dari luar.
  const [params, setParams] = useSearchParams();
  const p = useMemo(() => bacaParamJurnal(params), [params]);
  // Satu-satunya pemetaan ke nama parameter API; seluruh objeknya masuk ke queryKey
  const filter = useMemo(() => keFilterApi(p), [p]);
  const query = useJurnalMentor(filter);
  const queryClient = useQueryClient();

  // Prefetch halaman berikutnya (filter dan urutan yang sama), dilewati selagi yang tampil masih data lama
  const adaBerikutnya = query.data?.meta.hasNext === true && !query.isPlaceholderData;
  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(jurnalMentorOptions({ ...filter, page: filter.page + 1 }));
    }
  }, [adaBerikutnya, filter, queryClient]);

  // setParams dengan FUNGSI memakai nilai URL terbaru (bukan yang tertangkap saat render)
  function ubah(perubahan: Perubahan, opsi: { resetHalaman?: boolean; replace?: boolean } = {}) {
    setParams((lama) => ubahParam(lama, perubahan, { resetHalaman: opsi.resetHalaman }), { replace: opsi.replace });
  }

  function keHalaman(nomor: number) {
    ubah({ halaman: nomor > 1 ? String(nomor) : undefined }); // halaman 1 = bawaan, tidak ditulis ke URL
  }

  function urutKe(kolom: SortJurnal) {
    // Klik kolom yang sedang aktif membalik arah; kolom lain mulai dari terbaru
    const arahBaru = p.urut === kolom ? (p.arah === "asc" ? "desc" : "asc") : "desc";
    ubah({ urut: kolom, arah: arahBaru }, { resetHalaman: true });
  }

  const adaFilter = p.status !== undefined || p.dari !== undefined || p.sampai !== undefined;
  // Format YYYY-MM-DD bisa dibandingkan sebagai teks
  const rentangTerbalik = p.dari !== undefined && p.sampai !== undefined && p.dari > p.sampai;

  function isi() {
    switch (query.status) {
      case "pending":
        return <p role="status">{query.fetchStatus === "paused" ? "Menunggu koneksi..." : "Memuat jurnal peserta..."}</p>;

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
                <Button ukuran="sm" onClick={() => keHalaman(1)}>
                  Ke halaman 1
                </Button>
              </Alert>
            );
          }
          return (
            <Alert tipe="info">{adaFilter ? "Tidak ada jurnal yang cocok dengan filter ini." : "Belum ada jurnal dari peserta."}</Alert>
          );
        }

        return (
          <>
            {query.fetchStatus === "paused" && <p role="status">Menunggu koneksi...</p>}
            {query.isFetching && <p role="status">Memperbarui...</p>}
            {/* isPlaceholderData: yang tampil masih data urutan, filter, atau halaman sebelumnya, jadi dipudarkan */}
            <div
              aria-busy={query.isPlaceholderData}
              className={cn("overflow-x-auto rounded-md border border-slate-200 bg-white", query.isPlaceholderData && "opacity-60")}
            >
              <table className="w-full min-w-lg text-sm">
                <caption className="sr-only">
                  Daftar jurnal peserta, diurutkan menurut {KOLOM_URUT[p.urut]} {p.arah === "asc" ? "naik" : "turun"}
                </caption>
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <KepalaUrut label="Tanggal" aktif={p.urut === "createdAt"} arah={p.arah} onUrut={() => urutKe("createdAt")} />
                    <KepalaUrut label="Status" aktif={p.urut === "statusReview"} arah={p.arah} onUrut={() => urutKe("statusReview")} />
                    <th scope="col" className="px-3 py-2 text-left font-semibold">
                      Kegiatan
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {daftar.map((j) => (
                    // key = id data (bukan indeks)
                    <tr key={j.id} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-3 py-2 whitespace-nowrap">
                        <time dateTime={j.createdAt}>{formatTanggal(j.createdAt)}</time>
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={j.statusReview} />
                      </td>
                      <td className="px-3 py-2">
                        <Link to={`/jurnal/${j.id}`}>{j.kegiatan}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label="Halaman" className="flex items-center gap-2">
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasPrev || query.isPlaceholderData}
                onClick={() => keHalaman(p.halaman - 1)}
              >
                Sebelumnya
              </Button>
              <span>
                Halaman {meta.page} dari {meta.totalPages}
              </span>
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasNext || query.isPlaceholderData}
                onClick={() => keHalaman(p.halaman + 1)}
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
    <section aria-labelledby="judul-mentor" className="grid gap-3">
      <h2 id="judul-mentor" className="text-xl font-bold">
        Panel Mentor: Jurnal Semua Peserta
      </h2>

      <div className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1">
          <label className="text-sm font-semibold" htmlFor="filter-status">
            Filter status review
          </label>
          <select
            id="filter-status"
            className={GAYA_ISIAN}
            value={p.status ?? ""}
            // Ganti filter selalu kembali ke halaman 1: halaman lama bisa tidak ada pada hasil yang baru
            onChange={(e) => ubah({ status: e.target.value }, { resetHalaman: true })}
          >
            <option value="">Semua</option>
            <option value="belum">Belum direview</option>
            <option value="sudah">Sudah direview</option>
          </select>
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-semibold" htmlFor="filter-dari">
            Dari tanggal
          </label>
          {/* replace: true, supaya mengubah tanggal tidak menambah entri riwayat untuk tiap perubahan kecil */}
          <input
            id="filter-dari"
            type="date"
            className={GAYA_ISIAN}
            value={p.dari ?? ""}
            onChange={(e) => ubah({ dari: e.target.value }, { resetHalaman: true, replace: true })}
          />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-semibold" htmlFor="filter-sampai">
            Sampai tanggal
          </label>
          <input
            id="filter-sampai"
            type="date"
            className={GAYA_ISIAN}
            value={p.sampai ?? ""}
            onChange={(e) => ubah({ sampai: e.target.value }, { resetHalaman: true, replace: true })}
          />
        </div>
        {adaFilter && (
          <Button
            variant="secondary"
            ukuran="sm"
            onClick={() => ubah({ status: undefined, dari: undefined, sampai: undefined }, { resetHalaman: true })}
          >
            Atur ulang filter
          </Button>
        )}
      </div>

      {rentangTerbalik && <Alert tipe="info">Tanggal awal setelah tanggal akhir, jadi hasilnya pasti kosong.</Alert>}
      <p className="text-sm text-slate-500">Klik kegiatan untuk membuka detail dan me-review jurnal.</p>

      {isi()}
    </section>
  );
}
