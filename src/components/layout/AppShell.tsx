import { useId, useState } from "react";
import type { ReactNode } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../../auth/useAuth";
import { cn } from "../../utils/cn";
import Button from "../ui/Button";
import PilihTema from "./PilihTema";

// Menu ditulis sebagai data: satu tempat untuk mengubah, dan komponen tinggal memetakannya
const MENU_PESERTA = [
  { ke: "/jurnal", label: "Jurnal" },
  { ke: "/profil", label: "Profil" },
] as const;
const MENU_MENTOR = { ke: "/mentor/jurnal", label: "Panel Mentor" } as const;

// Kerangka halaman untuk semua rute yang butuh login. MOBILE-FIRST: kelas tanpa awalan = ponsel,
// md: menambahkan perubahan untuk layar >= 768px.
export default function AppShell({ children }: { children: ReactNode }) {
  const [terbuka, setTerbuka] = useState(false); // hanya berarti di ponsel: menu terbuka atau terlipat
  const idMenu = useId(); // menghubungkan tombol hamburger dengan menu yang dikendalikannya
  const { auth, keluar } = useAuth();

  // Hanya dirender saat sudah masuk; guard ini menyempitkan tipe dan menutup jeda sesaat setelah keluar
  if (auth.status !== "masuk") return null;

  const menu = auth.pengguna.role === "mentor" ? [...MENU_PESERTA, MENU_MENTOR] : MENU_PESERTA; // hanya UX: server tetap menegakkan

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* Tautan lompat: tersembunyi, tampil hanya saat difokus keyboard */}
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2 dark:focus:bg-slate-800"
      >
        Lompat ke konten
      </a>

      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-4 py-3">
          <span className="font-semibold text-brand dark:text-blue-300">Jurnal Magang</span>

          {/* Tombol hamburger: hanya di ponsel (md:hidden) */}
          <button
            type="button"
            className="rounded p-2 focus-visible:outline-2 focus-visible:outline-brand md:hidden dark:focus-visible:outline-blue-300"
            aria-expanded={terbuka}
            aria-controls={idMenu}
            onClick={() => setTerbuka((t) => !t)}
          >
            <span className="sr-only">{terbuka ? "Tutup menu" : "Buka menu"}</span>
            <span aria-hidden="true">{terbuka ? "✕" : "☰"}</span>
          </button>

          <nav
            id={idMenu}
            aria-label="Utama"
            className={cn(
              "w-full flex-col gap-1 pt-3 md:flex md:w-auto md:flex-row md:items-center md:gap-4 md:pt-0",
              terbuka ? "flex" : "hidden", // hidden = display:none, jadi juga hilang dari keyboard dan pembaca layar
            )}
          >
            {menu.map((m) => (
              <NavLink
                key={m.ke}
                to={m.ke}
                onClick={() => setTerbuka(false)} // menu menutup sendiri setelah tautan dipilih
                className={({ isActive }) =>
                  cn(
                    "rounded px-3 py-2 text-sm hover:bg-brand-50 dark:hover:bg-slate-700",
                    isActive && "font-semibold text-brand dark:text-blue-300",
                  )
                }
              >
                {m.label}
              </NavLink>
            ))}
            <span className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">{auth.pengguna.nama}</span>
            <PilihTema />
            <Button variant="secondary" ukuran="sm" className="self-start md:self-auto" onClick={() => void keluar()}>
              Keluar
            </Button>
          </nav>
        </div>
      </header>

      {/* tabIndex -1: bisa menerima fokus lewat tautan lompat, tetapi tidak masuk urutan Tab */}
      <main id="konten" tabIndex={-1} className="mx-auto grid w-full max-w-5xl gap-4 px-4 py-6 outline-hidden">
        {children}
      </main>
    </div>
  );
}
