import { Link } from "react-router";
import appStyles from "../App.module.css";
import FormJurnal from "../components/jurnal/FormJurnal";

// /jurnal/baru: halaman khusus menulis jurnal. Sukses: FormJurnal mengarahkan kembali ke /jurnal (daftar sudah diinvalidasi).
export default function HalamanJurnalBaru() {
  return (
    <section aria-labelledby="judul-baru">
      <p>
        <Link to="/jurnal">&larr; Kembali ke daftar jurnal</Link>
      </p>
      <h2 id="judul-baru" className={appStyles.judulDaftar}>
        Tulis Jurnal Baru
      </h2>
      <FormJurnal />
    </section>
  );
}
