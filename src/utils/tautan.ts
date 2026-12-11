// Mengembalikan URL hanya bila benar-benar http atau https; selain itu null.
// Data lama bisa berisi "github.com/..." (tanpa skema): sebagai href itu menjadi alamat RELATIF dan membuka halaman 404 aplikasi.
// Skema lain (javascript:, data:) juga ditolak: href dari data pengguna tidak boleh dipercaya.
export function urlHttpAman(teks: string): string | null {
  try {
    const url = new URL(teks);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}