// src/components/layout/PilihTema.test.tsx
// document.documentElement (<html>) dipakai bersama oleh semua tes, jadi kelas "dark" dibersihkan sesudah tiap tes.
// setup.ts sudah membersihkan localStorage dan menyetub matchMedia (selalu "tidak cocok" = sistem terang).
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import PilihTema from "./PilihTema";

afterEach(() => {
  document.documentElement.classList.remove("dark");
});

const pilihan = () => screen.getByRole("combobox", { name: "Tema tampilan" });
const adaKelasGelap = () => document.documentElement.classList.contains("dark");

describe("PilihTema", () => {
  it("memakai 'Ikuti sistem' bila belum ada pilihan tersimpan", () => {
    render(<PilihTema />);
    expect(pilihan()).toHaveValue("sistem");
    expect(adaKelasGelap()).toBe(false);
  });

  it("memilih Gelap memasang kelas dark di <html> dan menyimpan pilihan", async () => {
    const user = userEvent.setup();
    render(<PilihTema />);

    await user.selectOptions(pilihan(), "gelap");

    expect(adaKelasGelap()).toBe(true);
    // Format ini dibaca skrip di index.html sebelum React berjalan, jadi tidak boleh berubah diam-diam
    expect(localStorage.getItem("tema")).toBe('"gelap"');
  });

  it("memilih Terang setelah Gelap menghapus kelas dark", async () => {
    const user = userEvent.setup();
    render(<PilihTema />);

    await user.selectOptions(pilihan(), "gelap");
    await user.selectOptions(pilihan(), "terang");

    expect(adaKelasGelap()).toBe(false);
  });

  it("memulihkan pilihan Gelap yang tersimpan saat komponen dimuat", () => {
    localStorage.setItem("tema", JSON.stringify("gelap"));
    render(<PilihTema />);

    expect(pilihan()).toHaveValue("gelap");
    expect(adaKelasGelap()).toBe(true);
  });
});
