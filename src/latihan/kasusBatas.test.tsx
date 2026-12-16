// Latihan 5: kondisi yang sulit dipaksa di browser. Tes ini hanya bisa memeriksa isi DOM;
// tampilan (terpotong atau tidak) diperiksa di browser, karena jsdom tidak memuat CSS Tailwind.
import { screen } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import HalamanMentorJurnal from "../pages/HalamanMentorJurnal";
import { API, buatDaftar, buatJurnal } from "../test/handlers";
import { renderDenganProvider, tungguTabelBerisi } from "../test/render";
import { server } from "../test/server";

describe("kasus batas halaman mentor", () => {
  it("kegiatan 200 karakter tanpa spasi tampil utuh (tidak dipotong di DOM)", async () => {
    const panjang = "x".repeat(200);
    server.use(http.get(`${API}/jurnal`, () => HttpResponse.json(buatDaftar([buatJurnal({ kegiatan: panjang })]))));

    renderDenganProvider(<HalamanMentorJurnal />, { rute: "/mentor/jurnal" });

    const tabel = await tungguTabelBerisi(panjang);
    expect(tabel.getByText(panjang)).toBeInTheDocument();
  });

  it("respons lambat: keadaan memuat tampil dulu, lalu data menggantikannya", async () => {
    server.use(
      http.get(`${API}/jurnal`, async () => {
        await delay(300);
        return HttpResponse.json(buatDaftar([buatJurnal()]));
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, { rute: "/mentor/jurnal" });

    expect(screen.getByText("Memuat jurnal peserta...")).toBeInTheDocument();
    const tabel = await tungguTabelBerisi("Belajar Vitest");
    expect(tabel.getByText("Belajar Vitest")).toBeInTheDocument();
    expect(screen.queryByText("Memuat jurnal peserta...")).not.toBeInTheDocument();
  });
});
