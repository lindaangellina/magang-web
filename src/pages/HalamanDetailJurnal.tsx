import { Link, useParams } from "react-router";
import { adalahKode } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import JurnalCard from "../components/jurnal/JurnalCard";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useJurnal } from "../hooks/jurnal";
import { bacaBilanganPositif, MAKS_ID } from "../utils/parameterUrl";
import Halaman404 from "./Halaman404";

export default function HalamanDetailJurnal() {
  const { id } = useParams<{ id: string }>(); // selalu string atau undefined
  const nomor = bacaBilanganPositif(id, MAKS_ID); // sama seperti IdParamDto di backend; null = tidak valid
  // Hook dipanggil TANPA syarat. Id tidak valid (null) membuat query memakai skipToken: tidak ada permintaan ke server.
  const query = useJurnal(nomor);

  if (nomor === null) return <Halaman404 />;

  function isiDetail() {
    switch (query.status) {
      case "pending":
        return <p role="status">Memuat jurnal...</p>;

      case "error": {
        const { error } = query;
        // Dua kegagalan ini tidak akan berubah dengan mencoba lagi, jadi tidak ada tombol "Coba lagi"
        const tidakBisaDiulang = adalahKode(error, "NOT_FOUND") || adalahKode(error, "FORBIDDEN");
        const kodeLaporan = teksKodeLaporan(error);
        return (
          <Alert tipe="bahaya">
            <p>{pesanUntukPengguna(error)}</p>
            {kodeLaporan !== null && <p>{kodeLaporan}</p>}
            {!tidakBisaDiulang && (
              <Button ukuran="sm" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            )}
          </Alert>
        );
      }

      case "success":
        return <JurnalCard jurnal={query.data} />;
    }
  }

  return (
    <section aria-label="Detail jurnal">
      <p>
        <Link to="/jurnal">&larr; Kembali ke daftar jurnal</Link>
      </p>
      {isiDetail()}
    </section>
  );
}
