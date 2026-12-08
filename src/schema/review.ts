// src/schema/review.ts: aturan yang sama dengan ReviewJurnalDto di backend
import { z } from "zod";

export const skemaFormReview = z
  .object({
    statusReview: z.enum(["belum", "sudah"]),
    catatan: z.string().trim().max(2000, "Catatan maksimal 2000 karakter"),
  })
  .superRefine((nilai, ctx) => {
    // Validasi antar-kolom: catatan WAJIB saat status "sudah"
    if (nilai.statusReview === "sudah" && nilai.catatan.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["catatan"],
        message: "Catatan wajib diisi (minimal 5 karakter) saat jurnal ditandai sudah direview",
      });
    }
  });

export type FormReview = z.infer<typeof skemaFormReview>;
