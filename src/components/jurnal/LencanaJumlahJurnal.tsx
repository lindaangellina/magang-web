import { useJurnalSaya } from "../../hooks/jurnal";
import Badge from "../ui/Badge";

// Memakai query yang SAMA dengan daftar (kunci yang sama): dua komponen, tetapi hanya SATU permintaan ke server.
export default function LencanaJumlahJurnal({ halaman }: { halaman: number }) {
  const { data } = useJurnalSaya(halaman);
  if (data === undefined) return null;
  return <Badge variasi="info">{data.meta.total} jurnal</Badge>;
}
