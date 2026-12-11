// src/components/jurnal/JurnalSaya.tsx
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { adalahSesiBerakhir } from "../../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../../api/pesan";
import { jurnalSayaOptions, useJurnalSaya } from "../../hooks/jurnal";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import KartuSkeleton from "../ui/KartuSkeleton";
import KeadaanKosong from "../ui/KeadaanKosong";
import DaftarJurnal from "./DaftarJurnal";
import LencanaJumlahJurnal from "./LencanaJumlahJurnal";
import styles from "../../App.module.css";

interface JurnalSayaProps {
  halaman: number; // dimiliki URL (?halaman=N), bukan state komponen ini
  onUbahHalaman: (nomor: number) => void;
  onSesiBerakhir: () => void; // dipanggil saat pengguna memilih login ulang setelah sesinya tidak berlaku
}

// Pemilik query daftar. Form menulis jurnal ada di halaman sendiri (/jurnal/baru).
export default function JurnalSaya({ halaman, onUbahHalaman, onSesiBerakhir }: JurnalSayaProps) {
  const query = useJurnalSaya(halaman);
  const queryClient = useQueryClient();

  // Prefetch: diam-diam ambil halaman berikutnya saat halaman ini selesai dimuat, sehingga "Berikutnya" terasa instan.
  // Dilewati selagi yang tampil masih data lama (isPlaceholderData): meta-nya milik halaman sebelumnya, bukan halaman ini.
  const adaBerikutnya = query.data?.meta.hasNext === true && !query.isPlaceholderData;
  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(jurnalSayaOptions(halaman + 1));
    }
  }, [adaBerikutnya, halaman, queryClient]);

  // Minggu 19 ada fungsi setelahTersimpan di sini: pindah ke halaman 1 dan memuat ulang daftar. Tidak diperlukan lagi:
  //  - memuat ulang daftar: sudah invalidasi di onSuccess useBuatJurnal (Minggu 21 Rabu)
  //  - pindah ke halaman 1: sudah navigate("/jurnal") di FormJurnal lewat callback mutate()

  function renderDaftar() {
    // status: "pending" | "error" | "success" (discriminated union, sama seperti StatusPermintaan di Minggu 19)
    switch (query.status) {
      case "pending":
        // fetchStatus "paused": sedang offline, permintaan menunggu koneksi (bukan error), dan pesannya terlihat semua orang.
        // Memuat biasa: kerangka kartu (aria-hidden) ditemani pengumuman sr-only untuk pembaca layar.
        return (
          <>
            {query.fetchStatus === "paused" ? (
              <p role="status">Menunggu koneksi...</p>
            ) : (
              <p role="status" className="sr-only">
                Memuat jurnal...
              </p>
            )}
            <ul className="grid gap-3">
              <KartuSkeleton jumlah={5} />
            </ul>
          </>
        );

      case "error": {
        const kodeLaporan = teksKodeLaporan(query.error); // query.error sudah bertipe ApiError (lihat react-query.d.ts)
        return (
          <Alert tipe="bahaya">
            <p>{pesanUntukPengguna(query.error)}</p>
            {kodeLaporan !== null && <p>{kodeLaporan}</p>}
            {adalahSesiBerakhir(query.error) ? (
              <Button ukuran="sm" onClick={onSesiBerakhir}>
                Login kembali
              </Button>
            ) : (
              <Button ukuran="sm" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            )}
          </Alert>
        );
      }

      case "success": {
        const { daftar, meta } = query.data;

        // "Kosong" diputuskan di sini: permintaannya berhasil, hanya datanya tidak ada
        if (daftar.length === 0) {
          // Berhasil tetapi kosong DAN total > 0: nomor halaman di URL melewati halaman terakhir (mis. ?halaman=99)
          if (meta.total > 0) {
            return (
              <Alert tipe="info">
                <p>
                  Halaman {meta.page} tidak ada. Jurnalmu hanya sampai halaman {meta.totalPages}.
                </p>
                <Button ukuran="sm" onClick={() => onUbahHalaman(1)}>
                  Ke halaman 1
                </Button>
              </Alert>
            );
          }
          return (
            <KeadaanKosong judul="Belum ada jurnal">
              <p>Mulai dengan menulis jurnal pertamamu.</p>
              <Link to="/jurnal/baru">Tulis jurnal pertamamu</Link>
            </KeadaanKosong>
          );
        }

        return (
          <>
            {/* Pembaruan di latar belakang cukup indikator kecil: data lama tetap terbaca */}
            {query.fetchStatus === "paused" && <p role="status">Menunggu koneksi...</p>}
            {query.isFetching && <p role="status">Memperbarui...</p>}
            {/* isPlaceholderData: yang tampil masih data halaman sebelumnya, jadi dipudarkan */}
            <div aria-busy={query.isPlaceholderData} style={{ opacity: query.isPlaceholderData ? 0.6 : 1 }}>
              <DaftarJurnal jurnal={daftar} denganTautan />
            </div>
            <nav aria-label="Halaman">
              <Button
                ukuran="sm"
                variant="secondary"
                disabled={!meta.hasPrev || query.isPlaceholderData}
                onClick={() => onUbahHalaman(halaman - 1)}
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
                onClick={() => onUbahHalaman(halaman + 1)}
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
    <section aria-labelledby="judul-daftar">
      <h2 id="judul-daftar" className={styles.judulDaftar}>
        Jurnal Saya <LencanaJumlahJurnal halaman={halaman} />
      </h2>
      <p>
        <Link to="/jurnal/baru">+ Tulis jurnal baru</Link>
      </p>
      {renderDaftar()}
    </section>
  );
}
