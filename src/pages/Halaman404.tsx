import { Link } from "react-router";
import JudulHalaman from "../components/layout/JudulHalaman";

export default function Halaman404() {
  return (
    <section aria-labelledby="judul-404">
      <JudulHalaman judul="Halaman Tidak Ditemukan" />
      <h2 id="judul-404">Halaman tidak ditemukan</h2>
      <p>Alamat yang kamu buka tidak ada, atau datanya tidak valid.</p>
      <Link to="/jurnal">Kembali ke daftar jurnal</Link>
    </section>
  );
}
