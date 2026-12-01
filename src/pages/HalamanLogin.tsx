import { Navigate, useLocation } from "react-router";
import appStyles from "../App.module.css";
import { ambilTujuan } from "../auth/tujuan";
import { useAuth } from "../auth/useAuth";
import FormLogin from "../components/auth/FormLogin";
import Header from "../components/layout/Header";
import HalamanMemeriksaSesi from "./HalamanMemeriksaSesi";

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
      <Header judul="Jurnal Magang" namaPeserta="Silakan login" />
      <main className={appStyles.utama}>
        <section aria-labelledby="judul-login">
          <h2 id="judul-login" className={appStyles.judulDaftar}>
            Login
          </h2>
          <FormLogin />
        </section>
      </main>
    </div>
  );
}
