// src/utils/cn.ts: menggantikan cx.ts
import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// clsx menyaring nilai yang salah (false, null, undefined) dan menggabungkan; twMerge menyelesaikan bentrokan utilitas Tailwind.
// cn("px-4", "px-6") menghasilkan "px-6", jadi komponen bisa menerima className dari luar untuk menimpa bawaannya.
export function cn(...input: ClassValue[]): string {
  return twMerge(clsx(input));
}
