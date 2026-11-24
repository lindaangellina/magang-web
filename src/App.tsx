import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import styles from "./App.module.css";
import { setAccessToken } from "./api/client";
import type { Peserta } from "./api/types";
import LayoutAplikasi from "./components/layout/LayoutAplikasi";
import Halaman404 from "./pages/Halaman404";
import HalamanDetailJurnal from "./pages/HalamanDetailJurnal";
import HalamanJurnal from "./pages/HalamanJurnal";
import HalamanLampiran from "./pages/HalamanLampiran";
import HalamanLogin from "./pages/HalamanLogin";
import HalamanProfil from "./pages/HalamanProfil";

// SEMENTARA: siapa yang login masih disimpan di state App dan tokennya hanya di memori.
// Reload membuat sesi hilang (diperbaiki Selasa sampai Rabu), dan penjaga rute yang rapi dibuat Kamis.
// Pemeriksaan "belum login, arahkan ke /login" di bawah hanya mencegah halaman rusak karena tidak ada token.
export default function App() {
  const [peserta, setPeserta] = useState<Peserta | null>(null);

  function keluar() {
    setAccessToken(null);
    setPeserta(null); // rute di bawah otomatis mengarahkan ke /login
  }

  return (
    <Routes>
      {/* Sudah login: buka /login langsung diarahkan ke daftar jurnal */}
      <Route
        path="/login"
        element={peserta === null ? <HalamanLogin onBerhasil={setPeserta} /> : <Navigate to="/jurnal" replace />}
      />

      {/* Rute tanpa path = rute LAYOUT: membungkus rute-rute anaknya dengan header dan menu yang sama */}
      <Route
        element={
          peserta === null ? <Navigate to="/login" replace /> : <LayoutAplikasi peserta={peserta} onKeluar={keluar} />
        }
      >
        <Route index element={<Navigate to="/jurnal" replace />} />
        <Route path="jurnal" element={<HalamanJurnal onSesiBerakhir={keluar} />} />
        <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
        <Route path="jurnal/:id/lampiran/:nomor" element={<HalamanLampiran />} />
        <Route path="profil" element={<HalamanProfil />} />
      </Route>

      {/* Menangkap semua alamat yang tidak cocok */}
      <Route
        path="*"
        element={
          <div className={styles.halaman}>
            <Halaman404 />
          </div>
        }
      />
    </Routes>
  );
}
