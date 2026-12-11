import { Link } from "react-router";
import appStyles from "../App.module.css";
import JudulHalaman from "../components/layout/JudulHalaman";

export default function Halaman403() {
  return (
    <div className={appStyles.halaman}>
      <section aria-labelledby="judul-403">
        <JudulHalaman judul="Akses Ditolak" />
        <h2 id="judul-403">Akses ditolak</h2>
        <p>Kamu tidak memiliki izin untuk membuka halaman ini.</p>
        <Link to="/jurnal">Kembali ke daftar jurnal</Link>
      </section>
    </div>
  );
}
