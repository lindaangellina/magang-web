import { screen } from "@testing-library/react";
import { http, HttpResponse, delay } from "msw";
import { Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import HalamanMentorJurnal from "../pages/HalamanMentorJurnal";
import { API, buatDaftar, buatJurnal, responsError } from "../test/handlers";
import { renderDenganProvider, tungguTabelBerisi } from "../test/render";
import { server } from "../test/server";
import { ambilProfil } from "./auth";
import { setAccessToken, setSesiBerakhirHandler } from "./client";
import { ambilJurnalSaya } from "./jurnal";

afterEach(() => {
  setAccessToken(null);
  setSesiBerakhirHandler(null);
});

// Server palsu yang MEMINTA token baru: token lama dijawab TOKEN_EXPIRED, hanya "token-baru" yang diterima.
function pasangServerKedaluwarsa(jumlahRefresh: string[]) {
  const jawabDenganToken =
    (isi: unknown) =>
    ({ request }: { request: Request }) =>
      request.headers.get("Authorization") === "Bearer token-baru" ? HttpResponse.json(isi) : responsError(401, "TOKEN_EXPIRED", "Token kedaluwarsa");

  server.use(
    http.get(`${API}/jurnal`, jawabDenganToken(buatDaftar([buatJurnal()]))),
    http.get(`${API}/me/jurnal`, jawabDenganToken(buatDaftar([buatJurnal()]))),
    http.get(`${API}/me`, jawabDenganToken({ data: { id: 1, nama: "Peserta Uji", role: "peserta" } })),
    http.post(`${API}/auth/refresh`, async () => {
      jumlahRefresh.push("refresh");
      await delay(50); // memberi waktu agar permintaan serentak sempat menumpuk
      return HttpResponse.json({ data: { accessToken: "token-baru" } });
    }),
  );
}

describe("refresh token otomatis", () => {
  it("berhasil: token kedaluwarsa disegarkan lalu permintaan diulang dengan token baru", async () => {
    const refresh: string[] = [];
    const tokenDiterima: (string | null)[] = [];
    pasangServerKedaluwarsa(refresh);
    // Timpa handler /me/jurnal agar header Authorization tiap percobaan tercatat
    server.use(
      http.get(`${API}/me/jurnal`, ({ request }) => {
        const token = request.headers.get("Authorization");
        tokenDiterima.push(token);
        return token === "Bearer token-baru" ? HttpResponse.json(buatDaftar([buatJurnal()])) : responsError(401, "TOKEN_EXPIRED", "Token kedaluwarsa");
      }),
    );
    setAccessToken("token-lama");

    await expect(ambilJurnalSaya()).resolves.toBeDefined();

    expect(tokenDiterima).toEqual(["Bearer token-lama", "Bearer token-baru"]); // gagal sekali, diulang tepat sekali
    expect(refresh).toHaveLength(1);
  });

  it("gagal (401): sesi dinyatakan berakhir, error diteruskan, tidak ada lingkaran", async () => {
    const refresh: string[] = [];
    server.use(
      http.get(`${API}/me/jurnal`, () => responsError(401, "TOKEN_EXPIRED", "Token kedaluwarsa")),
      http.post(`${API}/auth/refresh`, () => {
        refresh.push("refresh");
        return responsError(401, "UNAUTHORIZED", "Sesi habis");
      }),
    );
    const sesiBerakhir = vi.fn();
    setSesiBerakhirHandler(sesiBerakhir);
    setAccessToken("token-lama");

    await expect(ambilJurnalSaya()).rejects.toMatchObject({ status: 401, kode: "UNAUTHORIZED" });

    expect(sesiBerakhir).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveLength(1);
  });

  it("permintaan serentak yang sama-sama kedaluwarsa hanya memicu SATU kali refresh", async () => {
    const refresh: string[] = [];
    pasangServerKedaluwarsa(refresh);
    setAccessToken("token-lama");

    await Promise.all([ambilJurnalSaya(), ambilProfil()]);

    expect(refresh).toHaveLength(1);
  });

  it("di halaman mentor: refresh berhasil, pengguna tetap melihat datanya", async () => {
    const refresh: string[] = [];
    pasangServerKedaluwarsa(refresh);
    setAccessToken("token-lama");
    renderDenganProvider(
      <Routes>
        <Route path="/mentor/jurnal" element={<HalamanMentorJurnal />} />
      </Routes>,
      { rute: "/mentor/jurnal" },
    );

    const tabel = await tungguTabelBerisi("Belajar Vitest");

    expect(tabel.getByText("Belajar Vitest")).toBeInTheDocument();
    expect(refresh).toHaveLength(1);
  });

  it("di halaman mentor: refresh gagal, pengguna diberi tahu sesinya berakhir", async () => {
    server.use(
      http.get(`${API}/jurnal`, () => responsError(401, "TOKEN_EXPIRED", "Token kedaluwarsa")),
      http.post(`${API}/auth/refresh`, () => responsError(401, "UNAUTHORIZED", "Sesi habis")),
    );
    setAccessToken("token-lama");
    renderDenganProvider(
      <Routes>
        <Route path="/mentor/jurnal" element={<HalamanMentorJurnal />} />
      </Routes>,
      { rute: "/mentor/jurnal" },
    );

    expect(await screen.findByText(/sesimu berakhir/i)).toBeInTheDocument();
  });
});
