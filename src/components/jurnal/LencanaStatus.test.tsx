// src/components/jurnal/LencanaStatus.test.tsx
// Status disampaikan lewat TEKS, bukan hanya warna. Tes ini menjaga aturan itu: kalau teksnya hilang, tesnya merah.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LencanaStatus from "./LencanaStatus";

describe("LencanaStatus", () => {
  // Status mengikuti backend ("belum" | "sudah"), bukan contoh pending/approved/revisi di materi
  it.each([
    { status: "belum", teks: "Belum direview" },
    { status: "sudah", teks: "Sudah direview" },
  ] as const)("status $status tampil sebagai teks '$teks'", ({ status, teks }) => {
    render(<LencanaStatus status={status} />);
    expect(screen.getByText(teks)).toBeInTheDocument();
  });

  it("meneruskan className dari pemakai", () => {
    render(<LencanaStatus status="belum" className="mt-2" />);
    expect(screen.getByText("Belum direview")).toHaveClass("mt-2");
  });
});
