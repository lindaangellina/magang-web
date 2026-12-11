import { Link, useParams } from "react-router";
import { bacaBilanganPositif, MAKS_ID } from "../utils/parameterUrl";
import Halaman404 from "./Halaman404";
import JudulHalaman from "../components/layout/JudulHalaman";

// Rute dengan dua parameter: /jurnal/:id/lampiran/:nomor (kerangka: hanya menampilkan nilainya)
export default function HalamanLampiran() {
  const { id, nomor } = useParams<{ id: string; nomor: string }>();
  const idJurnal = bacaBilanganPositif(id, MAKS_ID);
  const nomorLampiran = bacaBilanganPositif(nomor, MAKS_ID); // KEDUANYA divalidasi
  if (idJurnal === null || nomorLampiran === null) return <Halaman404 />;

  return (
    <section aria-label="Lampiran jurnal">
      <JudulHalaman judul="Lampiran Jurnal" />
      <p>
        <Link to={`/jurnal/${idJurnal}`}>&larr; Kembali ke jurnal {idJurnal}</Link>
      </p>
      <p>
        Jurnal nomor {idJurnal}, lampiran nomor {nomorLampiran}.
      </p>
    </section>
  );
}
