import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import App from "./App";
import { API, buatDaftar, buatJurnal } from "./test/handlers";
import { buatPengguna, renderDenganAuth } from "./test/render";
import { server } from "./test/server";

// Aplikasi ASLI (semua rute sungguhan), hanya status login yang disuntikkan.
describe("Akses per peran lewat URL langsung", () => {
  it("peserta membuka /mentor/jurnal lewat URL: ditolak dan tidak ada data mentor yang diminta", async () => {
    const permintaan: string[] = [];
    server.use(
      http.get(`${API}/jurnal`, () => {
        permintaan.push("GET /jurnal");
        return HttpResponse.json(buatDaftar([buatJurnal()]));
      }),
    );
    renderDenganAuth(<App />, { auth: { status: "masuk", pengguna: buatPengguna("peserta") }, rute: "/mentor/jurnal" });

    expect(screen.queryByRole("heading", { name: "Panel Mentor: Jurnal Semua Peserta" })).not.toBeInTheDocument();
    expect(permintaan).toHaveLength(0);
  });

  it("mentor membuka /mentor/jurnal: panel dan datanya tampil", async () => {
    renderDenganAuth(<App />, { auth: { status: "masuk", pengguna: buatPengguna("mentor") }, rute: "/mentor/jurnal" });

    expect(await screen.findByRole("heading", { name: "Panel Mentor: Jurnal Semua Peserta" })).toBeInTheDocument();
    expect((await screen.findAllByText("Belajar Vitest")).length).toBeGreaterThan(0);
  });

  it("peserta membuka /jurnal: melihat jurnalnya sendiri", async () => {
    renderDenganAuth(<App />, { auth: { status: "masuk", pengguna: buatPengguna("peserta") }, rute: "/jurnal" });

    expect(await screen.findByRole("link", { name: /Belajar Vitest/ })).toBeInTheDocument();
  });
});
