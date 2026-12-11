import { Link, useParams } from "react-router";
import { adalahKode } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import { useAuth } from "../auth/useAuth";
import DetailJurnalMentor from "../components/jurnal/DetailJurnalMentor";
import JurnalCard from "../components/jurnal/JurnalCard";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useJurnal } from "../hooks/jurnal";
import { bacaBilanganPositif, MAKS_ID } from "../utils/parameterUrl";
import Halaman404 from "./Halaman404";
import JudulHalaman from "../components/layout/JudulHalaman";

export default function HalamanDetailJurnal() {
  const { id } = useParams<{ id: string }>(); // selalu string atau undefined
  const nomor = bacaBilanganPositif(id, MAKS_ID); // sama seperti IdParamDto di backend; null = tidak valid
  // Hook dipanggil TANPA syarat. Id tidak valid (null) membuat query memakai skipToken: tidak ada permintaan ke server.
  const query = useJurnal(nomor);
  const { auth } = useAuth();
  const adalahMentor = auth.status === "masuk" && auth.pengguna.role === "mentor"; // hanya UX: server tetap menegakkan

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
        // Mentor bisa me-review di tempat (optimistis); peserta hanya membaca
        return adalahMentor ? <DetailJurnalMentor jurnal={query.data} /> : <JurnalCard jurnal={query.data} />;
    }
  }

  return (
    <section aria-label="Detail jurnal">
      <JudulHalaman judul="Detail Jurnal" />
      <p>
        <Link to="/jurnal">&larr; Kembali ke daftar jurnal</Link>
      </p>
      {isiDetail()}
    </section>
  );
}
