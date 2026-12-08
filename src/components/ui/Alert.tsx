import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Tipe = "info" | "sukses" | "bahaya";

const GAYA_TIPE: Record<Tipe, string> = {
  info: "border-brand bg-brand-50",
  sukses: "border-success bg-success-50",
  bahaya: "border-danger bg-danger-50",
};

interface AlertProps {
  tipe: Tipe;
  children: ReactNode;
}

export default function Alert({ tipe, children }: AlertProps) {
  return (
    <div role={tipe === "bahaya" ? "alert" : "status"} className={cn("my-2 rounded-md border px-4 py-3", GAYA_TIPE[tipe])}>
      {children}
    </div>
  );
}
