import { NavLink, Outlet } from "react-router";
import appStyles from "../../App.module.css";
import { useAuth } from "../../auth/useAuth";
import { cn } from "../../utils/cn";
import Button from "../ui/Button";
import Header from "./Header";
import styles from "./LayoutAplikasi.module.css";

// Rute LAYOUT: membungkus semua halaman yang butuh header dan menu yang sama.
// Identitas pengguna dibaca langsung dari AuthContext: tidak ada lagi prop yang dioper berlapis-lapis.
export default function LayoutAplikasi() {
  const { auth, keluar } = useAuth();

  // Hanya dirender saat sudah masuk; guard ini menyempitkan tipe dan menutup jeda sesaat setelah keluar
  if (auth.status !== "masuk") return null;

  return (
    <div className={appStyles.halaman}>
      <Header judul="Jurnal Magang" namaPeserta={auth.pengguna.nama} />
      <nav aria-label="Utama" className={styles.nav}>
        {/* NavLink: seperti Link, tetapi tahu apakah rutenya sedang aktif. Tidak memuat ulang halaman. */}
        <NavLink to="/jurnal" className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}>
          Jurnal
        </NavLink>
        <NavLink to="/profil" className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}>
          Profil
        </NavLink>
        {/* Hanya menu: mentor yang mengetik alamatnya sendiri tetap diperiksa RuteRole dan, yang utama, server */}
        {auth.pengguna.role === "mentor" && (
          <NavLink to="/mentor/jurnal" className={({ isActive }) => cn(styles.tautan, isActive && styles.aktif)}>
            Panel Mentor
          </NavLink>
        )}
        <span className={styles.spasi} />
        <Button variant="secondary" ukuran="sm" onClick={() => void keluar()}>
          Keluar
        </Button>
      </nav>
      <main className={appStyles.utama}>
        <Outlet /> {/* tempat halaman anak ditampilkan */}
      </main>
    </div>
  );
}
