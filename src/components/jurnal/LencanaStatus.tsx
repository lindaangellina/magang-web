import type { StatusReview } from "../../api/types";
import { GAYA_STATUS } from "../../lib/statusReview";
import { cn } from "../../utils/cn";

interface LencanaStatusProps {
  status: StatusReview;
  className?: string;
}

// Menggantikan StatusBadge. Teksnya selalu ada, jadi tetap terbaca oleh pembaca layar, pengguna buta warna, dan layar monokrom.
export default function LencanaStatus({ status, className }: LencanaStatusProps) {
  const gaya = GAYA_STATUS[status];
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-medium", gaya.kelas, className)}>
      {gaya.teks}
    </span>
  );
}
