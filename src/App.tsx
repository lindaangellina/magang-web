import { Navigate, Route, Routes } from "react-router";
import styles from "./App.module.css";
import { useAuth } from "./auth/useAuth";
import LayoutAplikasi from "./components/layout/LayoutAplikasi";
import Halaman404 from "./pages/Halaman404";
import HalamanDetailJurnal from "./pages/HalamanDetailJurnal";
import HalamanGalatSesi from "./pages/HalamanGalatSesi";
import HalamanJurnal from "./pages/HalamanJurnal";
import HalamanLampiran from "./pages/HalamanLampiran";
import HalamanLogin from "./pages/HalamanLogin";
import HalamanMemeriksaSesi from "./pages/HalamanMemeriksaSesi";
import HalamanProfil from "./pages/HalamanProfil";

// Status login dimiliki AuthProvider (lihat src/auth). App hanya membaca dan memilih tampilan.
// Penjaga rute yang lebih rapi (tujuan semula, peran) dibuat Kamis.
export default function App() {
  const { auth } = useAuth();

  // Selama sesi belum diketahui, JANGAN memutuskan ke /login (nanti pengguna yang sudah login ikut kedip)
  if (auth.status === "memeriksa") return <HalamanMemeriksaSesi />;
  // Server bermasalah saat memeriksa: bukan "belum login"
  if (auth.status === "galat") return <HalamanGalatSesi error={auth.error} />;

  const sudahMasuk = auth.status === "masuk";

  return (
    <Routes>
      {/* Sudah login: HalamanLogin sendiri mengalihkan ke daftar jurnal */}
      <Route path="/login" element={<HalamanLogin />} />

      {/* Rute tanpa path = rute LAYOUT: membungkus rute-rute anaknya dengan header dan menu yang sama */}
      <Route element={sudahMasuk ? <LayoutAplikasi /> : <Navigate to="/login" replace />}>
        <Route index element={<Navigate to="/jurnal" replace />} />
        <Route path="jurnal" element={<HalamanJurnal />} />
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
