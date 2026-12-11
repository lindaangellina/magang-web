import type { Arah } from "../../lib/paramJurnal";

interface KepalaUrutProps {
  label: string;
  aktif: boolean; // kolom ini yang sedang dipakai mengurutkan
  arah: Arah;
  onUrut: () => void;
}

// Sel kepala tabel yang bisa diklik. aria-sort ada di <th> (bukan di tombol) dan hanya bermakna untuk kolom aktif.
// Tombol di dalam <th> bisa difokus dan dioperasikan keyboard; panah hanya hiasan, jadi disembunyikan dari pembaca layar.
export default function KepalaUrut({ label, aktif, arah, onUrut }: KepalaUrutProps) {
  const ariaSort = aktif ? (arah === "asc" ? "ascending" : "descending") : "none";
  return (
    <th scope="col" aria-sort={ariaSort} className="px-3 py-2 text-left">
      <button
        type="button"
        onClick={onUrut}
        className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-brand focus-visible:outline-2 focus-visible:outline-brand dark:hover:text-blue-300 dark:focus-visible:outline-blue-300"
      >
        {label}
        <span aria-hidden="true">{aktif ? (arah === "asc" ? "▲" : "▼") : "↕"}</span>
      </button>
    </th>
  );
}
