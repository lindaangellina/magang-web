import { useId, useState } from "react";
import { Link } from "react-router";
import type { Jurnal } from "../../api/types";
import type { ReviewJurnal } from "../../types/jurnal";
import { cn } from "../../utils/cn";
import { formatTanggal } from "../../utils/format";
import { urlHttpAman } from "../../utils/tautan";
import Button from "../ui/Button";
import DetailLampiran from "./DetailLampiran";
import PanelReview from "./PanelReview";
import LencanaStatus from "./LencanaStatus";
import styles from "./JurnalCard.module.css";

interface JurnalCardProps {
  jurnal: Jurnal;
  variasi?: "normal" | "padat"; // padat: hanya tanggal, status, dan kegiatan
  onHapus?: (id: number) => void; // opsional: tombol hanya muncul jika fungsinya diberikan
  onReview?: (id: number, review: ReviewJurnal) => Promise<string | null>; // hanya mode mentor; null = berhasil, teks = pesan error untuk kolom catatan
  denganTautan?: boolean; // judul kegiatan menjadi tautan ke /jurnal/:id (dimatikan di halaman detail itu sendiri)
}

export default function JurnalCard({ jurnal, variasi = "normal", onHapus, onReview, denganTautan = false }: JurnalCardProps) {
  // State LOKAL: hanya relevan untuk kartu ini, jadi tidak perlu diangkat ke App
  const [terbuka, setTerbuka] = useState(false); // detail (hambatan, lampiran)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false); // konfirmasi hapus dua langkah
  const [panelReviewTerbuka, setPanelReviewTerbuka] = useState(false);
  const [errorReview, setErrorReview] = useState<string | undefined>(undefined); // pesan dari server (mis. 422), tampil di kolom catatan
  const [mengirimReview, setMengirimReview] = useState(false);
  const idDetail = useId();
  const idPanel = useId();

  const padat = variasi === "padat";
  // Field dari API bisa undefined atau null; jadikan array kosong supaya aman dipakai
  const lampiran = jurnal.lampiran ?? [];
  // Data turunan (bukan state): tombol detail hanya perlu ada kalau ada yang bisa ditampilkan
  const adaDetail = Boolean(jurnal.hambatan) || lampiran.length > 0;
  const urlCommit = jurnal.linkCommit ? urlHttpAman(jurnal.linkCommit) : null;

  // Panel ditutup HANYA bila server menerima; kalau ditolak, panel tetap terbuka dengan pesan di kolom catatan
  async function simpanReview(review: ReviewJurnal) {
    if (onReview === undefined) return;
    setMengirimReview(true);
    setErrorReview(undefined);
    const pesan = await onReview(jurnal.id, review);
    setMengirimReview(false);
    if (pesan === null) setPanelReviewTerbuka(false);
    else setErrorReview(pesan);
  }

  return (
    <article className={cn(styles.card, padat && styles.padat)}>
      <div className={styles.atas}>
        <time className={styles.tanggal} dateTime={jurnal.createdAt}>
          {formatTanggal(jurnal.createdAt)}
        </time>
        <LencanaStatus status={jurnal.statusReview} />
      </div>
      <h3 className={cn(styles.kegiatan, "[overflow-wrap:anywhere]")}>{denganTautan ? <Link to={`/jurnal/${jurnal.id}`}>{jurnal.kegiatan}</Link> : jurnal.kegiatan}</h3>

      {!padat && (
        <>
          {/* Hasil review selalu terlihat. null, undefined, dan string kosong tidak menampilkan apa-apa */}
          {jurnal.catatanMentor && (
            <p className={styles.catatan}>
              <span className={styles.label}>Catatan mentor:</span> {jurnal.catatanMentor}
            </p>
          )}

          {adaDetail && (
            <Button variant="secondary" ukuran="sm" aria-expanded={terbuka} aria-controls={idDetail} onClick={() => setTerbuka((t) => !t)}>
              {terbuka ? "Sembunyikan detail" : "Tampilkan detail"}
            </Button>
          )}

          {adaDetail && terbuka && (
            <div id={idDetail} className={styles.detail}>
              {jurnal.hambatan && (
                <p className={styles.baris}>
                  <span className={styles.label}>Hambatan:</span> {jurnal.hambatan}
                </p>
              )}
              {lampiran.length > 0 && (
                <details className={styles.lampiran}>
                  <summary>Lampiran ({lampiran.length})</summary>
                  <DetailLampiran lampiran={lampiran} />
                </details>
              )}
            </div>
          )}

          {jurnal.linkCommit && (
            <div className={styles.bawah}>
              {urlCommit !== null ? (
                <a href={urlCommit} target="_blank" rel="noreferrer">
                  Lihat commit
                  {/* Teks tambahan hanya untuk pembaca layar: tiap tautan commit di daftar jadi berbeda tujuannya (WCAG 2.4.4) */}
                  <span className="sr-only"> untuk jurnal {jurnal.kegiatan}</span> (tab baru)
                </a>
              ) : (
                // Bukan URL http(s) yang valid (data lama): tampilkan sebagai teks, jangan jadikan tautan rusak
                <span>Commit: {jurnal.linkCommit}</span>
              )}
            </div>
          )}

          {(onHapus || onReview) && (
            <div className={styles.aksi}>
              {onReview && (
                <Button
                  variant="secondary"
                  ukuran="sm"
                  aria-expanded={panelReviewTerbuka}
                  aria-controls={idPanel}
                  aria-label={`${panelReviewTerbuka ? "Tutup review" : "Review"}: ${jurnal.kegiatan}`}
                  onClick={() => setPanelReviewTerbuka((p) => !p)}
                >
                  {panelReviewTerbuka ? "Tutup review" : "Review"}
                </Button>
              )}
              {onHapus &&
                (konfirmasiHapus ? (
                  <div className={styles.konfirmasi} role="group" aria-label={`Konfirmasi hapus: ${jurnal.kegiatan}`}>
                    <span>Yakin?</span>
                    {/* Dibungkus fungsi: dijalankan saat diklik, bukan saat render */}
                    <Button variant="danger" ukuran="sm" onClick={() => onHapus(jurnal.id)}>
                      Ya
                    </Button>
                    {/* Fokus awal di Batal: pilihan yang aman jika pengguna menekan Enter terburu-buru */}
                    <Button variant="secondary" ukuran="sm" autoFocus onClick={() => setKonfirmasiHapus(false)}>
                      Batal
                    </Button>
                  </div>
                ) : (
                  <Button variant="danger" ukuran="sm" aria-label={`Hapus: ${jurnal.kegiatan}`} onClick={() => setKonfirmasiHapus(true)}>
                    Hapus
                  </Button>
                ))}
            </div>
          )}

          {onReview && panelReviewTerbuka && (
            <PanelReview
              id={idPanel}
              jurnal={jurnal}
              onSimpan={(review) => void simpanReview(review)}
              onBatal={() => setPanelReviewTerbuka(false)}
              errorServer={errorReview}
              mengirim={mengirimReview}
              onUbah={() => setErrorReview(undefined)}
            />
          )}
        </>
      )}
    </article>
  );
}
