import { useSearchParams } from "react-router";
import { useAuth } from "../auth/useAuth";
import JurnalSaya from "../components/jurnal/JurnalSaya";
import { bacaHalaman } from "../utils/parameterUrl";
import JudulHalaman from "../components/layout/JudulHalaman";

export default function HalamanJurnal() {
  const { keluar } = useAuth();
  // Nomor halaman hidup di URL (?halaman=N): reload, tombol Back, dan tautan yang dibagikan tetap benar.
  const [params, setParams] = useSearchParams();
  const halaman = bacaHalaman(params.get("halaman")); // tidak valid menjadi 1: jangan percaya URL

  function ubahHalaman(nomor: number) {
    setParams({ halaman: String(nomor) });
  }

  return (
    <>
      <JudulHalaman judul="Jurnal Saya" />
      <JurnalSaya halaman={halaman} onUbahHalaman={ubahHalaman} onSesiBerakhir={() => void keluar()} />
    </>
  );
}
