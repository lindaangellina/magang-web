import { Navigate, Route, Routes } from "react-router";
import styles from "./App.module.css";
import LayoutAplikasi from "./components/layout/LayoutAplikasi";
import Halaman403 from "./pages/Halaman403";
import Halaman404 from "./pages/Halaman404";
import HalamanDetailJurnal from "./pages/HalamanDetailJurnal";
import HalamanJurnal from "./pages/HalamanJurnal";
import HalamanJurnalBaru from "./pages/HalamanJurnalBaru";
import HalamanLampiran from "./pages/HalamanLampiran";
import HalamanLogin from "./pages/HalamanLogin";
import HalamanMentorJurnal from "./pages/HalamanMentorJurnal";
import HalamanProfil from "./pages/HalamanProfil";
import RutePrivat from "./routes/RutePrivat";
import RuteRole from "./routes/RuteRole";

// Status login dimiliki AuthProvider (src/auth). Penjagaan pintu ada di RutePrivat (login) dan RuteRole (peran).
export default function App() {
  return (
    <Routes>
      {/* Sudah login: HalamanLogin sendiri mengalihkan ke tujuan */}
      <Route path="/login" element={<HalamanLogin />} />
      <Route path="/403" element={<Halaman403 />} />

      {/* Semua di bawah ini butuh login */}
      <Route element={<RutePrivat />}>
        {/* Rute tanpa path = rute LAYOUT: membungkus anak-anaknya dengan header dan menu yang sama */}
        <Route element={<LayoutAplikasi />}>
          <Route index element={<Navigate to="/jurnal" replace />} />
          <Route path="jurnal" element={<HalamanJurnal />} />
          <Route path="jurnal/baru" element={<HalamanJurnalBaru />} />
          <Route path="jurnal/:id" element={<HalamanDetailJurnal />} />
          <Route path="jurnal/:id/lampiran/:nomor" element={<HalamanLampiran />} />
          <Route path="profil" element={<HalamanProfil />} />

          {/* Hanya mentor */}
          <Route element={<RuteRole peran={["mentor"]} />}>
            <Route path="mentor/jurnal" element={<HalamanMentorJurnal />} />
          </Route>
        </Route>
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
