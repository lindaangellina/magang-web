import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Variasi = "netral" | "info" | "sukses" | "bahaya";

const GAYA_VARIASI: Record<Variasi, string> = {
  netral: "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
  info: "bg-brand-50 text-brand dark:bg-blue-950 dark:text-blue-200",
  sukses: "bg-success-50 text-success-dark dark:bg-green-950 dark:text-green-200",
  bahaya: "bg-danger-50 text-danger-dark dark:bg-red-950 dark:text-red-200",
};

interface BadgeProps {
  variasi?: Variasi;
  children: ReactNode;
}

// Badge generik: tidak tahu apa-apa soal data aplikasi, hanya teks kecil berwarna
export default function Badge({ variasi = "netral", children }: BadgeProps) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", GAYA_VARIASI[variasi])}>
      {children}
    </span>
  );
}
