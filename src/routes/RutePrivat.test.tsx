import { screen } from "@testing-library/react";
import { Route, Routes, useLocation } from "react-router";
import { describe, expect, it } from "vitest";
import { ApiError } from "../api/errors";
import { ambilTujuan } from "../auth/tujuan";
import { buatPengguna, renderDenganAuth } from "../test/render";
import type { StatusAuth } from "../auth/context";
import RutePrivat from "./RutePrivat";

// Halaman login palsu: menampilkan tujuan yang dititipkan RutePrivat lewat state, memakai fungsi aplikasi yang sama
function HalamanLoginPalsu() {
  const lokasi = useLocation();
  return (
    <div>
      <h1>Halaman Login</h1>
      <p>Tujuan: {ambilTujuan(lokasi.state, "(tidak ada)")}</p>
    </div>
  );
}

function renderRute(auth: StatusAuth, rute = "/jurnal") {
  return renderDenganAuth(
    <Routes>
      <Route path="/login" element={<HalamanLoginPalsu />} />
      <Route element={<RutePrivat />}>
        <Route path="/jurnal" element={<p>Isi Jurnal</p>} />
      </Route>
    </Routes>,
    { auth, rute },
  );
}

describe("RutePrivat", () => {
  it("belum masuk: dialihkan ke login dan menitipkan alamat tujuan", () => {
    renderRute({ status: "keluar" }, "/jurnal?halaman=2");

    expect(screen.getByRole("heading", { name: "Halaman Login" })).toBeInTheDocument();
    expect(screen.getByText("Tujuan: /jurnal?halaman=2")).toBeInTheDocument();
    expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
  });

  it("keluar atas kemauan sendiri: tidak menitipkan tujuan", () => {
    renderRute({ status: "keluar", alasan: "keluar" });

    expect(screen.getByText("Tujuan: (tidak ada)")).toBeInTheDocument();
  });

  it("sudah masuk: isi halaman tampil", () => {
    renderRute({ status: "masuk", pengguna: buatPengguna("peserta") });

    expect(screen.getByText("Isi Jurnal")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Halaman Login" })).not.toBeInTheDocument();
  });

  it("masih memeriksa sesi: tidak ke login dan tidak membuka isi", () => {
    renderRute({ status: "memeriksa" });

    expect(screen.queryByRole("heading", { name: "Halaman Login" })).not.toBeInTheDocument();
    expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
  });

  it("gagal memeriksa sesi (server mati): bukan dianggap logout dan isi tetap tertutup", () => {
    renderRute({ status: "galat", error: new ApiError("Server mati", 0, "NETWORK_ERROR") });

    expect(screen.queryByRole("heading", { name: "Halaman Login" })).not.toBeInTheDocument();
    expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
  });
});
