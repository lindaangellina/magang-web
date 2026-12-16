// src/test/render.tsx: pembungkus untuk komponen yang memakai TanStack Query dan React Router
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";

export function renderDenganProvider(ui: ReactElement, { rute = "/" }: { rute?: string } = {}) {
  // QueryClient BARU untuk setiap tes: kalau dipakai bersama, cache bocor antar tes.
  // retry: false supaya error langsung tampil, bukan setelah beberapa kali percobaan ulang.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return {
    user: userEvent.setup(),
    ...render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[rute]}>{ui}</MemoryRouter>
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
