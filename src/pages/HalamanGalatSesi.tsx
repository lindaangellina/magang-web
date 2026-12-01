import appStyles from "../App.module.css";
import type { ApiError } from "../api/errors";
import { pesanUntukPengguna, teksKodeLaporan } from "../api/pesan";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";

interface HalamanGalatSesiProps {
  error: ApiError;
}

// Server tidak bisa dihubungi saat memeriksa sesi. Ini BUKAN berarti pengguna belum login,
// jadi kita tidak memaksa logout dan tidak memunculkan form login: cukup minta coba lagi.
export default function HalamanGalatSesi({ error }: HalamanGalatSesiProps) {
  const kodeLaporan = teksKodeLaporan(error);
  return (
    <div className={appStyles.halaman}>
      <main className={appStyles.utama}>
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(error)}</p>
          {kodeLaporan !== null && <p>{kodeLaporan}</p>}
          <Button ukuran="sm" onClick={() => window.location.reload()}>
            Muat ulang
          </Button>
        </Alert>
      </main>
    </div>
  );
}
