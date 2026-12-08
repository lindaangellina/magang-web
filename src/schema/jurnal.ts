// src/schema/jurnal.ts: SATU tempat untuk aturan form jurnal. Tipe form diturunkan darinya lewat z.infer.
import { z } from "zod";

function urlValid(teks: string): boolean {
  try {
    const url = new URL(teks);
    return url.protocol === "http:" || url.protocol === "https:"; // tolak javascript: dan sejenisnya
  } catch {
    return false;
  }
}

// Batas mengikuti CreateJurnalDto di backend dan CreateJurnalRequest di dokumen OpenAPI (lihat tabel Soal 6 di README)
export const skemaFormJurnal = z.object({
  kegiatan: z.string().trim().min(10, "Kegiatan minimal 10 karakter").max(2000, "Kegiatan maksimal 2000 karakter"),
  hambatan: z.string().trim().max(2000, "Hambatan maksimal 2000 karakter"),
  linkCommit: z
    .string()
    .trim()
    // Soal 6: batas 2048 ada di DTO dan OpenAPI tetapi tadinya TIDAK ada di skema ini. Sekarang disamakan.
    .max(2048, "Link commit maksimal 2048 karakter")
    .refine((nilai) => nilai === "" || urlValid(nilai), "Link commit harus berupa URL yang valid"),
});

// Tipe diturunkan DARI skema: aturan dan tipe tidak mungkin menyimpang
export type FormJurnal = z.infer<typeof skemaFormJurnal>;
