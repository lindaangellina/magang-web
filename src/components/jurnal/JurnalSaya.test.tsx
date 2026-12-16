import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { API, DAFTAR_KOSONG, responsError } from "../../test/handlers";
import { renderDenganProvider } from "../../test/render";
import { server } from "../../test/server";
import JurnalSaya from "./JurnalSaya";

function renderJurnalSaya(onSesiBerakhir = vi.fn()) {
  return renderDenganProvider(<JurnalSaya halaman={1} onUbahHalaman={vi.fn()} onSesiBerakhir={onSesiBerakhir} />, {
    rute: "/jurnal",
  });
}

describe("JurnalSaya", () => {
  it("menampilkan jurnal milik sendiri dari API", async () => {
    renderJurnalSaya();
    expect(await screen.findByRole("link", { name: "Belajar Vitest" })).toHaveAttribute("href", "/jurnal/1");
  });

  it("menampilkan keadaan memuat lebih dulu", async () => {
    renderJurnalSaya();

    expect(screen.getByText("Memuat jurnal...")).toHaveAttribute("role", "status");

    await screen.findByRole("link", { name: "Belajar Vitest" }); // selesaikan permintaan sebelum tes berakhir
  });

  it("menampilkan pesan error, lalu pulih lewat tombol Coba lagi", async () => {
    server.use(http.get(`${API}/me/jurnal`, () => responsError(500, "INTERNAL_ERROR", "Gagal"), { once: true }));

    const { user } = renderJurnalSaya();

    expect(await screen.findByText(/terjadi kesalahan di server/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));

    expect(await screen.findByRole("link", { name: "Belajar Vitest" })).toBeInTheDocument();
  });

  it("menampilkan ajakan menulis jurnal pertama saat memang belum ada data", async () => {
    server.use(http.get(`${API}/me/jurnal`, () => HttpResponse.json(DAFTAR_KOSONG)));

    renderJurnalSaya();

    expect(await screen.findByText("Belum ada jurnal")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tulis jurnal pertamamu" })).toHaveAttribute("href", "/jurnal/baru");
  });

  it("sesi berakhir: tombol Login kembali memanggil onSesiBerakhir", async () => {
    server.use(http.get(`${API}/me/jurnal`, () => responsError(401, "UNAUTHORIZED", "Belum login")));
    const onSesiBerakhir = vi.fn();

    const { user } = renderJurnalSaya(onSesiBerakhir);

    expect(await screen.findByText(/sesimu berakhir/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Coba lagi" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Login kembali" }));
    expect(onSesiBerakhir).toHaveBeenCalledTimes(1);
  });
});
