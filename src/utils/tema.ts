// src/utils/tema.ts
// Pilihan tema disimpan di localStorage sebagai JSON (string "terang" | "gelap" | "sistem").
// Skrip kecil di index.html membaca kunci yang SAMA sebelum React berjalan (supaya tidak ada kilatan putih),
// jadi nama kunci dan format penyimpanannya tidak boleh diubah sepihak di salah satu tempat.
export type Tema = "terang" | "gelap" | "sistem";

export const adalahTema = (nilai: unknown): nilai is Tema => nilai === "terang" || nilai === "gelap" || nilai === "sistem";

const KUNCI = "tema";

// localStorage bisa melempar error (mode privat, penyimpanan penuh, diblokir) atau berisi nilai rusak: selalu ada cadangan.
export function bacaTema(): Tema {
  try {
    const mentah = localStorage.getItem(KUNCI);
    const nilai: unknown = mentah === null ? null : JSON.parse(mentah);
    return adalahTema(nilai) ? nilai : "sistem";
  } catch {
    return "sistem";
  }
}

export function simpanTema(tema: Tema): void {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(tema));
  } catch {
    // Gagal menyimpan bukan alasan merusak halaman: tema tetap berlaku sampai halaman ditutup
  }
}

// Fungsi murni: apakah tampilan harus gelap, diberi pilihan pengguna dan pengaturan sistem
export function adalahGelap(tema: Tema, sistemGelap: boolean): boolean {
  return tema === "gelap" || (tema === "sistem" && sistemGelap);
}
