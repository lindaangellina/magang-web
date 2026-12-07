import { keApiError } from "../../api/errors";
import type { Jurnal } from "../../api/types";
import { useReviewDetailOptimistis } from "../../hooks/jurnal";
import type { ReviewJurnal } from "../../types/jurnal";
import { keBodyReview, pesanErrorReview } from "../../utils/review";
import JurnalCard from "./JurnalCard";

// Detail jurnal untuk mentor: bisa me-review di tempat dengan pembaruan OPTIMISTIS.
// Komponen terpisah karena hook mutation butuh id yang pasti ada (jurnal sudah berhasil dimuat).
export default function DetailJurnalMentor({ jurnal }: { jurnal: Jurnal }) {
  const review = useReviewDetailOptimistis(jurnal.id);

  // null = berhasil; teks = pesan untuk kolom catatan (kontrak yang sama dengan panel di daftar mentor)
  async function simpan(_id: number, hasil: ReviewJurnal): Promise<string | null> {
    try {
      await review.mutateAsync(keBodyReview(hasil));
      return null;
    } catch (err) {
      return pesanErrorReview(keApiError(err)); // cache sudah dikembalikan oleh onError di hook
    }
  }

  return <JurnalCard jurnal={jurnal} onReview={simpan} />;
}
