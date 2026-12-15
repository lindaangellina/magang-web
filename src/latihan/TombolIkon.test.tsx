// src/latihan/TombolIkon.test.tsx: bahan Latihan 5. Langkah-langkahnya ada di panduan, bukan di sini.
// KEADAAN AWAL: memakai getByTestId (jalan terakhir, tidak dilihat pengguna).
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TombolIkon from "./TombolIkon";

describe("TombolIkon", () => {
  it("memanggil onHapus saat diklik", async () => {
    const user = userEvent.setup();
    const onHapus = vi.fn();
    render(<TombolIkon onHapus={onHapus} />);

    await user.click(screen.getByRole("button", { name: "Hapus jurnal" }));

    expect(onHapus).toHaveBeenCalledTimes(1);
  });
});
