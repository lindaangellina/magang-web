// src/components/jurnal/JurnalSaya.tsx
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { adalahSesiBerakhir } from "../../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../../api/pesan";
import { kunciJurnal } from "../../api/kunci";
import { jurnalSayaOptions, useJurnalSaya } from "../../hooks/jurnal";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import DaftarJurnal from "./DaftarJurnal";
import FormJurnal from "./FormJurnal";
import styles from "../../App.module.css";

interface JurnalSayaProps {
  halaman: number; // dimiliki URL (?halaman=N), bukan state komponen ini
  onUbahHalaman: (nomor: number) => void;
  onSesiBerakhir: () => void; // dipanggil saat pengguna memilih login ulang setelah sesinya tidak berlaku
}

// Pemilik tunggal query: form dan daftar berbagi data lewat komponen ini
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

  function setelahTersimpan() {
    if (halaman !== 1) onUbahHalaman(1); // jurnal terbaru tampil di halaman pertama
    // Tandai semua data jurnal di cache sebagai basi: yang sedang tampil diambil ulang dari server.
    // Tanpa ini, halaman 1 yang masih "segar" (staleTime 30 detik) tampil tanpa jurnal baru. Dibahas lengkap Rabu.
    void queryClient.invalidateQueries({ queryKey: kunciJurnal.semua });
  }

  function renderDaftar() {
    // status: "pending" | "error" | "success" (discriminated union, sama seperti StatusPermintaan di Minggu 19)
    switch (query.status) {
      case "pending":
        return <p role="status">Memuat jurnal...</p>;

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
          return <p>Belum ada jurnal. Tulis jurnal pertamamu di formulir di atas!</p>;
        }

        return (
          <>
            {/* Pembaruan di latar belakang cukup indikator kecil: data lama tetap terbaca */}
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
    <>
      <section aria-labelledby="judul-form">
        <h2 id="judul-form" className={styles.judulDaftar}>
          Tambah Jurnal
        </h2>
        <FormJurnal onBerhasil={setelahTersimpan} />
      </section>

      <section aria-labelledby="judul-daftar">
        <h2 id="judul-daftar" className={styles.judulDaftar}>
          Jurnal Saya
        </h2>
        {renderDaftar()}
      </section>
    </>
  );
}
