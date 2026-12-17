import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { setAccessToken } from "../api/client";
import { API, responsError } from "../test/handlers";
import { buatPengguna, renderDenganAuth, renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import HalamanLogin from "./HalamanLogin";

// Access token disimpan di memori modul client.ts: kosongkan setelah tiap tes supaya tidak terbawa ke tes berikutnya
afterEach(() => setAccessToken(null));

// AuthProvider ASLI + API palsu: yang diuji adalah sambungan form, konteks, klien API, dan pengalihan rute
function renderLogin() {
  return renderDenganProvider(
    <Routes>
      <Route path="/login" element={<HalamanLogin />} />
      <Route path="/jurnal" element={<p>Halaman Jurnal</p>} />
    </Routes>,
    { rute: "/login", denganAuth: true },
  );
}

async function isiDanKirim(user: UserEvent, email: string, password: string) {
  // findBy: form baru tampil setelah AuthProvider selesai memeriksa sesi (status "memeriksa" menampilkan halaman lain)
  await user.type(await screen.findByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Masuk" }));
}

describe("HalamanLogin", () => {
  it("menampilkan pesan error di kolom yang tepat dari jawaban 422", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          {
            error: { kode: "VALIDATION_ERROR", pesan: "Validasi gagal", detail: [{ field: "email", pesan: "Email tidak dikenal" }] },
            requestId: "req-tes-1",
          },
          { status: 422 },
        ),
      ),
    );
    const { user } = renderLogin();

    await isiDanKirim(user, "peserta@contoh.id", "rahasia123");

    expect(await screen.findByText("Email tidak dikenal")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveFocus(); // kolom pertama yang salah langsung terfokus
    expect(screen.queryByText(/belum valid/i)).not.toBeInTheDocument(); // pesan umum disembunyikan bila ada pesan per kolom
  });

  it("menampilkan satu pesan umum saat kredensial salah (401)", async () => {
    server.use(http.post(`${API}/auth/login`, () => responsError(401, "UNAUTHORIZED", "Kredensial salah")));
    const { user } = renderLogin();

    await isiDanKirim(user, "peserta@contoh.id", "salahsalah1");

    // Di layar login, 401 berarti kredensial salah (BUKAN sesi berakhir), dengan kode laporan dari server
    expect(await screen.findByText("Email atau password salah.")).toBeInTheDocument();
    expect(screen.getByText("Kode laporan: req-tes-1")).toBeInTheDocument();
  });

  it("pindah ke halaman jurnal setelah login berhasil", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json({ data: { accessToken: "token-palsu", peserta: { id: 1, nama: "Peserta Uji", role: "peserta" } } }),
      ),
    );
    const { user } = renderLogin();

    await isiDanKirim(user, "peserta@contoh.id", "rahasia123");

    expect(await screen.findByText("Halaman Jurnal")).toBeInTheDocument();
  });

  it("validasi klien: email tanpa @ tidak mengirim permintaan apa pun", async () => {
    const dipanggil: string[] = [];
    server.use(
      http.post(`${API}/auth/login`, () => {
        dipanggil.push("login");
        return HttpResponse.json({ data: { accessToken: "x", peserta: { id: 1, nama: "Peserta Uji", role: "peserta" } } });
      }),
    );
    const { user } = renderLogin();

    await isiDanKirim(user, "bukan-email", "rahasia123");

    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(dipanggil).toHaveLength(0);
  });

  it("pengguna yang sudah masuk langsung dialihkan dari /login", () => {
    renderDenganAuth(
      <Routes>
        <Route path="/login" element={<HalamanLogin />} />
        <Route path="/jurnal" element={<p>Halaman Jurnal</p>} />
      </Routes>,
      { auth: { status: "masuk", pengguna: buatPengguna("peserta") }, rute: "/login" },
    );

    expect(screen.getByText("Halaman Jurnal")).toBeInTheDocument();
  });

  it("menampilkan pemberitahuan saat sesi berakhir di tengah pemakaian", () => {
    renderDenganAuth(<HalamanLogin />, { auth: { status: "keluar", alasan: "sesi-berakhir" }, rute: "/login" });

    expect(screen.getByText("Sesimu berakhir, silakan login kembali.")).toBeInTheDocument();
  });

  it("tidak menampilkan form selagi sesi masih diperiksa", () => {
    renderDenganAuth(<HalamanLogin />, { auth: { status: "memeriksa" }, rute: "/login" });

    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });
});
