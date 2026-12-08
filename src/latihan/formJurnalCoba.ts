// SOAL 1: bukti bahwa tipe form diturunkan dari skema.
// Percobaan: buka src/schema/jurnal.ts, tambahkan satu kolom ke skemaFormJurnal, misalnya
//   tag: z.string(),
// Compiler langsung memprotes di bawah ini ("Property 'tag' is missing"), tanpa mengubah tipe apa pun secara manual.
// Setelah dicoba, hapus kolom 'tag' dari skema lagi.
import type { FormJurnal } from "../schema/jurnal";

export const contohNilai: FormJurnal = {
  kegiatan: "Belajar React Hook Form dan Zod",
  hambatan: "",
  linkCommit: "",
};
