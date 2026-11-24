import { useSearchParams } from "react-router";
import JurnalSaya from "../components/jurnal/JurnalSaya";
import { bacaHalaman } from "../utils/parameterUrl";

interface HalamanJurnalProps {
  onSesiBerakhir: () => void;
}

export default function HalamanJurnal({ onSesiBerakhir }: HalamanJurnalProps) {
  // Nomor halaman hidup di URL (?halaman=N): reload, tombol Back, dan tautan yang dibagikan tetap benar.
  const [params, setParams] = useSearchParams();
  const halaman = bacaHalaman(params.get("halaman")); // tidak valid menjadi 1: jangan percaya URL

  function ubahHalaman(nomor: number) {
    setParams({ halaman: String(nomor) });
  }

  return <JurnalSaya halaman={halaman} onUbahHalaman={ubahHalaman} onSesiBerakhir={onSesiBerakhir} />;
}
