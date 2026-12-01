import { Navigate } from "react-router";
import appStyles from "../App.module.css";
import { ambilTujuan } from "../auth/tujuan";
import { useAuth } from "../auth/useAuth";
import FormLogin from "../components/auth/FormLogin";
import Header from "../components/layout/Header";

export default function HalamanLogin() {
  const { auth } = useAuth();

  // Sudah login? Langsung ke tujuan, jangan tampilkan form
  if (auth.status === "masuk") {
    return <Navigate to={ambilTujuan()} replace />;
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
