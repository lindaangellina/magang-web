import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Tipe = "info" | "sukses" | "bahaya";

const GAYA_TIPE: Record<Tipe, string> = {
  info: "border-brand bg-brand-50 dark:border-blue-400 dark:bg-blue-950",
  sukses: "border-success bg-success-50 dark:border-green-500 dark:bg-green-950",
  bahaya: "border-danger bg-danger-50 dark:border-red-400 dark:bg-red-950",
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
