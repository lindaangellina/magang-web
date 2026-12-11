import type { ComponentPropsWithoutRef } from "react";
import { cn } from "../../utils/cn";

type Variant = "primary" | "secondary" | "danger";
type Ukuran = "sm" | "md";

// Nama kelas ditulis LENGKAP (bukan dirakit dari string): Tailwind memindai kode sebagai teks biasa.
// Record memaksa TypeScript meminta gaya untuk setiap varian baru.
const GAYA_VARIANT: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary:
    "border border-brand bg-white text-brand hover:bg-brand-50 dark:border-blue-300 dark:bg-slate-800 dark:text-blue-300 dark:hover:bg-slate-700",
  danger: "bg-danger text-white hover:bg-danger-dark",
};

const GAYA_UKURAN: Record<Ukuran, string> = {
  md: "px-4 py-2",
  sm: "px-2.5 py-1 text-sm",
};

// Mewarisi SEMUA atribut tombol bawaan (onClick, disabled, type, dst) + varian milik kita
type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: Variant;
  ukuran?: Ukuran;
};

export default function Button({ variant = "primary", ukuran = "md", className, children, ...rest }: ButtonProps) {
  return (
    <button
      type="button" // bawaan aman: tidak otomatis men-submit form
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-md font-semibold",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:focus-visible:outline-blue-300",
        "disabled:cursor-not-allowed disabled:opacity-50",
        GAYA_VARIANT[variant],
        GAYA_UKURAN[ukuran],
        className, // terakhir: pemakai boleh menimpa (twMerge menyelesaikan bentrokan)
      )}
      {...rest} // rest di akhir: pemakai boleh menimpa (mis. type="submit")
    >
      {children}
    </button>
  );
}
