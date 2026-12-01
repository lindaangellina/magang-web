// src/auth/tujuan.ts
// Tujuan setelah login: halaman yang tadi diminta pengguna (dikirim RutePrivat lewat state router), bila aman.
// State router bertipe any, jadi diperlakukan sebagai input tak tepercaya: diperiksa dengan type narrowing.
export function ambilTujuan(state: unknown, bawaan: string = "/jurnal"): string {
  if (typeof state !== "object" || state === null || !("dari" in state)) return bawaan;

  const { dari } = state;
  if (typeof dari !== "string") return bawaan;

  // HANYA path internal (open redirect). Tolak: alamat lengkap (https://...), protocol-relative (//evil.com),
  // trik backslash (/\evil.com), dan /login (hindari lingkaran).
  if (!dari.startsWith("/") || dari.startsWith("//") || dari.startsWith("/\\") || dari.startsWith("/login")) {
    return bawaan;
  }

   // Tambahan: karakter kontrol (tab, newline) dibuang browser saat membaca URL, sehingga "/\t/evil.com" bisa menjadi "//evil.com".
  for (const huruf of dari) {
    const kode = huruf.charCodeAt(0);
    if (kode <= 0x1f || kode === 0x7f) return bawaan;
  }

  return dari;
}
