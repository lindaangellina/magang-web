// src/latihan/TombolIkon.tsx: bahan Latihan 5 (getByTestId lawan query berbasis peran).
// KEADAAN AWAL sengaja bermasalah: tombol hanya berisi ikon yang disembunyikan dari pembaca layar, jadi TIDAK punya nama.
export default function TombolIkon({ onHapus }: { onHapus: () => void }) {
  return (
    <button type="button" data-testid="tombol-hapus" onClick={onHapus}>
      <span aria-hidden="true">🗑</span>
      <span className="sr-only">Hapus jurnal</span>
    </button>
  );
}
