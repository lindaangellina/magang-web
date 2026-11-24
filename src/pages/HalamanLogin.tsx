import appStyles from "../App.module.css";
import type { Peserta } from "../api/types";
import FormLogin from "../components/auth/FormLogin";
import Header from "../components/layout/Header";

interface HalamanLoginProps {
  onBerhasil: (peserta: Peserta) => void;
}

export default function HalamanLogin({ onBerhasil }: HalamanLoginProps) {
  return (
    <div className={appStyles.halaman}>
      <Header judul="Jurnal Magang" namaPeserta="Silakan login" />
      <main className={appStyles.utama}>
        <section aria-labelledby="judul-login">
          <h2 id="judul-login" className={appStyles.judulDaftar}>
            Login
          </h2>
          <FormLogin onBerhasil={onBerhasil} />
        </section>
      </main>
    </div>
  );
}
