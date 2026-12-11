interface BarisSkeletonProps {
  kolom: number;
  baris?: number;
}

// Kerangka baris tabel selagi data dimuat. aria-hidden: pembaca layar tidak boleh membacanya sebagai tabel kosong.
// Pengumuman "Memuat..." ditulis terpisah oleh halaman (role="status" sr-only). motion-reduce menghormati pengaturan sistem.
export default function BarisSkeleton({ kolom, baris = 5 }: BarisSkeletonProps) {
  return (
    <>
      {Array.from({ length: baris }, (_, i) => (
        <tr key={i} aria-hidden="true">
          {Array.from({ length: kolom }, (_, j) => (
            <td key={j} className="px-3 py-3">
              <div className="h-4 animate-pulse rounded bg-slate-200 dark:bg-slate-600 motion-reduce:animate-none" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
