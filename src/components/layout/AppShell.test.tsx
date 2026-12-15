// src/components/layout/AppShell.test.tsx
// Yang diuji PERILAKU (aria-expanded, nama tombol, tautan), bukan tampilan: jsdom tidak memuat CSS Tailwind dan tidak
// mengenal media query, jadi hidden, md:hidden, dan breakpoint tidak berpengaruh di sini.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AppShell from "./AppShell";

// AppShell hanya butuh status masuk dan fungsi keluar dari useAuth, jadi diganti versi palsu.
// vi.hoisted: vi.mock dinaikkan ke atas file, jadi nilai yang dipakainya juga harus dibuat di atas.
const authPalsu = vi.hoisted(() => ({
  role: "peserta" as "peserta" | "mentor",
  keluar: vi.fn(),
}));

vi.mock("../../auth/useAuth", () => ({
  useAuth: () => ({
    auth: { status: "masuk", pengguna: { nama: "Linda", role: authPalsu.role } },
    keluar: authPalsu.keluar,
  }),
}));

function renderShell() {
  return render(
    <MemoryRouter initialEntries={["/jurnal"]}>
      <AppShell>
        <p>Isi halaman</p>
      </AppShell>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  authPalsu.role = "peserta";
  authPalsu.keluar.mockClear();
});

describe("AppShell", () => {
  it("menu ponsel tertutup di awal, lalu terbuka dan tertutup lagi", async () => {
    const user = userEvent.setup();
    renderShell();

    const tombol = screen.getByRole("button", { name: "Buka menu" });
    expect(tombol).toHaveAttribute("aria-expanded", "false");

    await user.click(tombol);
    expect(screen.getByRole("button", { name: "Tutup menu" })).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: "Tutup menu" }));
    expect(screen.getByRole("button", { name: "Buka menu" })).toBeInTheDocument();
  });

  it("menu tertutup sendiri setelah tautan dipilih", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Buka menu" }));
    await user.click(screen.getByRole("link", { name: "Profil" }));

    expect(screen.getByRole("button", { name: "Buka menu" })).toBeInTheDocument();
  });

  it("menyediakan tautan lompat ke konten", () => {
    renderShell();
    expect(screen.getByRole("link", { name: "Lompat ke konten" })).toHaveAttribute("href", "#konten");
  });

  it("peserta tidak melihat tautan Panel Mentor", () => {
    renderShell();
    expect(screen.queryByRole("link", { name: "Panel Mentor" })).not.toBeInTheDocument();
  });

  it("mentor melihat tautan Panel Mentor ke /mentor/jurnal", () => {
    authPalsu.role = "mentor";
    renderShell();
    expect(screen.getByRole("link", { name: "Panel Mentor" })).toHaveAttribute("href", "/mentor/jurnal");
  });

  it("tombol Keluar memanggil keluar satu kali", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Keluar" }));

    expect(authPalsu.keluar).toHaveBeenCalledTimes(1);
  });
});
