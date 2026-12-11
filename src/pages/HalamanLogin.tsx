import { Navigate, useLocation } from "react-router";
import appStyles from "../App.module.css";
import { ambilTujuan } from "../auth/tujuan";
import { useAuth } from "../auth/useAuth";
import FormLogin from "../components/auth/FormLogin";
import Header from "../components/layout/Header";
import Alert from "../components/ui/Alert";
import HalamanMemeriksaSesi from "./HalamanMemeriksaSesi";
import JudulHalaman from "../components/layout/JudulHalaman";

export default function HalamanLogin() {
  const { auth } = useAuth();
  const lokasi = useLocation();

  // Belum tahu ada sesi atau tidak: jangan tampilkan form dulu (pengguna yang sudah login akan melihat form berkedip)
  if (auth.status === "memeriksa") return <HalamanMemeriksaSesi />;

  // Sudah login? Langsung ke tujuan semula (dari RutePrivat) atau /jurnal, jangan tampilkan form
  if (auth.status === "masuk") {
    return <Navigate to={ambilTujuan(lokasi.state)} replace />;
  }

  return (
    <div className={appStyles.halaman}>
      <JudulHalaman judul="Masuk" />
      <Header judul="Jurnal Magang" namaPeserta="Silakan login" />
      <main className={appStyles.utama}>
        <section aria-labelledby="judul-login">
          <h2 id="judul-login" className={appStyles.judulDaftar}>
            Login
          </h2>
          {/* Hanya saat sesi berakhir di tengah pemakaian (penyegaran gagal 401), bukan saat pengguna menekan Keluar */}
          {auth.status === "keluar" && auth.alasan === "sesi-berakhir" && (
            <Alert tipe="info">Sesimu berakhir, silakan login kembali.</Alert>
          )}
          <FormLogin />
        </section>
      </main>
    </div>
  );
}
