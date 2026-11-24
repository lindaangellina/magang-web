import { NavLink, Outlet } from "react-router";
import type { Peserta } from "../../api/types";
import appStyles from "../../App.module.css";
import { cx } from "../../utils/cx";
import Button from "../ui/Button";
import Header from "./Header";
import styles from "./LayoutAplikasi.module.css";

interface LayoutAplikasiProps {
  peserta: Peserta;
  onKeluar: () => void;
}

// Rute LAYOUT: membungkus semua halaman yang butuh header dan menu yang sama.
export default function LayoutAplikasi({ peserta, onKeluar }: LayoutAplikasiProps) {
  return (
    <div className={appStyles.halaman}>
      <Header judul="Jurnal Magang" namaPeserta={peserta.nama} />
      <nav aria-label="Utama" className={styles.nav}>
        {/* NavLink: seperti Link, tetapi tahu apakah rutenya sedang aktif. Tidak memuat ulang halaman. */}
        <NavLink to="/jurnal" className={({ isActive }) => cx(styles.tautan, isActive && styles.aktif)}>
          Jurnal
        </NavLink>
        <NavLink to="/profil" className={({ isActive }) => cx(styles.tautan, isActive && styles.aktif)}>
          Profil
        </NavLink>
        <span className={styles.spasi} />
        <Button variant="secondary" ukuran="sm" onClick={onKeluar}>
          Keluar
        </Button>
      </nav>
      <main className={appStyles.utama}>
        <Outlet /> {/* tempat halaman anak ditampilkan */}
      </main>
    </div>
  );
}