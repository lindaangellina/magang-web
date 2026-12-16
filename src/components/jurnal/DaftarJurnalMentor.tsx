import { Link } from "react-router";
import type { Jurnal } from "../../api/types";
import type { Arah, SortJurnal } from "../../lib/paramJurnal";
import { formatTanggal } from "../../utils/format";
import BarisSkeleton from "../ui/BarisSkeleton";
import KartuSkeleton from "../ui/KartuSkeleton";
import KepalaUrut from "./KepalaUrut";
import LencanaStatus from "./LencanaStatus";

const NAMA_KOLOM: Record<SortJurnal, string> = { createdAt: "Tanggal", statusReview: "Status" };

interface DaftarJurnalMentorProps {
  jurnal: readonly Jurnal[] | null; // null = sedang memuat: tampilkan kerangka
  urut: SortJurnal;
  arah: Arah;
  onUrut: (kolom: SortJurnal) => void;
}

// Jurnal dibaca per baris (bukan dibandingkan antar-baris), jadi: TABEL di md ke atas, KARTU di bawahnya.
// "hidden" berarti display: none, sehingga hanya SATU tampilan yang ada di pohon aksesibilitas (tidak dibacakan dua kali).
export default function DaftarJurnalMentor({ jurnal, urut, arah, onUrut }: DaftarJurnalMentorProps) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-md border border-slate-200 bg-white md:block dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <caption className="sr-only">
            Daftar jurnal peserta, diurutkan menurut {NAMA_KOLOM[urut]} {arah === "asc" ? "naik" : "turun"}
          </caption>
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
            <tr>
              <KepalaUrut label="Tanggal" aktif={urut === "createdAt"} arah={arah} onUrut={() => onUrut("createdAt")} />
              <KepalaUrut label="Status" aktif={urut === "statusReview"} arah={arah} onUrut={() => onUrut("statusReview")} />
              <th scope="col" className="px-3 py-2 text-left font-semibold">
                Kegiatan
              </th>
            </tr>
          </thead>
          <tbody>
            {jurnal === null ? (
              <BarisSkeleton kolom={3} />
            ) : (
              jurnal.map((j) => (
                // key = id data (bukan indeks)
                <tr key={j.id} className="border-b border-slate-100 last:border-b-0 dark:border-slate-700">
                  <td className="px-3 py-2 whitespace-nowrap">
                    <time dateTime={j.createdAt}>{formatTanggal(j.createdAt)}</time>
                  </td>
                  <td className="px-3 py-2">
                    <LencanaStatus status={j.statusReview} />
                  </td>
                  <td className="px-3 py-2">
                    <Link to={`/jurnal/${j.id}`} className="[overflow-wrap:anywhere]">
                      {j.kegiatan}
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-3 md:hidden">
        {jurnal === null ? (
          <KartuSkeleton jumlah={5} />
        ) : (
          jurnal.map((j) => (
            <li key={j.id} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <Link to={`/jurnal/${j.id}`} className="font-medium [overflow-wrap:anywhere]">
                {j.kegiatan}
              </Link>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                <time dateTime={j.createdAt}>{formatTanggal(j.createdAt)}</time>
              </p>
              <LencanaStatus status={j.statusReview} className="mt-2" />
            </li>
          ))
        )}
      </ul>
    </>
  );
}
