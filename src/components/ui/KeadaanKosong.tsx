import type { ReactNode } from "react";

interface KeadaanKosongProps {
  judul: string;
  children?: ReactNode;
}

// "Kosong karena filter" dan "kosong karena memang belum ada" adalah DUA keadaan: pemanggil memberi judul dan ajakan yang berbeda.
export default function KeadaanKosong({ judul, children }: KeadaanKosongProps) {
  return (
    <div className="grid justify-items-center gap-2 rounded-lg border border-dashed border-slate-300 p-8 dark:border-slate-600 text-center">
      <p className="font-medium">{judul}</p>
      {children !== undefined && <div className="grid justify-items-center gap-2 text-sm text-slate-600 dark:text-slate-300">{children}</div>}
    </div>
  );
}
