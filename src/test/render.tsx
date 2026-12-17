// src/test/render.tsx: pembungkus untuk komponen yang memakai TanStack Query, React Router, dan status login
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import type { Peserta } from "../api/types";
import AuthProvider from "../auth/AuthProvider";
import { AuthContext } from "../auth/context";
import type { NilaiAuth, Peran, StatusAuth } from "../auth/context";

// QueryClient BARU untuk setiap tes: kalau dipakai bersama, cache bocor antar tes.
// retry: false supaya error langsung tampil, bukan setelah beberapa kali percobaan ulang.
function buatQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
}

interface OpsiRender {
  rute?: string;
  denganAuth?: boolean; // true: pakai AuthProvider ASLI (tes integrasi, status login dipulihkan lewat API palsu)
}

export function renderDenganProvider(ui: ReactElement, { rute = "/", denganAuth = false }: OpsiRender = {}) {
  return {
    user: userEvent.setup(),
    ...render(
      <QueryClientProvider client={buatQueryClient()}>
        <MemoryRouter initialEntries={[rute]}>{denganAuth ? <AuthProvider>{ui}</AuthProvider> : ui}</MemoryRouter>
      </QueryClientProvider>,
    ),
  };
}

// Pengguna palsu: hanya field yang dibaca aplikasi. `as` dipakai di tes saja, dan tipenya tetap Peserta dari dokumen API.
export function buatPengguna(role: Peran): Peserta {
  return { nama: "Peserta Uji", role } as Peserta;
}

// Menyuntikkan status login langsung ke konteks (tanpa API): untuk menguji keputusan rute dan tampilan per status.
// `keluar` dikembalikan sebagai mock supaya pemanggilannya bisa diperiksa.
export function renderDenganAuth(ui: ReactElement, { auth, rute = "/" }: { auth: StatusAuth; rute?: string }) {
  const keluar = vi.fn(async () => {});
  const nilai: NilaiAuth = { auth, masuk: async () => {}, keluar };

  return {
    user: userEvent.setup(),
    keluar,
    ...render(
      <QueryClientProvider client={buatQueryClient()}>
        <MemoryRouter initialEntries={[rute]}>
          <AuthContext value={nilai}>{ui}</AuthContext>
        </MemoryRouter>
      </QueryClientProvider>,
    ),
  };
}

// Menunggu sampai teks data benar-benar tampil, BARU mengambil tabelnya.
// Jangan mengambil tabel lebih dulu: saat memuat, halaman menampilkan tabel kerangka (skeleton), dan begitu data tiba
// halaman membuat tabel BARU. Elemen tabel yang diambil sebelumnya sudah lepas dari DOM dan tidak akan pernah berisi data.
export async function tungguTabelBerisi(teks: string) {
  await screen.findAllByText(teks);
  return within(screen.getByRole("table"));
}
