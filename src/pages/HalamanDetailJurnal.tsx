import { Link, useParams } from "react-router";
import { adalahKode } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import JurnalCard from "../components/jurnal/JurnalCard";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useJurnal } from "../hooks/useJurnal";
import { bacaBilanganPositif, MAKS_ID } from "../utils/parameterUrl";
import Halaman404 from "./Halaman404";

// Pemisah dua komponen: id harus divalidasi SEBELUM hook dipanggil, dan hook tidak boleh dipanggil bersyarat.
export default function HalamanDetailJurnal() {
  const { id } = useParams<{ id: string }>(); // selalu string atau undefined
  const nomor = bacaBilanganPositif(id, MAKS_ID); // sama seperti IdParamDto di backend
  if (nomor === null) return <Halaman404 />;
  return <DetailJurnal id={nomor} />;
}

function DetailJurnal({ id }: { id: number }) {
  const { hasil, muatUlang } = useJurnal(id);

  function isiDetail() {
    switch (hasil.status) {
      case "memuat":
        return <p role="status">Memuat jurnal...</p>;

      case "gagal": {
        const { error } = hasil;
        // Dua kegagalan ini tidak akan berubah dengan mencoba lagi, jadi tidak ada tombol "Coba lagi"
        const tidakBisaDiulang = adalahKode(error, "NOT_FOUND") || adalahKode(error, "FORBIDDEN");
        const kodeLaporan = teksKodeLaporan(error);
        return (
          <Alert tipe="bahaya">
            <p>{pesanUntukPengguna(error)}</p>
            {kodeLaporan !== null && <p>{kodeLaporan}</p>}
            {!tidakBisaDiulang && (
              <Button ukuran="sm" onClick={muatUlang}>
                Coba lagi
              </Button>
            )}
          </Alert>
        );
      }

      case "berhasil":
        return <JurnalCard jurnal={hasil.data} />;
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
