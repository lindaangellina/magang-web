import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { buatPengguna, renderDenganAuth } from "../test/render";
import type { Peran } from "../auth/context";
import RuteRole from "./RuteRole";

function renderRole(role: Peran) {
  return renderDenganAuth(
    <Routes>
      <Route path="/403" element={<p>Akses ditolak</p>} />
      <Route element={<RuteRole peran={["mentor"]} />}>
        <Route path="/mentor" element={<p>Ruang Mentor</p>} />
      </Route>
    </Routes>,
    { auth: { status: "masuk", pengguna: buatPengguna(role) }, rute: "/mentor" },
  );
}

describe("RuteRole", () => {
  it("mentor melihat halaman mentor", () => {
    renderRole("mentor");

    expect(screen.getByText("Ruang Mentor")).toBeInTheDocument();
  });

  it("peserta dialihkan ke 403, isi mentor tidak pernah tampil", () => {
    renderRole("peserta");

    expect(screen.getByText("Akses ditolak")).toBeInTheDocument();
    expect(screen.queryByText("Ruang Mentor")).not.toBeInTheDocument();
  });
});
